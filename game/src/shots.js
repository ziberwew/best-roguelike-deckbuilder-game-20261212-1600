// shots.js — screenshot staging: real engine states (cards actually played through combat.js),
// reached via ?shot=combat|map|reward|boss&seed=N. The same screens a player sees.
import { startCombat, playCard, endTurn } from './combat.js';
import { rollCardRewards } from './state.js';

function richRun(app, floor, act) {
  const { run } = app;
  run.floor = floor; run.act = act; run.gold = 187; run.hp = 61; run.maxHp = 80;
  run.deck = ['strike','strike','guard','guard','spark','cleave','venom','kindle','flurry','expose',
    'riposte','surge','harpoon','maelstrom','execution','stormlord','bulwark','lunge','brace','focus']
    .map((id, i) => ({ id, up: i % 5 === 0 }));
  run.relics = ['lantern', 'anchor', 'glassblade', 'skull', 'warhorn'];
  run.potions = ['fire', 'block'];
  const node = run.map.find((n) => n.floor === floor);
  run.nodeId = node.id; app.node = node;
  run.map.forEach((n) => { if (n.floor < floor) n.done = true; });
  return run;
}
function playById(app, id, target = 0) {
  const c = app.combat;
  const idx = c.hand.findIndex((h) => h.id === id);
  if (idx >= 0) playCard(app.run, c, idx, target, app.rng);
}
function setHand(app, ids) {
  const c = app.combat;
  c.draw.unshift(...c.hand);
  c.hand = ids.map((id) => ({ id, up: id === 'execution' || id === 'maelstrom' }));
  for (const id of ids) { const i = c.draw.findIndex((d) => d.id === id); if (i >= 0) c.draw.splice(i, 1); }
}
export function stageShot(app, shot, helpers) {
  const { run, rng } = app;
  if (shot === 'map') {
    richRun(app, 3, 1);
    run.message = 'Act I cleared. The Vault splits three ways — elite for a relic, or rest and heal?';
    app.screen = 'map';
  } else if (shot === 'reward') {
    richRun(app, 2, 0);
    app.rewards = [{ id: 'maelstrom', up: false }, { id: 'flurry', up: false }, { id: 'phoenix', up: false }, { id: 'expose', up: false }];
    if (!run.relics.includes('crownshard')) run.relics.push('crownshard');
    app.rewardGold = 58; app.rewardRelic = 'venomvial'; app.rewardPotion = 'energy';
    app.screen = 'reward';
  } else if (shot === 'boss') {
    richRun(app, 7, 2); run.hp = 47; run.gold = 264;
    run.relics = ['lantern', 'anchor', 'glassblade', 'skull', 'warhorn', 'shellplate', 'bloodgem', 'phoenixfeather'];
    app.combat = startCombat(run, ['boss'], rng);
    app.screen = 'combat';
    setHand(app, ['stormlord', 'venom', 'expose', 'guard', 'spark']);
    playById(app, 'stormlord'); playById(app, 'venom'); playById(app, 'expose');
    endTurn(run, app.combat, rng); // boss acts, poison ticks, fresh hand drawn
    setHand(app, ['maelstrom', 'execution', 'harpoon', 'riposte', 'surge', 'kindle']);
    app.combat.energy = 4; app.combat.block = 9; run.hp = 47;
    app.combat.log.push('Boss intent read: block or burst?');
  } else { // combat cover: two foes, status on both, full hand, energy mid-turn
    richRun(app, 4, 1);
    app.combat = startCombat(run, ['wraith', 'angler'], rng);
    app.screen = 'combat';
    setHand(app, ['kindle', 'venom', 'brace', 'spark', 'strike']);
    playById(app, 'kindle', 0); playById(app, 'venom', 1); playById(app, 'brace');
    setHand(app, ['flurry', 'expose', 'brace', 'harpoon', 'surge', 'cleave']);
    app.combat.energy = 3; app.combat.block = 5; app.combat.tide = 'flow';
    app.combat.log.push('13 incoming, 5 blocked: Brace, or burst?');
  }
  helpers.draw();
}
