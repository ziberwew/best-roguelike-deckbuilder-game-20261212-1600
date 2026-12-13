// combat.js — pure turn engine: energy, hand, piles, intents, status effects. No DOM here,
// so the same code drives the browser UI, the screenshot staging and the node self-test.
import { cardView } from './data-cards.js';
import { FOE_BY_ID, intentDamage } from './data-foes.js';

export function makeFoe(id, rng, floor) {
  const base = FOE_BY_ID[id];
  const scale = base.boss ? 1 : 1 + Math.max(0, floor - 1) * 0.025;
  const hp = Math.round(base.hp * scale * rng.int(92, 108) / 100);
  return { id, name: base.name, shape: base.shape, hue: base.hue, elite: !!base.elite, boss: !!base.boss,
    hp, maxHp: hp, block: 0, str: 0, poison: 0, burn: 0, weak: 0, vuln: 0, stunned: false,
    moveIdx: rng.int(0, base.moves.length - 1), moves: base.moves };
}
export const foeIntent = (foe) => foe.moves[foe.moveIdx % foe.moves.length];

export function startCombat(run, foeIds, rng) {
  const c = {
    foes: foeIds.map((id) => makeFoe(id, rng, run.floor)),
    draw: rng.shuffle(run.deck.map((d) => ({ ...d }))), hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3 + (run.relics.includes('lantern') ? 1 : 0),
    block: run.relics.includes('anchor') ? 10 : 0, str: run.relics.includes('glassblade') ? 2 : 0,
    powers: [], turn: 0, log: [], over: false, won: false, firstAtk: true, revived: false,
  };
  if (run.relics.includes('venomvial')) c.foes.forEach((f) => { f.poison += 3; });
  beginPlayerTurn(run, c, rng);
  return c;
}
function log(c, msg) { c.log.push(msg); if (c.log.length > 40) c.log.shift(); }
export function drawCards(c, rng, n) {
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) { if (!c.discard.length) break; c.draw = rng.shuffle(c.discard); c.discard = []; }
    if (c.hand.length < 10) c.hand.push(c.draw.pop()); else c.discard.push(c.draw.pop());
  }
}
export function beginPlayerTurn(run, c, rng) {
  c.turn++;
  c.tide = c.turn % 2 === 1 ? 'flow' : 'ebb'; // signature: FLOW turns +1 attack, EBB turns +2 Block
  if (!run.relics.includes('shellplate') || c.turn === 1) { if (c.turn > 1) c.block = 0; }
  c.energy = c.maxEnergy;
  for (const p of c.powers) {
    if (p.id === 'bulwark') c.block += p.n;
    if (p.id === 'phoenix') run.hp = Math.min(run.maxHp, run.hp + p.n);
  }
  drawCards(c, rng, 5 + (run.relics.includes('skull') ? 1 : 0));
  log(c, `— Turn ${c.turn}: your move —`);
}
function damageFoe(run, c, foe, raw, events) {
  let dmg = raw;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg); foe.block -= blocked; dmg -= blocked;
  foe.hp -= dmg;
  events.push({ type: 'hit', foe: foe.name, dmg, blocked });
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true; foe.hp = 0;
    events.push({ type: 'kill', foe: foe.name });
    if (run.relics.includes('bloodgem')) run.hp = Math.min(run.maxHp, run.hp + 4);
  }
  if (c.foes.every((f) => f.dead)) { c.over = true; c.won = true; }
}
export function playable(run, c, idx) {
  const card = cardView(c.hand[idx]);
  return !c.over && card.cost <= c.energy;
}
export function playCard(run, c, idx, targetIdx, rng) {
  const events = [];
  if (!playable(run, c, idx)) return events;
  const inst = c.hand[idx]; const card = cardView(inst); const fx = card.fx;
  c.energy -= card.cost;
  c.hand.splice(idx, 1);
  const alive = c.foes.filter((f) => !f.dead);
  let target = c.foes[targetIdx] && !c.foes[targetIdx].dead ? c.foes[targetIdx] : alive[0];
  const atkBonus = c.str + (card.kind === 'atk' && c.tide === 'flow' ? 1 : 0) + (card.kind === 'atk' && c.firstAtk && run.relics.includes('warhorn') ? 8 : 0);
  if (card.kind === 'atk') c.firstAtk = false;
  const hitOne = (foe, base) => {
    let d = base + atkBonus;
    if (fx.bonusVsAtk && foeIntent(foe).k === 'atk') d += fx.bonusVsAtk;
    if (fx.execute && foe.hp < foe.maxHp * 0.4) d *= 2;
    damageFoe(run, c, foe, d, events);
    if (fx.poison) foe.poison += fx.poison;
    if (fx.burn) foe.burn += fx.burn;
    if (fx.weak) foe.weak += fx.weak;
    if (fx.stunAtk && foeIntent(foe).k === 'atk') foe.stunned = true;
    if (c.powers.some((p) => p.id === 'stormlord') && card.kind === 'atk') foe.burn += 1;
  };
  if (fx.dmg && target) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const t = fx.randomHits ? rng.pick(c.foes.filter((f) => !f.dead)) : target;
      if (t && !t.dead) hitOne(t, fx.dmg);
    }
  } else if (target && (fx.poison || fx.burn || fx.weak || fx.stunAtk)) hitOne(target, 0);
  if (fx.dmgAll) {
    const extra = fx.perDiscard ? fx.perDiscard * c.discard.length : 0;
    for (const foe of c.foes.filter((f) => !f.dead)) {
      damageFoe(run, c, foe, fx.dmgAll + extra + atkBonus, events);
      if (fx.burnAll) foe.burn += fx.burnAll;
    }
  }
  if (fx.poisonAll) c.foes.forEach((f) => { if (!f.dead) f.poison += fx.poisonAll; });
  if (fx.vulnAll) c.foes.forEach((f) => { if (!f.dead) f.vuln += fx.vulnAll; });
  if (fx.tripleDots) c.foes.forEach((f) => { f.poison *= 3; f.burn *= 3; });
  if (fx.block) c.block += fx.block + (c.tide === 'ebb' ? 2 : 0);
  if (fx.mirrorBlock) c.block += Math.max(0, ...c.foes.filter((f) => !f.dead).map((f) => intentDamage(foeIntent(f), f)));
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.selfDmg) run.hp -= fx.selfDmg;
  if (fx.energy) c.energy += fx.energy;
  if (fx.redraw) { c.discard.push(...c.hand); c.hand = []; drawCards(c, rng, fx.redraw); }
  if (fx.draw) drawCards(c, rng, fx.draw);
  if (fx.power) {
    c.powers.push({ id: fx.power, n: fx.powerN || 0 });
    if (fx.power === 'stormlord') c.str += fx.powerN || 0;
    events.push({ type: 'power', name: card.name });
  }
  (fx.exhaust || fx.power ? c.exhaust : c.discard).push(inst);
  log(c, `Played ${card.name}`);
  if (run.hp <= 0) checkRevive(run, c, events);
  return events;
}
function checkRevive(run, c, events) {
  const phoenix = c.powers.some((p) => p.id === 'phoenix');
  if (!c.revived && (phoenix || run.relics.includes('phoenixfeather'))) {
    c.revived = true; run.hp = phoenix ? 20 : Math.round(run.maxHp * 0.3);
    events.push({ type: 'revive', hp: run.hp }); log(c, `Revived at ${run.hp} HP!`);
  } else { run.hp = 0; c.over = true; c.won = false; }
}
export function usePotion(run, c, idx, targetIdx) {
  const events = []; const p = run.potions[idx];
  if (!p || c.over) return events;
  run.potions.splice(idx, 1);
  if (p === 'fire') { const t = c.foes[targetIdx] && !c.foes[targetIdx].dead ? c.foes[targetIdx] : c.foes.find((f) => !f.dead); if (t) damageFoe(run, c, t, 20, events); }
  if (p === 'block') c.block += 15;
  if (p === 'energy') { c.energy += 2; }
  if (p === 'heal') run.hp = Math.min(run.maxHp, run.hp + 15);
  log(c, `Used ${p} potion`);
  return events;
}
export function endTurn(run, c, rng) {
  const events = [];
  if (c.over) return events;
  c.discard.push(...c.hand); c.hand = [];
  for (const foe of c.foes) {
    if (foe.dead) continue;
    // damage over time ticks before the foe acts
    const dot = foe.poison + foe.burn;
    if (dot > 0) { damageFoe(run, c, foe, dot, events); foe.poison = Math.max(0, foe.poison - 1); foe.burn = 0; if (foe.dead) continue; }
    const move = foeIntent(foe);
    if (foe.stunned) { foe.stunned = false; log(c, `${foe.name} is stunned — attack lost`); }
    else if (move.k === 'atk') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.n + foe.str;
        if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
        const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked;
        run.hp -= dmg;
        events.push({ type: 'hurt', foe: foe.name, dmg, blocked });
        if (run.hp <= 0) { checkRevive(run, c, events); if (c.over) return events; }
      }
    } else if (move.k === 'def') { foe.block += move.n; log(c, `${foe.name} gains ${move.n} Block`); }
    else if (move.k === 'buff') { foe.str += move.n; log(c, `${foe.name} gains +${move.n} Strength`); }
    else if (move.k === 'heal') { foe.hp = Math.min(foe.maxHp, foe.hp + move.n); log(c, `${foe.name} heals ${move.n}`); }
    else if (move.k === 'debuff') { c.weak = (c.weak || 0) + (move.weak || 0); c.vuln = (c.vuln || 0) + (move.vuln || 0); log(c, `${foe.name} curses you`); }
    foe.moveIdx++;
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
  }
  if (!c.over) beginPlayerTurn(run, c, rng);
  return events;
}
export function incomingDamage(c) {
  return c.foes.filter((f) => !f.dead).reduce((s, f) => {
    let d = intentDamage(foeIntent(f), f);
    if (f.weak > 0 && foeIntent(f).k === 'atk') d = Math.floor((foeIntent(f).n + f.str) * 0.75) * (foeIntent(f).hits || 1);
    return s + d;
  }, 0);
}
