// render.js — every screen as DOM: combat (hero, foes with intents, hand, energy, piles,
// mini-map), branching map, card reward, shop, rest, event, deck view, win/lose.
import { cardView, RARITY } from './data-cards.js';
import { ACTS, RELIC_BY_ID, POTIONS, intentLabel } from './data-foes.js';
import { foeIntent, incomingDamage } from './combat.js';
import { NODE_ICON, reachable } from './state.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function headerHtml(run) {
  const relics = run.relics.map((id) => `<span title="${esc(RELIC_BY_ID[id].name)}: ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].icon}</span>`).join('') || '<small style="font-size:13px">no relics yet</small>';
  return `<header><div class="title">ASHEN <span>TIDE</span></div>
    <div class="stat">❤ <b>${run.hp}/${run.maxHp}</b></div>
    <div class="stat">🪙 <b>${run.gold}</b> gold</div>
    <div class="stat">🂡 Deck <b>${run.deck.length}</b></div>
    <div class="stat">${ACTS[run.act].name} · Floor <b>${run.floor + 1}/8</b></div>
    <div id="relics">${relics}</div></header>`;
}
export function cardHtml(inst, opts = {}) {
  const c = cardView(inst);
  const cls = ['card', opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : ''].join(' ');
  return `<div class="${cls}" data-action="${opts.action || 'card'}" data-idx="${opts.idx ?? ''}" style="border-color:${RARITY[c.rarity]}">
    <div class="cost">${c.cost}</div>${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <h4>${esc(c.name)}</h4><div class="icon">${c.icon}</div>
    <div class="kind" style="color:${RARITY[c.rarity]}">${c.kind}</div><p>${esc(c.text)}</p>
    <div class="rarity" style="color:${RARITY[c.rarity]}">${c.rarity}${c.up ? ' · upgraded' : ''}</div></div>`;
}
function foeArt(foe) {
  const s = foe.boss ? 196 : 158;
  const eyes = `<path d="M32 38 L50 44 M78 38 L60 44" stroke="#1c1917" stroke-width="5" stroke-linecap="round"/>
    <circle cx="42" cy="50" r="6" fill="#fff"/><circle cx="68" cy="50" r="6" fill="#fff"/>
    <circle cx="42" cy="50" r="3" fill="#dc2626"/><circle cx="68" cy="50" r="3" fill="#dc2626"/>`;
  const mouth = `<path d="M36 76 L44 68 L52 76 L60 68 L68 76 L74 69" stroke="#1c1917" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
  const shapes = {
    crab: `<ellipse cx="55" cy="62" rx="40" ry="28"/><circle cx="12" cy="40" r="15"/><circle cx="98" cy="40" r="15"/>`,
    bird: `<ellipse cx="55" cy="58" rx="30" ry="36"/><path d="M55 30 L86 44 L55 52Z" fill="#f59e0b"/>`,
    hood: `<path d="M55 8 L92 96 L18 96Z"/>`, blob: `<path d="M15 96 Q10 30 55 22 Q100 30 95 96Z"/>`,
    knight: `<rect x="28" y="14" width="54" height="82" rx="12"/><rect x="28" y="40" width="54" height="8" fill="#1c1917"/>`,
    ghost: `<path d="M22 96 L22 44 Q22 12 55 12 Q88 12 88 44 L88 96 L72 82 L55 96 L38 82Z"/>`,
    golem: `<rect x="20" y="30" width="70" height="66" rx="10"/><circle cx="55" cy="18" r="17"/>`,
    fish: `<ellipse cx="50" cy="58" rx="42" ry="30"/><path d="M88 58 L108 36 L108 80Z"/><circle cx="50" cy="16" r="9" fill="#fde68a"/>`,
    twins: `<circle cx="36" cy="42" r="24"/><circle cx="74" cy="42" r="24"/><rect x="22" y="62" width="66" height="34" rx="12"/>`,
    whale: `<ellipse cx="52" cy="60" rx="46" ry="32"/><path d="M92 52 L112 30 L110 66Z"/>`,
    hound: `<ellipse cx="52" cy="64" rx="38" ry="26"/><circle cx="88" cy="42" r="18"/><path d="M80 28 L74 8 L92 20Z"/>`,
    oracle: `<circle cx="55" cy="40" r="28"/><path d="M25 96 Q55 58 85 96Z"/><circle cx="55" cy="40" r="10" fill="#fde68a"/>`,
    sentinel: `<rect x="30" y="10" width="50" height="86" rx="8"/><path d="M30 10 L55 -4 L80 10Z"/>`,
    phoenix: `<path d="M55 96 Q20 60 14 18 Q44 34 55 52 Q66 34 96 18 Q90 60 55 96Z"/>`,
    boss: `<path d="M10 100 Q6 34 55 26 Q104 34 100 100Z"/><path d="M22 30 L34 4 L48 24 L55 2 L63 24 L77 4 L89 30Z" fill="#f59e0b"/>`,
  };
  return `<svg width="${s}" height="${s * 0.92}" viewBox="0 0 110 104">
    <ellipse cx="55" cy="99" rx="38" ry="5" fill="#0002"/>
    <g fill="${foe.hue}">${shapes[foe.shape] || shapes.blob}</g>
    <path d="M18 88 Q36 78 55 88 Q74 98 92 88" stroke="#ffffff88" stroke-width="4" fill="none"/>
    <path d="M24 24 Q55 8 86 24" stroke="#ffffff66" stroke-width="4" fill="none"/>${eyes}${mouth}</svg>`;
}
function statusChips(f) {
  const chips = [];
  if (f.block) chips.push(`<span class="chip blue">🛡 Block ${f.block}</span>`);
  if (f.str) chips.push(`<span class="chip red">▲ Str +${f.str}</span>`);
  if (f.poison) chips.push(`<span class="chip green">☠ Poison ${f.poison}</span>`);
  if (f.burn) chips.push(`<span class="chip red">🔥 Burn ${f.burn}</span>`);
  if (f.weak) chips.push(`<span class="chip purple">▼ Weak ${f.weak}</span>`);
  if (f.vuln) chips.push(`<span class="chip purple">◉ Vuln ${f.vuln}</span>`);
  if (f.stunned) chips.push(`<span class="chip">💫 Stunned</span>`);
  return chips.join('');
}
export function combatHtml(app) {
  const { run, combat: c } = app;
  const incoming = incomingDamage(c);
  const foes = c.foes.map((f, i) => {
    const move = foeIntent(f);
    const intentCls = f.stunned ? 'safe' : move.k === 'atk' ? '' : move.k === 'buff' ? 'buff' : 'safe';
    const intentTxt = f.dead ? '☠ slain' : f.stunned ? '💫 stunned' : `${intentLabel(move, f)} <small>next</small>`;
    return `<div class="foe ${f.boss ? 'boss' : ''} ${f.dead ? 'dead' : ''} ${app.target === i ? 'target' : ''}" data-action="target" data-idx="${i}">
      <h2>${esc(f.name)}${f.elite ? ' ★ELITE' : ''}${f.boss ? ' ♛ BOSS' : ''}</h2>
      <div class="intent ${intentCls}">${intentTxt}</div>
      <div class="art">${foeArt(f)}</div>
      <div class="hpbar"><i style="width:${Math.max(0, f.hp / f.maxHp * 100)}%"></i><span>❤ ${f.hp} / ${f.maxHp}</span></div>
      <div class="chips">${statusChips(f) || '<span class="chip">no status</span>'}</div>
      <p style="margin-top:8px;font-size:15.5px;font-weight:900;color:#44403c">Then: ${[1,2].map(k=>intentLabel(f.moves[(f.moveIdx+k)%f.moves.length],f)).join(' → ')}</p></div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => cardHtml(inst, { idx: i, key: i + 1, selected: app.selected === i, unplayable: cardView(inst).cost > c.energy })).join('');
  const powers = c.powers.map((p) => `<span class="chip purple">✦ ${p.id} ${p.n}</span>`).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="chip" data-action="potion" data-idx="${i}" title="${esc(p.text)}">${p.icon} ${esc(p.name)}</button>`;
  }).join('') || '<span class="chip">no potions</span>';
  const road = run.map.filter((n) => n.floor >= run.floor).slice(0, 7)
    .map((n) => `${n.done ? '✓' : n.id === run.nodeId ? '●' : '○'} ${NODE_ICON[n.kind]} F${n.floor + 1} ${n.kind}`).join('<br>');
  return `${headerHtml(run)}
  <div id="arena">
    <div id="hero"><div class="face"><svg width="92" height="92" viewBox="0 0 100 100"><path d="M50 4 L86 92 L14 92Z" fill="#0f766e"/><circle cx="50" cy="40" r="17" fill="#fde68a"/><path d="M33 34 Q50 20 67 34 L63 26 Q50 16 37 26Z" fill="#134e4a"/><circle cx="44" cy="40" r="3" fill="#1c1917"/><circle cx="56" cy="40" r="3" fill="#1c1917"/><path d="M28 92 Q50 72 72 92" stroke="#f59e0b" stroke-width="5" fill="none"/></svg></div><h2>The Tidewalker</h2><div class="sub">cartographer of the drowned road</div>
      <div class="hpbar"><i style="width:${run.hp / run.maxHp * 100}%"></i><span>❤ ${run.hp} / ${run.maxHp}</span></div>
      <div class="chips"><span class="chip blue">🛡 Block ${c.block}</span><span class="chip ${c.tide === 'flow' ? 'red' : 'blue'}">🌊 Tide ${c.tide === 'flow' ? 'FLOW +1 ATK' : 'EBB +2 BLOCK'}</span>${c.str ? `<span class="chip red">▲ Str +${c.str}</span>` : ''}${powers}</div>
      <div class="chips">${potions}</div>
      <p style="margin-top:9px;font-size:14px;font-weight:700">Turn ${c.turn} · ${app.selected !== null ? 'now click a foe!' : 'click a card, then a foe'}</p></div>
    <div id="foes">${foes}</div>
    <div id="side">
      <div class="panel"><h3>Incoming damage</h3><div id="incoming">⚔ ${incoming} incoming<br>🛡 ${c.block} block → ❤ ${Math.max(0, incoming - c.block)} through</div></div>
      <div class="panel" id="minimap"><h3>Road to the boss ♛</h3><div class="road">${road}</div></div>
      <div class="panel"><h3>Battle log</h3><div id="log">${c.log.slice(-6).map(esc).join('<br>')}</div></div>
    </div>
  </div>
  <div id="handbar">
    <div id="piles"><div class="pile"><span class="n">${c.draw.length}</span><small>DRAW PILE</small></div>
      <div class="pile discard"><span class="n">${c.discard.length}</span><small>DISCARD</small></div></div>
    <div id="energy"><span class="n">${c.energy}/${c.maxEnergy}</span><small>ENERGY</small></div>
    <div id="hand">${hand || '<p style="font-size:20px;font-weight:900;padding-top:70px">Hand empty — end your turn.</p>'}</div>
    <button class="bigbtn" id="endturn" data-action="endturn">END TURN ⏎</button>
    <div id="hint">Keys 1–9 play card · Enter ends turn<br>D deck · M map · R new run</div>
  </div>${app.showDeck ? deckOverlay(run) : ''}`;
}
export function deckOverlay(run) {
  const cards = run.deck.map((inst) => cardHtml(inst, { action: 'noop' })).join('');
  return `<div class="overlay"><h1 style="text-align:center;font-size:32px">Your deck — ${run.deck.length} cards</h1>
    <p class="lede" style="text-align:center;font-style:italic">36-card pool · 4 rarities · click anywhere or press D to close</p>
    <div class="deckgrid" data-action="closedeck">${cards}</div></div>`;
}
export function mapHtml(app) {
  const { run } = app;
  const avail = reachable(run);
  const pos = (n) => ({ x: 90 + (n.col + 0.5) / n.cols * 1010, y: 478 - n.floor * 62 });
  let lines = '';
  for (const n of run.map) for (const mId of n.next) {
    const a = pos(n); const b = pos(run.map[mId]);
    const hot = n.id === run.nodeId && avail.includes(mId);
    const traveled = n.done && run.map[mId].done;
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#dc2626' : traveled ? '#0f766e' : '#a8a29e'}" stroke-width="${hot || traveled ? 5 : 3}" stroke-dasharray="7 6"/>`;
  }
  const nodes = run.map.map((n) => {
    const p = pos(n);
    const cls = ['node', n.kind === 'boss' ? 'boss' : '', n.done || n.id === run.nodeId ? 'done' : '', avail.includes(n.id) ? 'avail' : ''].join(' ');
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px" data-action="node" data-idx="${n.id}" title="Floor ${n.floor + 1}: ${n.kind}">${NODE_ICON[n.kind]}<small>${n.kind}</small></div>`;
  }).join('');
  const labels = ACTS.map((a, i) => `<div class="actlabel" style="top:${478 - [0, 3, 6][i] * 62 - 10}px;color:${a.tint}">${a.name}</div>`).join('');
  return `${headerHtml(run)}<div class="screen">
    <h1>The Drowned Road — 21 rooms, 3 acts, one boss</h1>
    <p class="lede">${esc(run.message)} Red = reachable: ⚔ battle · ☠ elite (relic!) · 🔥 rest · 🪙 shop · ❓ event · ♛ boss.</p>
    <div id="mapwrap"><svg width="1192" height="520" style="position:absolute;inset:0">${lines}</svg>${labels}${nodes}</div>
  </div>${app.showDeck ? deckOverlay(run) : ''}`;
}
export function rewardHtml(app) {
  const { run } = app;
  const cards = app.rewards.map((inst, i) => cardHtml(inst, { idx: i, action: 'reward', key: i + 1 })).join('');
  const extras = [app.rewardGold ? `🪙 +${app.rewardGold} gold` : '', app.rewardRelic ? `${RELIC_BY_ID[app.rewardRelic].icon} Relic: ${RELIC_BY_ID[app.rewardRelic].name} — ${RELIC_BY_ID[app.rewardRelic].text}` : '',
    app.rewardPotion ? `🧪 Potion found` : ''].filter(Boolean).join(' &nbsp;·&nbsp; ');
  return `${headerHtml(run)}<div class="screen">
    <h1>🏆 Victory! Choose a card for your deck</h1>
    <p class="lede">${extras} &nbsp;·&nbsp; Deck grows: ${run.deck.length} cards · HP ${run.hp}/${run.maxHp}</p>
    <div class="rewardcards">${cards}</div>
    <div class="center"><button class="bigbtn" data-action="skipreward">Skip — keep deck lean</button></div>
    <p class="lede">Rare cards glow amber · upgraded cards gain + · elites always drop a relic</p>
    <div class="panel" style="max-width:980px;margin:14px auto 0;text-align:center">
      <h3>Your deck so far — ${run.deck.length} cards · relics ${run.relics.map(id=>RELIC_BY_ID[id].icon).join(' ')}</h3>
      <p style="font-size:15.5px;font-weight:700;line-height:1.7">${run.deck.map(d=>cardView(d).name).join(' · ')}</p>
      <p style="font-size:14px;color:#57534e">Next: back to the branching map — rest 🔥, shop 🪙, elite ☠ for another relic, then the boss ♛ on floor 8.</p></div>
  </div>`;
}
export function choiceHtml(app) {
  const { run } = app;
  let body = '';
  if (app.screen === 'rest') {
    body = `<h1>🔥 Rest Site</h1><p class="lede">Emberlight, warm soup, a whetstone. Choose one.</p>
    <div class="choices">
      <div class="choice" data-action="restheal"><div class="big">❤</div><h3>Rest</h3><p>Heal 30% of max HP<br>(${run.hp} → ${Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3))})</p></div>
      <div class="choice" data-action="restupgrade"><div class="big">⬆</div><h3>Smith</h3><p>Upgrade a card in your deck<br>(bigger numbers, same cost)</p></div>
    </div>`;
    if (app.upgrading) body += `<div class="deckgrid" style="margin-top:12px">${run.deck.map((inst, i) => cardHtml(inst, { idx: i, action: 'upgrade' })).join('')}</div>`;
  } else if (app.screen === 'shop') {
    const s = app.shop;
    body = `<h1>🪙 The Salt Merchant</h1><p class="lede">You have ${run.gold} gold. Cards 55 · remove 75 · relic 150 · potion 40.</p>
    <div class="rewardcards">${s.cards.map((inst, i) => cardHtml(inst, { idx: i, action: 'buycard' })).join('')}</div>
    <div class="choices">
      ${s.relic ? `<div class="choice" data-action="buyrelic"><div class="big">${RELIC_BY_ID[s.relic].icon}</div><h3>${RELIC_BY_ID[s.relic].name} — 150g</h3><p>${RELIC_BY_ID[s.relic].text}</p></div>` : ''}
      <div class="choice" data-action="removecard"><div class="big">✂</div><h3>Remove a card — 75g</h3><p>Thinner deck, stronger draws.</p></div>
      <div class="choice" data-action="buypotion"><div class="big">🧪</div><h3>Potion — 40g</h3><p>A bottled answer for a bad turn.</p></div>
    </div>
    ${app.removing ? `<div class="deckgrid" style="margin-top:10px">${run.deck.map((inst, i) => cardHtml(inst, { idx: i, action: 'removepick' })).join('')}</div>` : ''}
    <div class="center"><button class="bigbtn" data-action="leave">Leave shop → map</button></div>`;
  } else if (app.screen === 'event') {
    const ev = app.event;
    body = `<h1>❓ ${esc(ev.title)}</h1><p class="lede">${esc(ev.text)}</p>
    <div class="choices">${ev.choices.map((ch, i) => `<div class="choice" data-action="event" data-idx="${i}"><div class="big">${i === 0 ? '✦' : '○'}</div><h3>${esc(ch.label)}</h3></div>`).join('')}</div>`;
  } else if (app.screen === 'win' || app.screen === 'lose') {
    const win = app.screen === 'win';
    body = `<h1>${win ? '♛ THE ASHEN TIDE FALLS!' : '☠ The tide takes you…'}</h1>
    <p class="lede">${win ? 'The crown cracks, the road dries, the map is yours.' : 'Your deck sinks. The road redraws itself.'}</p>
    <div class="choices"><div class="choice"><div class="big">${win ? '🏆' : '🌊'}</div><h3>Run summary</h3>
    <p>Floors cleared: ${run.floor + 1}/8<br>Foes slain: ${run.kills}<br>Deck: ${run.deck.length} cards · Relics: ${run.relics.length}<br>Gold: ${run.gold} · HP: ${run.hp}/${run.maxHp}<br>Seed: ${run.seed}</p></div></div>
    <div class="center"><button class="bigbtn" data-action="newrun">↻ New run (R)</button></div>`;
  }
  return `${headerHtml(run)}<div class="screen">${body}</div>${app.showDeck ? deckOverlay(run) : ''}`;
}
export function render(app) {
  const el = document.getElementById('stage');
  el.innerHTML = app.screen === 'combat' ? combatHtml(app)
    : app.screen === 'map' ? mapHtml(app)
    : app.screen === 'reward' ? rewardHtml(app) : choiceHtml(app);
}
