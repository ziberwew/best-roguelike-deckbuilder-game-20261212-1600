// state.js — a whole run: 21-node branching map over 3 acts ending at the boss, rewards,
// shop, rest sites and events. Pure data + transitions; rendering lives in render.js.
import { CARDS, STARTER_DECK } from './data-cards.js';
import { FOES, RELICS, POTIONS } from './data-foes.js';
import { makeRng } from './rng.js';

export const NODE_ICON = { battle: '⚔', elite: '☠', rest: '🔥', shop: '🪙', event: '❓', boss: '♛', start: '⚓' };
export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, hp: 80, maxHp: 80, gold: 99, floor: 0, act: 0,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['fire'], map: buildMap(rng), nodeId: null,
    kills: 0, cardsPlayed: 0, screen: 'map', message: 'Choose your road. The Ashen Tide waits at the crown.',
  };
  return run;
}
// 8 floors: 2-3 nodes each (21 total), edges to the next floor, boss alone on top.
export function buildMap(rng) {
  const kinds = [
    ['battle', 'battle', 'battle'], ['battle', 'event', 'battle'], ['elite', 'battle', 'shop'],
    ['battle', 'rest', 'battle'], ['elite', 'event', 'battle'], ['shop', 'battle', 'rest'],
    ['elite', 'rest'], ['boss'],
  ];
  const nodes = []; let id = 0;
  kinds.forEach((row, floor) => row.forEach((kind, col) => {
    nodes.push({ id: id++, floor, col, cols: row.length, kind, next: [], done: false,
      act: floor < 3 ? 0 : floor < 6 ? 1 : 2 });
  }));
  for (const n of nodes) {
    if (n.floor === kinds.length - 1) continue;
    const nextRow = nodes.filter((m) => m.floor === n.floor + 1);
    const x = (n.col + 0.5) / n.cols;
    nextRow.sort((a, b) => Math.abs((a.col + 0.5) / a.cols - x) - Math.abs((b.col + 0.5) / b.cols - x));
    n.next = nextRow.slice(0, rng.chance(0.6) ? 2 : 1).map((m) => m.id);
  }
  // guarantee every node is reachable from some node below
  for (const n of nodes.filter((m) => m.floor > 0)) {
    if (!nodes.some((m) => m.next.includes(n.id))) {
      const below = nodes.filter((m) => m.floor === n.floor - 1);
      rng.pick(below).next.push(n.id);
    }
  }
  return nodes;
}
export function reachable(run) {
  if (run.nodeId === null) return run.map.filter((n) => n.floor === 0).map((n) => n.id);
  return run.map[run.nodeId].next;
}
export function foesForNode(run, node, rng) {
  if (node.kind === 'boss') return ['boss'];
  const pool = FOES.filter((f) => f.act === node.act && !f.boss);
  if (node.kind === 'elite') return [rng.pick(pool.filter((f) => f.elite)).id];
  const normals = pool.filter((f) => !f.elite);
  const count = node.floor >= 4 && rng.chance(0.38) ? 2 : rng.chance(0.28) ? 2 : 1;
  return Array.from({ length: count }, () => rng.pick(normals).id);
}
export function rollCardRewards(run, rng, elite) {
  const n = run.relics.includes('crownshard') ? 4 : 3;
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const weighted = [];
  for (const c of pool) {
    const w = c.rarity === 'rare' ? (elite ? 3 : 1) : c.rarity === 'uncommon' ? 4 : 7;
    for (let i = 0; i < w; i++) weighted.push(c);
  }
  const out = [];
  while (out.length < n) {
    const c = rng.pick(weighted);
    if (!out.some((o) => o.id === c.id)) out.push({ id: c.id, up: false });
  }
  return out;
}
export function rollRelic(run, rng) {
  const left = RELICS.filter((r) => !run.relics.includes(r.id));
  return left.length ? rng.pick(left).id : null;
}
export function rollPotion(rng) { return rng.pick(POTIONS).id; }
export function goldReward(run, node, rng) {
  let g = node.kind === 'elite' ? rng.int(45, 65) : node.kind === 'boss' ? 0 : rng.int(18, 32);
  if (run.relics.includes('tidecoin')) g = Math.round(g * 1.4);
  return g;
}
export const SHOP_PRICES = { card: 55, remove: 75, relic: 150, potion: 40, heal: 35 };
export function shopStock(run, rng) {
  return { cards: rollCardRewards(run, rng, false), relic: rollRelic(run, rng), potion: rollPotion(rng) };
}
export const EVENTS = [
  { title: 'Sunken Shrine', text: 'A shrine hums under black water. Offer blood, or take its gold?',
    choices: [
      { label: 'Offer 8 HP → gain a relic', apply(run, rng) { run.hp -= 8; const r = rollRelic(run, rng); if (r) run.relics.push(r); return r ? 'The shrine gives a relic.' : 'Nothing answers.'; } },
      { label: 'Take 60 gold', apply(run) { run.gold += 60; return 'Cold coins, warm pockets.'; } },
    ] },
  { title: 'Wandering Smith', text: 'A smith of the drowned road offers one free upgrade.',
    choices: [
      { label: 'Upgrade a random card', apply(run, rng) { const c = rng.pick(run.deck.filter((d) => !d.up)); if (c) c.up = true; return c ? 'Sparks fly. A card improves.' : 'All cards already shine.'; } },
      { label: 'Heal 18 HP instead', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warm soup. Warmer heart.'; } },
    ] },
  { title: 'Gambler\u2019s Reef', text: 'Dice carved from knucklebones. Wager 30 gold?',
    choices: [
      { label: 'Wager 30 gold (50%: win 90)', apply(run, rng) { if (run.gold < 30) return 'Too poor to play.'; run.gold -= 30; if (rng.chance(0.5)) { run.gold += 90; return 'The bones love you: +90 gold.'; } return 'The reef keeps your gold.'; } },
      { label: 'Walk away', apply() { return 'You keep your gold and your dignity.'; } },
    ] },
];
export function actOfFloor(floor) { return floor < 3 ? 0 : floor < 6 ? 1 : 2; }
