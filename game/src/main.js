// main.js — app state machine: map → combat → reward/shop/rest/event → boss, mouse + keyboard.
import { makeRng, seedFromUrl } from './rng.js';
import { newRun, reachable, foesForNode, rollCardRewards, rollRelic, rollPotion, goldReward, shopStock, EVENTS, SHOP_PRICES } from './state.js';
import { startCombat, playCard, endTurn, usePotion, playable } from './combat.js';
import { cardView } from './data-cards.js';
import { render } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

export function makeApp(seed) {
  const rng = makeRng(seed ^ 0x9e3779b9);
  return { run: newRun(seed), rng, screen: 'map', combat: null, selected: null, target: 0,
    rewards: [], rewardGold: 0, rewardRelic: null, rewardPotion: null, shop: null, event: null,
    upgrading: false, removing: false, showDeck: false, node: null };
}
let app = makeApp(seedFromUrl());
const draw = () => render(app);

function enterNode(id) {
  const { run, rng } = app;
  const node = run.map[id];
  if (!reachable(run).includes(id)) return;
  run.nodeId = id; run.floor = node.floor; run.act = node.act; app.node = node;
  node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    app.combat = startCombat(run, foesForNode(run, node, rng), rng);
    app.screen = 'combat'; app.selected = null; app.target = 0;
    run.message = node.kind === 'boss' ? 'The Ashen Tide rises.' : 'Foes ahead — read their intents!';
  } else if (node.kind === 'rest') { app.screen = 'rest'; app.upgrading = false; }
  else if (node.kind === 'shop') { app.shop = shopStock(run, rng); app.screen = 'shop'; app.removing = false; }
  else if (node.kind === 'event') { app.event = rng.pick(EVENTS); app.screen = 'event'; }
  draw();
}
function afterCombat() {
  const { run, rng, node } = app;
  run.kills += app.combat.foes.length;
  run.hp = Math.min(run.maxHp, run.hp + 3 + (run.relics.includes('emberheart') ? 6 : 0)); // catch your breath
  if (!app.combat.won) { app.screen = 'lose'; sfx.lose(); draw(); return; }
  if (node.kind === 'boss') { app.screen = 'win'; sfx.win(); draw(); return; }
  app.rewardGold = goldReward(run, node, rng); run.gold += app.rewardGold;
  app.rewardRelic = node.kind === 'elite' ? rollRelic(run, rng) : null;
  if (app.rewardRelic) run.relics.push(app.rewardRelic);
  app.rewardPotion = rng.chance(0.4) && run.potions.length < 3 ? rollPotion(rng) : null;
  if (app.rewardPotion) run.potions.push(app.rewardPotion);
  app.rewards = rollCardRewards(run, rng, node.kind === 'elite');
  app.screen = 'reward'; sfx.win(); draw();
}
function toMap(msg) { app.screen = 'map'; app.combat = null; if (msg) app.run.message = msg; draw(); }
function tryPlay(idx) {
  const { run, combat: c, rng } = app;
  if (!c || !playable(run, c, idx)) return;
  const card = cardView(c.hand[idx]);
  if (card.kind === 'atk' && !card.fx.dmgAll && !card.fx.randomHits && c.foes.filter((f) => !f.dead).length > 1 && app.selected !== idx) {
    app.selected = idx; draw(); return; // wait for target click
  }
  const events = playCard(run, c, idx, app.target, rng);
  run.cardsPlayed++; app.selected = null;
  sfx.card(); if (events.some((e) => e.type === 'hit' && e.dmg > 0)) sfx.hit();
  floatEvents(events);
  if (c.over) setTimeout(afterCombat, 650); else draw();
}
function floatEvents(events) {
  draw();
  const stage = document.getElementById('stage');
  events.filter((e) => e.type === 'hit' || e.type === 'hurt').forEach((e, i) => {
    const d = document.createElement('div');
    d.className = 'float'; d.textContent = e.dmg > 0 ? `-${e.dmg}` : '🛡 blocked';
    d.style.left = `${520 + i * 90}px`; d.style.top = e.type === 'hurt' ? '210px' : '150px';
    if (e.type === 'hurt') d.style.color = '#7c3aed';
    stage.appendChild(d); setTimeout(() => d.remove(), 1000);
  });
}
const actions = {
  node: (el) => enterNode(+el.dataset.idx),
  card: (el) => tryPlay(+el.dataset.idx),
  target: (el) => {
    app.target = +el.dataset.idx;
    if (app.selected !== null) { const idx = app.selected; app.selected = null;
      const events = playCard(app.run, app.combat, idx, app.target, app.rng);
      app.run.cardsPlayed++; sfx.hit(); floatEvents(events);
      if (app.combat.over) setTimeout(afterCombat, 650);
    } else draw();
  },
  endturn: () => {
    const events = endTurn(app.run, app.combat, app.rng);
    app.selected = null; sfx.turn();
    if (events.some((e) => e.type === 'hurt' && e.dmg > 0)) sfx.hurt();
    floatEvents(events);
    if (app.combat.over) setTimeout(afterCombat, 650);
  },
  potion: (el) => { const ev = usePotion(app.run, app.combat, +el.dataset.idx, app.target); sfx.coin(); floatEvents(ev); if (app.combat.over) setTimeout(afterCombat, 650); },
  reward: (el) => { const c = app.rewards[+el.dataset.idx]; if (c) { app.run.deck.push(c); sfx.card(); } toMap(`Added a card — deck now ${app.run.deck.length}. Choose the next room.`); },
  skipreward: () => toMap('Skipped the card. A lean deck draws its best cards oftener.'),
  restheal: () => { app.run.hp = Math.min(app.run.maxHp, app.run.hp + Math.round(app.run.maxHp * 0.3)); sfx.coin(); toMap('Rested. HP restored — onward.'); },
  restupgrade: () => { app.upgrading = true; draw(); },
  upgrade: (el) => { const c = app.run.deck[+el.dataset.idx]; if (c && !c.up) { c.up = true; sfx.win(); toMap('Card upgraded at the ember forge.'); } },
  buycard: (el) => { const c = app.shop.cards[+el.dataset.idx]; if (c && app.run.gold >= SHOP_PRICES.card) { app.run.gold -= SHOP_PRICES.card; app.run.deck.push(c); app.shop.cards.splice(+el.dataset.idx, 1); sfx.coin(); draw(); } },
  buyrelic: () => { if (app.shop.relic && app.run.gold >= SHOP_PRICES.relic) { app.run.gold -= SHOP_PRICES.relic; app.run.relics.push(app.shop.relic); app.shop.relic = null; sfx.coin(); draw(); } },
  buypotion: () => { if (app.run.gold >= SHOP_PRICES.potion && app.run.potions.length < 3) { app.run.gold -= SHOP_PRICES.potion; app.run.potions.push(app.shop.potion); sfx.coin(); draw(); } },
  removecard: () => { app.removing = true; draw(); },
  removepick: (el) => { if (app.run.gold >= SHOP_PRICES.remove) { app.run.gold -= SHOP_PRICES.remove; app.run.deck.splice(+el.dataset.idx, 1); app.removing = false; sfx.coin(); draw(); } },
  leave: () => toMap('Left the merchant humming. Choose the next room.'),
  event: (el) => { const msg = app.event.choices[+el.dataset.idx].apply(app.run, app.rng);
    if (app.run.hp <= 0) { app.screen = 'lose'; draw(); } else toMap(msg); },
  newrun: () => { app = makeApp(Math.floor(Math.random() * 1e9)); draw(); },
  closedeck: () => { app.showDeck = false; draw(); },
  noop: () => {},
};
document.getElementById('stage').addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '9') {
    const idx = +e.key - 1;
    if (app.screen === 'combat') tryPlay(idx);
    else if (app.screen === 'reward') actions.reward({ dataset: { idx } });
  } else if (e.key === 'Enter' && app.screen === 'combat') actions.endturn();
  else if (e.key === 'd' || e.key === 'D') { app.showDeck = !app.showDeck; draw(); }
  else if (e.key === 'm' || e.key === 'M') { if (app.screen !== 'combat') toMap(); }
  else if (e.key === 'r' || e.key === 'R') actions.newrun();
  else if (e.key === 'Escape') { app.selected = null; app.showDeck = false; draw(); }
});
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(app, shot, { enterNode, draw });
draw();
export { app };
