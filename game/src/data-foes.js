// data-foes.js — 15 foes across 3 acts, 12 relics, 4 potions. Intents are telegraphed, never hidden.
// move: {k:'atk',n,hits?} {k:'def',n} {k:'buff',n} {k:'debuff',weak/vuln} {k:'summon'} {k:'heal',n}
export const ACTS = [
  { name: 'Act I · Ember Shore', tint: '#f59e0b' },
  { name: 'Act II · Drowned Vault', tint: '#0e7490' },
  { name: 'Act III · Ashen Crown', tint: '#7c3aed' },
];
export const FOES = [
  { id:'crab', name:'Cinder Crab', act:0, hp:34, hue:'#e4572e', shape:'crab', moves:[{k:'atk',n:7},{k:'def',n:8},{k:'atk',n:10}] },
  { id:'gull', name:'Screech Gull', act:0, hp:28, hue:'#64748b', shape:'bird', moves:[{k:'atk',n:5,hits:2},{k:'debuff',weak:1},{k:'atk',n:9}] },
  { id:'cultist', name:'Tide Cultist', act:0, hp:36, hue:'#0e7490', shape:'hood', moves:[{k:'buff',n:2},{k:'atk',n:8},{k:'atk',n:11}] },
  { id:'slime', name:'Brine Slime', act:0, hp:42, hue:'#16a34a', shape:'blob', moves:[{k:'atk',n:6},{k:'debuff',vuln:1},{k:'atk',n:8}] },
  { id:'knight', name:'Rust Knight', act:0, hp:58, elite:true, hue:'#b45309', shape:'knight', moves:[{k:'atk',n:12},{k:'def',n:12},{k:'atk',n:7,hits:2}] },
  { id:'wraith', name:'Vault Wraith', act:1, hp:52, hue:'#6d28d9', shape:'ghost', moves:[{k:'atk',n:11},{k:'debuff',weak:2},{k:'atk',n:6,hits:3}] },
  { id:'golem', name:'Coral Golem', act:1, hp:78, hue:'#db2777', shape:'golem', moves:[{k:'def',n:14},{k:'atk',n:15},{k:'buff',n:3}] },
  { id:'angler', name:'Lantern Angler', act:1, hp:60, hue:'#0369a1', shape:'fish', moves:[{k:'atk',n:13},{k:'heal',n:10},{k:'atk',n:9,hits:2}] },
  { id:'twins', name:'Drowned Twins', act:1, hp:48, hue:'#0891b2', shape:'twins', moves:[{k:'atk',n:8,hits:2},{k:'buff',n:2},{k:'atk',n:14}] },
  { id:'levi', name:'Vault Leviathan', act:1, hp:92, elite:true, hue:'#1e40af', shape:'whale', moves:[{k:'atk',n:16},{k:'def',n:16},{k:'atk',n:8,hits:3},{k:'debuff',vuln:2}] },
  { id:'ashhound', name:'Ash Hound', act:2, hp:66, hue:'#dc2626', shape:'hound', moves:[{k:'atk',n:9,hits:2},{k:'atk',n:17},{k:'debuff',weak:2}] },
  { id:'oracle', name:'Crown Oracle', act:2, hp:72, hue:'#9333ea', shape:'oracle', moves:[{k:'buff',n:3},{k:'atk',n:15},{k:'debuff',vuln:2}] },
  { id:'sentinel', name:'Obsidian Sentinel', act:2, hp:95, hue:'#334155', shape:'sentinel', moves:[{k:'def',n:18},{k:'atk',n:18},{k:'atk',n:10,hits:2}] },
  { id:'phoenixfoe', name:'Pyre Phoenix', act:2, hp:80, elite:true, hue:'#ea580c', shape:'phoenix', moves:[{k:'atk',n:12,hits:2},{k:'heal',n:14},{k:'atk',n:20}] },
  { id:'boss', name:'THE ASHEN TIDE', act:2, hp:152, boss:true, hue:'#7c2d12', shape:'boss', moves:[{k:'atk',n:12,hits:2},{k:'buff',n:3},{k:'atk',n:20},{k:'debuff',weak:2,vuln:1},{k:'def',n:20},{k:'atk',n:9,hits:3}] },
];
export const FOE_BY_ID = Object.fromEntries(FOES.map((f) => [f.id, f]));
export const RELICS = [
  { id:'lantern', name:'Storm Lantern', icon:'🏮', text:'+1 Energy every turn.' },
  { id:'anchor', name:'Iron Anchor', icon:'⚓', text:'Start combat with 10 Block.' },
  { id:'emberheart', name:'Ember Heart', icon:'❤', text:'Heal 6 after each combat.' },
  { id:'glassblade', name:'Glass Blade', icon:'🗡', text:'+2 Strength.' },
  { id:'tidecoin', name:'Tide Coin', icon:'🪙', text:'+40% gold from foes.' },
  { id:'skull', name:'Oracle Skull', icon:'💀', text:'Draw +1 card each turn.' },
  { id:'venomvial', name:'Venom Vial', icon:'🧪', text:'Foes start with 3 Poison.' },
  { id:'phoenixfeather', name:'Phoenix Feather', icon:'🪶', text:'Revive once at 30% HP.' },
  { id:'warhorn', name:'War Horn', icon:'📯', text:'First attack each combat deals +8.' },
  { id:'shellplate', name:'Shell Plate', icon:'🐚', text:'Block carries over between turns.' },
  { id:'bloodgem', name:'Blood Gem', icon:'♦', text:'Killing a foe heals 4 HP.' },
  { id:'crownshard', name:'Crown Shard', icon:'♛', text:'Card rewards offer 4 choices.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const POTIONS = [
  { id:'fire', name:'Fire Potion', icon:'🔥', text:'Deal 20 damage to a foe.' },
  { id:'block', name:'Stone Potion', icon:'🪨', text:'Gain 15 Block.' },
  { id:'energy', name:'Swift Potion', icon:'⚡', text:'Gain 2 Energy, draw 2.' },
  { id:'heal', name:'Mend Potion', icon:'✚', text:'Heal 15 HP.' },
];
export function intentLabel(move, foe) {
  if (!move) return '…';
  const str = foe.str || 0;
  if (move.k === 'atk') return `⚔ ${move.n + str}${move.hits ? '×' + move.hits : ''}`;
  if (move.k === 'def') return `🛡 ${move.n}`;
  if (move.k === 'buff') return `▲ +${move.n} STR`;
  if (move.k === 'debuff') return '▼ ' + [move.weak ? `Weak ${move.weak}` : '', move.vuln ? `Vuln ${move.vuln}` : ''].filter(Boolean).join(' ');
  if (move.k === 'heal') return `✚ heal ${move.n}`;
  return move.k;
}
export function intentDamage(move, foe) {
  if (!move || move.k !== 'atk' || foe.stunned) return 0;
  return (move.n + (foe.str || 0)) * (move.hits || 1);
}
