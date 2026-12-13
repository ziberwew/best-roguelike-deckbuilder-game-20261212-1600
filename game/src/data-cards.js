// data-cards.js — the 36-card pool: 4 rarities, attacks / skills / powers, every card combo-ready.
// kind: atk (needs target) | skill | power. fx keys are read by combat.js applyCardFx.
export const RARITY = { starter: '#8a7a5c', common: '#2e7d6b', uncommon: '#2563eb', rare: '#b45309' };
export const CARDS = [
  // starters (in the opening 10-card deck)
  { id:'strike', name:'Tide Strike', cost:1, rarity:'starter', kind:'atk', icon:'⚔', text:'Deal 6 damage.', fx:{ dmg:6 }, up:{ dmg:9, text:'Deal 9 damage.' } },
  { id:'guard', name:'Shell Guard', cost:1, rarity:'starter', kind:'skill', icon:'🛡', text:'Gain 5 Block.', fx:{ block:5 }, up:{ block:8, text:'Gain 8 Block.' } },
  { id:'spark', name:'Ember Spark', cost:0, rarity:'starter', kind:'atk', icon:'✦', text:'Deal 3 damage. Draw 1.', fx:{ dmg:3, draw:1 }, up:{ dmg:5, text:'Deal 5 damage. Draw 1.' } },
  // commons
  { id:'cleave', name:'Reef Cleave', cost:1, rarity:'common', kind:'atk', icon:'🌊', text:'Deal 5 damage to ALL foes.', fx:{ dmgAll:5 }, up:{ dmgAll:8, text:'Deal 8 damage to ALL foes.' } },
  { id:'jab', name:'Quick Jab', cost:0, rarity:'common', kind:'atk', icon:'➤', text:'Deal 4 damage.', fx:{ dmg:4 }, up:{ dmg:6, text:'Deal 6 damage.' } },
  { id:'brace', name:'Brace', cost:1, rarity:'common', kind:'skill', icon:'⬢', text:'Gain 8 Block.', fx:{ block:8 }, up:{ block:11, text:'Gain 11 Block.' } },
  { id:'venom', name:'Venom Dart', cost:1, rarity:'common', kind:'atk', icon:'☠', text:'Apply 4 Poison.', fx:{ poison:4 }, up:{ poison:6, text:'Apply 6 Poison.' } },
  { id:'shove', name:'Shove', cost:1, rarity:'common', kind:'atk', icon:'✋', text:'Deal 5. Apply 1 Weak.', fx:{ dmg:5, weak:1 }, up:{ dmg:7, weak:2, text:'Deal 7. Apply 2 Weak.' } },
  { id:'focus', name:'Deep Breath', cost:1, rarity:'common', kind:'skill', icon:'◎', text:'Draw 2 cards.', fx:{ draw:2 }, up:{ draw:3, text:'Draw 3 cards.' } },
  { id:'kindle', name:'Kindle', cost:1, rarity:'common', kind:'atk', icon:'🔥', text:'Deal 4. Apply 2 Burn.', fx:{ dmg:4, burn:2 }, up:{ dmg:6, burn:3, text:'Deal 6. Apply 3 Burn.' } },
  { id:'mend', name:'Salt Mend', cost:1, rarity:'common', kind:'skill', icon:'✚', text:'Heal 4 HP. Exhaust.', fx:{ heal:4, exhaust:true }, up:{ heal:7, text:'Heal 7 HP. Exhaust.' } },
  { id:'lunge', name:'Lunge', cost:2, rarity:'common', kind:'atk', icon:'⚡', text:'Deal 12 damage.', fx:{ dmg:12 }, up:{ dmg:16, text:'Deal 16 damage.' } },
  { id:'tidewall', name:'Tidewall', cost:2, rarity:'common', kind:'skill', icon:'≋', text:'Gain 13 Block.', fx:{ block:13 }, up:{ block:17, text:'Gain 17 Block.' } },
  // uncommons
  { id:'flurry', name:'Flurry', cost:1, rarity:'uncommon', kind:'atk', icon:'✕', text:'Deal 3 damage 3 times.', fx:{ dmg:3, hits:3 }, up:{ dmg:4, text:'Deal 4 damage 3 times.' } },
  { id:'expose', name:'Expose', cost:1, rarity:'uncommon', kind:'skill', icon:'◉', text:'Apply 2 Vulnerable to ALL.', fx:{ vulnAll:2 }, up:{ vulnAll:3, text:'Apply 3 Vulnerable to ALL.' } },
  { id:'surge', name:'Surge', cost:0, rarity:'uncommon', kind:'skill', icon:'↯', text:'Gain 1 Energy. Exhaust.', fx:{ energy:1, exhaust:true }, up:{ energy:2, text:'Gain 2 Energy. Exhaust.' } },
  { id:'riposte', name:'Riposte', cost:1, rarity:'uncommon', kind:'atk', icon:'↩', text:'Deal 6. Gain 6 Block.', fx:{ dmg:6, block:6 }, up:{ dmg:8, block:8, text:'Deal 8. Gain 8 Block.' } },
  { id:'toxic', name:'Toxic Bloom', cost:1, rarity:'uncommon', kind:'skill', icon:'❀', text:'Apply 3 Poison to ALL foes.', fx:{ poisonAll:3 }, up:{ poisonAll:5, text:'Apply 5 Poison to ALL foes.' } },
  { id:'anchor', name:'Anchor Drop', cost:2, rarity:'uncommon', kind:'atk', icon:'⚓', text:'Deal 10. Apply 2 Weak.', fx:{ dmg:10, weak:2 }, up:{ dmg:14, weak:3, text:'Deal 14. Apply 3 Weak.' } },
  { id:'secondwind', name:'Second Wind', cost:1, rarity:'uncommon', kind:'skill', icon:'♻', text:'Discard hand, draw 5.', fx:{ redraw:5 }, up:{ redraw:6, cost:0, text:'Discard hand, draw 6.' } },
  { id:'pyre', name:'Pyre Song', cost:2, rarity:'uncommon', kind:'atk', icon:'♨', text:'Deal 7 to ALL. Apply 2 Burn to ALL.', fx:{ dmgAll:7, burnAll:2 }, up:{ dmgAll:10, burnAll:3, text:'Deal 10 to ALL. Apply 3 Burn to ALL.' } },
  { id:'bulwark', name:'Bulwark', cost:2, rarity:'uncommon', kind:'power', icon:'♜', text:'POWER: +3 Block each turn.', fx:{ power:'bulwark', powerN:3 }, up:{ powerN:5, text:'POWER: +5 Block each turn.' } },
  { id:'bloodpact', name:'Blood Pact', cost:0, rarity:'uncommon', kind:'skill', icon:'♥', text:'Lose 3 HP. Draw 3. Gain 1 Energy.', fx:{ selfDmg:3, draw:3, energy:1 }, up:{ draw:4, text:'Lose 3 HP. Draw 4. Gain 1 Energy.' } },
  { id:'harpoon', name:'Harpoon', cost:1, rarity:'uncommon', kind:'atk', icon:'†', text:'Deal 8. If foe intends to attack, +6.', fx:{ dmg:8, bonusVsAtk:6 }, up:{ dmg:11, bonusVsAtk:8, text:'Deal 11. If foe intends to attack, +8.' } },
  { id:'mirror', name:'Mirror Skin', cost:1, rarity:'uncommon', kind:'skill', icon:'◇', text:'Gain Block = foe intent damage.', fx:{ mirrorBlock:true }, up:{ mirrorBlock:true, block:4, text:'Gain Block = intent + 4.' } },
  // rares
  { id:'maelstrom', name:'Maelstrom', cost:3, rarity:'rare', kind:'atk', icon:'🌀', text:'Deal 14 to ALL. Draw 2.', fx:{ dmgAll:14, draw:2 }, up:{ dmgAll:19, text:'Deal 19 to ALL. Draw 2.' } },
  { id:'execution', name:'Execution', cost:2, rarity:'rare', kind:'atk', icon:'♠', text:'Deal 16. Double if foe < 40% HP.', fx:{ dmg:16, execute:true }, up:{ dmg:21, text:'Deal 21. Double if foe < 40% HP.' } },
  { id:'phoenix', name:'Phoenix Heart', cost:2, rarity:'rare', kind:'power', icon:'🦅', text:'POWER: heal 3 each turn; revive once at 20 HP.', fx:{ power:'phoenix', powerN:3 }, up:{ powerN:5, text:'POWER: heal 5 each turn; revive once at 20 HP.' } },
  { id:'stormlord', name:'Stormlord', cost:2, rarity:'rare', kind:'power', icon:'☈', text:'POWER: +2 Strength. Attacks apply 1 Burn.', fx:{ power:'stormlord', powerN:2 }, up:{ powerN:3, text:'POWER: +3 Strength. Attacks apply 1 Burn.' } },
  { id:'timeloop', name:'Time Loop', cost:1, rarity:'rare', kind:'skill', icon:'∞', text:'Gain 2 Energy. Draw 2. Exhaust.', fx:{ energy:2, draw:2, exhaust:true }, up:{ energy:3, text:'Gain 3 Energy. Draw 2. Exhaust.' } },
  { id:'leviathan', name:'Leviathan Call', cost:3, rarity:'rare', kind:'atk', icon:'🐋', text:'Deal 26 damage.', fx:{ dmg:26 }, up:{ dmg:34, text:'Deal 34 damage.' } },
  { id:'aegis', name:'Aegis of Dawn', cost:2, rarity:'rare', kind:'skill', icon:'☀', text:'Gain 20 Block. Heal 6.', fx:{ block:20, heal:6 }, up:{ block:26, heal:9, text:'Gain 26 Block. Heal 9.' } },
  { id:'plague', name:'Plague Tide', cost:2, rarity:'rare', kind:'skill', icon:'☣', text:'Triple all Poison & Burn on foes.', fx:{ tripleDots:true }, up:{ tripleDots:true, draw:2, text:'Triple all Poison & Burn. Draw 2.' } },
  { id:'gambler', name:"Gambler\u2019s Coin", cost:1, rarity:'rare', kind:'atk', icon:'◐', text:'Deal 6 three times to random foes.', fx:{ dmg:6, hits:3, randomHits:true }, up:{ dmg:8, text:'Deal 8 three times to random foes.' } },
  { id:'undertow', name:'Undertow', cost:1, rarity:'rare', kind:'atk', icon:'⤵', text:'Deal 7. Foe loses its next attack.', fx:{ dmg:7, stunAtk:true }, up:{ dmg:10, text:'Deal 10. Foe loses its next attack.' } },
  { id:'crownfall', name:'Crownfall', cost:3, rarity:'rare', kind:'atk', icon:'♛', text:'Deal 10 to ALL, +2 per card in discard.', fx:{ dmgAll:10, perDiscard:2 }, up:{ dmgAll:13, perDiscard:3, text:'Deal 13 to ALL, +3 per card in discard.' } },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function cardView(inst) { // inst = {id, up}
  const base = CARD_BY_ID[inst.id];
  if (!inst.up) return { ...base, up: false };
  const fx = { ...base.fx, ...Object.fromEntries(Object.entries(base.up).filter(([k]) => k !== 'text' && k !== 'cost')) };
  return { ...base, fx, cost: base.up.cost ?? base.cost, text: base.up.text, name: base.name + '+', up: true };
}
export const STARTER_DECK = ['strike','strike','strike','strike','guard','guard','guard','guard','spark','spark'];
