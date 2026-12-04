// ============================================================
//  UPGRADES — 340 gun / body modifications with rarities
//  Format: [name, rarity, icon, description, mods]
//  mods: "stat*mult stat+add stat=value" (applied in pick order)
// ============================================================

export const RARITY = {
  c: { key: 'c', name: 'Common',    color: '#c9d4e3', w: 52,  idx: 0 },
  u: { key: 'u', name: 'Uncommon',  color: '#4ade80', w: 26,  idx: 1 },
  r: { key: 'r', name: 'Rare',      color: '#38bdf8', w: 13,  idx: 2 },
  e: { key: 'e', name: 'Epic',      color: '#c084fc', w: 6,   idx: 3 },
  l: { key: 'l', name: 'Legendary', color: '#fbbf24', w: 2.4, idx: 4 },
  m: { key: 'm', name: 'Mythic',    color: '#ff4d6d', w: 0.8, idx: 5 },
};
export const RARITY_ORDER = ['c', 'u', 'r', 'e', 'l', 'm'];

export const BASE = {
  dmg: 18, rate: 4.5, speed: 280, spread: 0.008, pellets: 1, size: 1, life: 0.9,
  mag: 14, reload: 1.4, kb: 5, bounce: 0, pierce: 0, homing: 0, explode: 0, split: 0,
  chain: 0, burn: 0, freeze: 0, lifesteal: 0, crit: 0.05, critMult: 2, headMult: 1.5,
  bgrav: 0, wave: 0, boomerang: 0, accel: 0, grow: 0, cluster: 0, hole: 0, recoil: 0,
  move: 1, jump: 1, jumps: 1, maxHp: 100, regen: 0, stam: 100, stamRegen: 30,
  sprintCost: 30, sprintMult: 1.9, grav: 1, dash: 0, throwN: 0, throwCd: 6, armor: 0,
  thorns: 0, scale: 1, nova: 0, deathBomb: 0, orbit: 0, luck: 0, killHeal: 0,
  sticky: 0, rainbow: 0, confetti: 0, ghost: 0, back: 0, fan: 0, glide: 0, slam: 0,
  expireBoom: 0, airDmg: 0, berserk: 0, sprintDmg: 0, stillDmg: 0, lastShot: 0,
  firstShot: 0, stamOnHit: 0, hpOnHit: 0, reloadNova: 0,
};

const RAW = [
  // ---------- raw damage ----------
  ['Sharpened Lead', 'c', 'bullet', '+15% damage', 'dmg*1.15'],
  ['Hollow Points', 'u', 'bullet', '+25% damage', 'dmg*1.25'],
  ['Depleted Uranium', 'r', 'bullet', '+40% damage. Slightly glowy. Probably fine.', 'dmg*1.4'],
  ['Neutron Core', 'e', 'bullet', '+65% damage', 'dmg*1.65'],
  ['Bullet of Truth', 'l', 'crown', 'Double damage. No lies.', 'dmg*2'],
  ['Spicy Bullets', 'c', 'fire', '+10% damage and a tiny burn', 'dmg*1.1 burn+3'],
  ['Angry Gun', 'u', 'fist', '+20% damage, +10% fire rate. It is upset.', 'dmg*1.2 rate*1.1'],
  ['Glass Cannon', 'r', 'skull', 'x2 damage, but -40% max HP', 'dmg*2 maxHp*0.6'],
  ['Paper Cannon', 'c', 'feather', '+30% fire rate, -10% damage', 'rate*1.3 dmg*0.9'],
  ['Overkill', 'e', 'skull', 'x2.5 damage, -60% fire rate', 'dmg*2.5 rate*0.4'],
  ['Heavy Metal', 'u', 'fist', '+35% damage, +50% knockback, -10% move speed', 'dmg*1.35 kb*1.5 move*0.9'],
  ['Cursed Coin', 'r', 'dice', '+80% damage, +20% speed, but -30% max HP', 'dmg*1.8 move*1.2 maxHp*0.7'],
  ['Screamer Rounds', 'c', 'bolt', '+20% bullet speed, +5% damage', 'speed*1.2 dmg*1.05'],

  // ---------- fire rate ----------
  ['Trigger Finger', 'c', 'clock', '+15% fire rate', 'rate*1.15'],
  ['Overclock', 'u', 'battery', '+30% fire rate', 'rate*1.3'],
  ['Caffeinated Trigger', 'r', 'battery', '+50% fire rate. The gun is jittery.', 'rate*1.5'],
  ['Hummingbird', 'e', 'wing', 'x2 fire rate, -20% damage', 'rate*2 dmg*0.8'],
  ['Minigun Mode', 'l', 'gun', 'x3 fire rate, +20 mag, -45% damage, more spread', 'rate*3 mag+20 dmg*0.55 spread+0.02'],
  ['Spray and Pray', 'u', 'dice', '+60% fire rate, +1 bullet, way more spread', 'rate*1.6 pellets+1 spread+0.05'],
  ['Pea Shooter', 'c', 'bullet', 'Tiny fast bullets: +40% fire rate, -15% damage', 'size*0.5 rate*1.4 dmg*0.85'],

  // ---------- accuracy / speed / size / range ----------
  ['Steady Hands', 'c', 'target', '-50% spread', 'spread*0.5'],
  ['Laser Sight', 'u', 'target', 'Zero spread, +10% damage', 'spread*0 dmg*1.1'],
  ['Precision Engineering', 'r', 'target', '-80% spread, +30% crit chance, +25% bullet speed', 'spread*0.2 crit+0.3 speed*1.25'],
  ['Fast Bullets', 'c', 'bullet', '+30% bullet speed', 'speed*1.3'],
  ['Railgun Rounds', 'r', 'sniper', 'x2.5 bullet speed, +30% damage, pierce 1', 'speed*2.5 dmg*1.3 pierce+1'],
  ['Sniper Kit', 'e', 'sniper', '+120% damage, x2 speed, +15% crit, -45% fire rate', 'dmg*2.2 speed*2 crit+0.15 rate*0.55'],
  ['Slow-Mo Bullets', 'c', 'clock', 'Bullets 40% slower, 25% bigger, +20% damage', 'speed*0.6 size*1.25 dmg*1.2'],
  ['Big Bullets', 'c', 'bullet', '+40% bullet size', 'size*1.4'],
  ['Beach Ball Ammo', 'u', 'bounce', 'Huge bullets that bounce twice', 'size*2 bounce+2 speed*0.8'],
  ['Planet Rounds', 'e', 'moon', 'Bullets are ENORMOUS. +30% damage.', 'size*3.5 dmg*1.3 speed*0.7'],
  ['Tiny Bullets', 'c', 'bullet', 'Smaller bullets, +25% fire rate', 'size*0.6 rate*1.25'],
  ['Long Barrel', 'c', 'sniper', '+40% range', 'life*1.4'],
  ['Short Fuse', 'c', 'clock', '-30% range, +20% damage', 'life*0.7 dmg*1.2'],
  ['Bullet Train', 'e', 'rocket', 'Huge, fast, piercing bullets', 'size*2 speed*1.6 pierce+3'],

  // ---------- magazine / reload ----------
  ['Ammo Belt', 'c', 'gun', '+10 magazine', 'mag+10'],
  ['Extended Mag', 'c', 'gun', '+6 magazine', 'mag+6'],
  ['Drum Mag', 'u', 'gun', '+15 magazine', 'mag+15'],
  ['Bottomless Pit', 'r', 'vortex', '+40 magazine', 'mag+40'],
  ['Bottomless Clip', 'l', 'battery', '+999 magazine. Reloading is for the weak.', 'mag+999'],
  ['Quick Reload', 'c', 'clock', '-30% reload time', 'reload*0.7'],
  ['Speed Loader', 'u', 'clock', '-55% reload time', 'reload*0.45'],
  ['Spring-Loaded Mag', 'u', 'spring', '+8 magazine, -25% reload time', 'mag+8 reload*0.75'],
  ['Reload Ring', 'u', 'vortex', 'Reloading fires a ring of 8 bullets', 'reloadNova+8'],
  ['Reload Storm', 'e', 'vortex', 'Reloading fires a ring of 24 bullets', 'reloadNova+24'],
  ['Grand Finale', 'u', 'star', 'Last bullet in the mag deals x3 damage', 'lastShot+2'],
  ['Opening Act', 'u', 'crown', 'First bullet in the mag deals x2.5 damage', 'firstShot+1.5'],

  // ---------- multishot ----------
  ['Double Tap', 'u', 'bullets', '+1 bullet per shot', 'pellets+1'],
  ['Triple Threat', 'r', 'bullets', '+2 bullets per shot', 'pellets+2'],
  ['Shotgun Conversion', 'r', 'shotgun', '+5 pellets, wide spread, -40% damage', 'pellets+5 spread+0.06 dmg*0.6'],
  ['Party Popper', 'e', 'confetti', '+8 pellets and confetti, -50% damage', 'pellets+8 spread+0.08 dmg*0.5 confetti+1'],
  ['Bullet Hose', 'l', 'shotgun', '+12 pellets, -55% damage', 'pellets+12 spread+0.1 dmg*0.45'],
  ['Fan Club', 'u', 'bullets', '+2 bullets in a horizontal fan', 'pellets+2 fan+1'],
  ['Peacock', 'e', 'wing', '+6 bullets in a gorgeous wide fan, -30% damage', 'pellets+6 fan+1 dmg*0.7'],
  ['Rear Guard', 'u', 'bullets', 'Also fires a bullet backwards', 'back+1'],
  ['Paranoid', 'r', 'eye', 'Fires backwards too, +1 bullet', 'back+1 pellets+1'],
  ['Lucky Shot', 'c', 'clover', '10% chance to fire 4 bonus bullets', 'luck+0.1'],
  ['Four-Leaf', 'u', 'clover', '20% chance to fire 4 bonus bullets', 'luck+0.2'],
  ['Jackpot', 'e', 'dice', '40% bonus-bullet chance, +10% crit', 'luck+0.4 crit+0.1'],
  ['Hailstorm', 'e', 'ice', '+4 freezing pellets, -30% damage', 'pellets+4 freeze+0.3 spread+0.04 dmg*0.7'],
  ['Bee Hive', 'e', 'bullets', '+5 tiny homing wobbly bees, -45% damage', 'pellets+5 size*0.5 homing+3 wave+1 dmg*0.55'],
  ['The Swarm', 'l', 'bullets', '+6 homing bullets per shot, -50% damage', 'pellets+6 homing+3 dmg*0.5 spread+0.05'],

  // ---------- explosive ----------
  ['Firecrackers', 'c', 'boom', 'Bullets explode (tiny pops)', 'explode+1.5'],
  ['Explosive Rounds', 'u', 'boom', 'Bullets explode on impact', 'explode+2.5'],
  ['HE Shells', 'r', 'bomb', 'Big explosions on impact', 'explode+4'],
  ['Nuke Lite', 'e', 'bomb', 'Massive explosions, -20% fire rate', 'explode+7 rate*0.8'],
  ['Blockbuster Mode', 'l', 'boom', 'EVERYTHING EXPLODES. Huge. With confetti.', 'explode+10 confetti+1'],
  ['Rocket Jumper', 'u', 'rocket', 'Recoil pushes you, tiny explosions launch you', 'recoil+6 explode+1'],
  ['Sticky Bombs', 'r', 'bomb', 'Bullets stick to walls, then explode', 'sticky+1 explode+2.5'],
  ['Sticky Situation', 'u', 'bomb', 'Sticky bullets with small explosions', 'sticky+1 explode+1.5'],
  ['Timebomb', 'u', 'clock', 'Bullets explode when they run out of range', 'expireBoom+1 explode+1.5'],
  ['Cluster Rounds', 'r', 'split', 'Bullets burst into 5 minis when they expire', 'cluster+5'],
  ['Popcorn', 'u', 'confetti', 'Bullets pop into 3 minis when they expire', 'cluster+3'],
  ['Fireworks Show', 'e', 'confetti', 'Bursts into 10 rainbow minis + explosions', 'cluster+10 explode+1.5 confetti+1 rainbow+1'],
  ['Splitter', 'u', 'split', 'Bullets split into 3 on hit', 'split+3'],
  ['Hydra Rounds', 'e', 'split', 'Bullets split into 7 on hit', 'split+7'],
  ['Mitosis', 'l', 'split', 'Bullets split into 12 on hit', 'split+12'],
  ['Grenade Gun', 'r', 'bomb', 'Bullets arc with gravity, bounce once, explode big', 'bgrav+25 explode+3.5 bounce+1'],
  ['Mortar', 'e', 'bomb', 'Heavy arcing shells with huge explosions', 'bgrav+40 explode+6 dmg*1.5 speed*0.7 rate*0.6'],
  ['Hot Potato', 'r', 'fire', 'Burn 10/s and explode when range ends', 'burn+10 expireBoom+1 explode+2'],
  ['Kamikaze', 'e', 'bomb', 'Triple death explosion, +25% damage', 'deathBomb+3 dmg*1.25'],
  ['Martyrdom', 'u', 'skull', 'Explode when you die', 'deathBomb+1'],
  ['Spite', 'r', 'bomb', 'Huge explosion when you die', 'deathBomb+2'],

  // ---------- bounce / pierce / ghost ----------
  ['Rubber Bullets', 'c', 'bounce', 'Bullets bounce once', 'bounce+1'],
  ['Bunny Bounce', 'c', 'spring', '+1 bounce, +10% jump height', 'bounce+1 jump*1.1'],
  ['Super Bouncy', 'u', 'bounce', 'Bullets bounce 3 times', 'bounce+3'],
  ['Pinball Wizard', 'r', 'bounce', 'Bounce 6 times, +20% bullet speed', 'bounce+6 speed*1.2'],
  ['Flubber', 'e', 'spring', 'Bounce 10 times and grow bigger', 'bounce+10 grow+0.6'],
  ['Doom Ricochet', 'l', 'bounce', '+8 bounces, explosive, +20% speed', 'bounce+8 explode+2 speed*1.2'],
  ['Dodgeball', 'u', 'bounce', 'Big bouncy bullets with x2 knockback', 'size*1.8 bounce+2 kb*2'],
  ['Drill Bits', 'c', 'saw', 'Pierce 1 enemy', 'pierce+1'],
  ['Armor Piercing', 'u', 'saw', 'Pierce 2 enemies, +10% damage', 'pierce+2 dmg*1.1'],
  ['Ghost Bullets', 'e', 'ghost', 'Bullets pass through walls', 'ghost+1'],
  ['Phantom Rounds', 'l', 'ghost', 'Through walls, pierce 3, +30% damage', 'ghost+1 pierce+3 dmg*1.3'],
  ['Cosmic Ray', 'm', 'star', 'Pierce 10, through walls, x3 speed, +50% damage', 'pierce+10 ghost+1 speed*3 dmg*1.5'],

  // ---------- homing / weird paths ----------
  ['Magnetic Ammo', 'u', 'magnet', 'Light homing, +10% damage', 'homing+1.2 dmg*1.1'],
  ['Heat Seekers', 'u', 'homing', 'Bullets home in on enemies', 'homing+2'],
  ['Smart Bullets', 'r', 'homing', 'Strong homing', 'homing+5'],
  ['Guided Missiles', 'e', 'rocket', 'Homing explosive rockets', 'homing+4 explode+2.5 speed*0.8'],
  ['Magic Missile', 'r', 'star', 'Homing, +30% damage, slower bullets', 'homing+4 dmg*1.3 speed*0.7'],
  ['Boomerang', 'r', 'homing', 'Bullets fly back to you, pierce 1', 'boomerang+1 pierce+1'],
  ['Return to Sender', 'e', 'homing', 'Boomerang, pierce 3, +25% damage', 'boomerang+1 pierce+3 dmg*1.25'],
  ['Zigzag', 'c', 'bolt', 'Bullets wiggle, +10% damage', 'wave+1 dmg*1.1'],
  ['Drunk Bullets', 'u', 'dice', 'Bullets wobble wildly, +25% damage', 'wave+3 dmg*1.25'],
  ['Snake Shot', 'r', 'vortex', 'Big S-curves, pierce 2', 'wave+2 pierce+2'],
  ['Accelerator', 'u', 'rocket', 'Bullets speed up as they fly', 'accel+1.5'],
  ['Light Speed', 'e', 'bolt', 'Bullets accelerate massively, +30% damage', 'accel+4 dmg*1.3'],
  ['Snowball', 'u', 'ice', 'Bullets grow as they fly', 'grow+1'],
  ['Avalanche', 'r', 'ice', 'Bullets grow a LOT and slow enemies', 'grow+2.5 freeze+0.2'],
  ['Feather Bullets', 'c', 'feather', 'Bullets float upward, +15% damage', 'bgrav+-6 dmg*1.15'],
  ['Anti-Grav Rounds', 'u', 'moon', 'Bullets rise slowly, +30% damage', 'bgrav+-9 dmg*1.3'],

  // ---------- elemental ----------
  ['Hot Sauce', 'c', 'fire', 'Burn enemies for 4/s', 'burn+4'],
  ['Flamethrower Ammo', 'u', 'fire', 'Burn enemies for 8/s', 'burn+8'],
  ['Dragon Breath', 'r', 'fire', 'Burn 14/s, +2 pellets', 'burn+14 pellets+2 spread+0.03'],
  ['Sun in a Shell', 'e', 'fire', 'Burn 25/s and explode', 'burn+25 explode+2'],
  ['Pocket Sun', 'l', 'fire', 'Burn 30/s with giant fiery bullets', 'burn+30 size*2.5'],
  ['Ice Cubes', 'c', 'ice', 'Hits slow enemies 20%', 'freeze+0.2'],
  ['Frostbite', 'u', 'ice', 'Hits slow enemies 35%', 'freeze+0.35'],
  ['Cold Blooded', 'u', 'ice', 'Slow 25%, +15% crit chance', 'freeze+0.25 crit+0.15'],
  ['Absolute Zero', 'e', 'ice', 'Hits slow 60%, +20% damage', 'freeze+0.6 dmg*1.2'],
  ['Snowman', 'e', 'ice', 'Huge growing freezing snowballs', 'size*2.5 freeze+0.5 grow+1 speed*0.8'],
  ['Static Shock', 'u', 'bolt', 'Hits chain lightning to 1 nearby enemy', 'chain+1'],
  ['Stun Gun', 'r', 'bolt', 'Chain to 1 enemy, slow 30%', 'chain+1 freeze+0.3'],
  ['Tesla Coil', 'r', 'bolt', 'Chain lightning to 2 enemies', 'chain+2'],
  ['Electric Boogaloo', 'r', 'bolt', 'Chain to 2 enemies, rainbow bullets', 'chain+2 rainbow+1'],
  ['Thunder God', 'l', 'bolt', 'Chain to 5 enemies, +30% damage', 'chain+5 dmg*1.3'],
  ['Tiny Tornado', 'r', 'vortex', 'Impacts make small black holes', 'hole+0.5'],
  ['Mini Singularity', 'e', 'vortex', 'Black holes on impact, +1 bounce', 'hole+0.8 bounce+1'],
  ['Event Horizon', 'l', 'vortex', 'Impacts create strong black holes', 'hole+1.3'],

  // ---------- crits ----------
  ['Lucky Socks', 'c', 'clover', '+8% crit chance', 'crit+0.08'],
  ['Weak Spot Finder', 'u', 'eye', '+15% crit chance', 'crit+0.15'],
  ['Assassin Training', 'r', 'target', '+25% crit chance, crits x2.5', 'crit+0.25 critMult+0.5'],
  ['Crit Machine', 'e', 'star', '+40% crit chance, crits x3', 'crit+0.4 critMult+1'],
  ['Headhunter', 'u', 'skull', 'Headshots deal x2.2 (instead of x1.5)', 'headMult+0.7'],
  ['Big Brain Aim', 'r', 'eye', 'Headshots deal x3', 'headMult+1.5'],

  // ---------- healing ----------
  ['Vampire Fangs', 'u', 'drop', 'Heal 10% of damage dealt', 'lifesteal+0.1'],
  ['Blood Bank', 'r', 'drop', 'Heal 20% of damage dealt', 'lifesteal+0.2'],
  ['Count Bitealot', 'e', 'drop', 'Heal 35% of damage, +20 max HP', 'lifesteal+0.35 maxHp+20'],
  ['Leech Field', 'r', 'drop', 'Every hit heals you 3 HP', 'hpOnHit+3'],
  ['Snack Break', 'c', 'heart', 'Regenerate 3 HP/s', 'regen+3'],
  ['All-You-Can-Eat', 'u', 'heart', 'Heal 15% of damage, +25 max HP', 'lifesteal+0.15 maxHp+25'],
  ['Band-Aid', 'c', 'heart', 'Regenerate 2 HP/s', 'regen+2'],
  ['Troll Blood', 'r', 'heart', 'Regenerate 6 HP/s', 'regen+6'],
  ['Phoenix Down Jacket', 'e', 'feather', 'Regenerate 10 HP/s, +40 max HP', 'regen+10 maxHp+40'],

  // ---------- survivability ----------
  ['Extra Snack', 'c', 'heart', '+20 max HP', 'maxHp+20'],
  ['Thick Skin', 'u', 'shield', '+40 max HP', 'maxHp+40'],
  ['Chonky', 'r', 'fist', '+80 max HP, 20% bigger, a bit slower', 'maxHp+80 scale*1.2 move*0.9'],
  ['Absolute Unit', 'e', 'crown', '+150 HP, 50% bigger, heavier knockback', 'maxHp+150 scale*1.5 move*0.85 kb*1.5'],
  ['Juggernaut', 'l', 'shield', '+200 HP, 40% armor, HUGE, slow', 'maxHp+200 armor+0.4 scale*1.6 move*0.8'],
  ['Kevlar Vest', 'c', 'shield', 'Take 10% less damage', 'armor+0.1'],
  ['Riot Shield', 'u', 'shield', 'Take 20% less damage', 'armor+0.2'],
  ['Fortress', 'e', 'shield', 'Take 35% less damage', 'armor+0.35'],
  ['Cactus Suit', 'u', 'saw', 'Reflect 25% of damage taken', 'thorns+0.25'],
  ['Porcupine', 'r', 'saw', 'Reflect 60% of damage taken', 'thorns+0.6'],
  ['Shrink Ray', 'u', 'feather', 'You are 25% smaller (harder to hit)', 'scale*0.75'],
  ['Ant Mode', 'e', 'feather', '50% smaller, +20% speed', 'scale*0.5 move*1.2'],
  ['Featherweight', 'u', 'feather', '+20% speed, -20% gravity, -20 max HP', 'move*1.2 grav*0.8 maxHp+-20'],

  // ---------- movement ----------
  ['Running Shoes', 'c', 'boot', '+12% move speed', 'move*1.12'],
  ['Rocket Boots', 'r', 'boot', '+30% move speed', 'move*1.3'],
  ['Supersonic Socks', 'e', 'boot', '+50% move speed', 'move*1.5'],
  ['Speed Demon', 'l', 'boot', '+60% speed, faster sprint, almost free stamina', 'move*1.6 sprintMult*1.4 sprintCost*0.2 stamRegen*2'],
  ['Marathon Lungs', 'c', 'battery', '+40 max stamina', 'stam+40'],
  ['Second Wind', 'c', 'battery', '+25 stamina, +20% stamina regen', 'stam+25 stamRegen*1.2'],
  ['Iron Lungs', 'r', 'battery', '+100 max stamina', 'stam+100'],
  ['Endless Lungs', 'u', 'battery', 'Stamina regenerates 60% faster', 'stamRegen*1.6'],
  ['Energy Drink', 'u', 'battery', 'Sprinting costs 40% less stamina', 'sprintCost*0.6'],
  ['Adrenaline', 'u', 'battery', 'Each hit restores 8 stamina', 'stamOnHit+8'],
  ['Nitro', 'r', 'rocket', 'Sprint is 30% faster', 'sprintMult*1.3'],
  ['Turbo Legs', 'e', 'rocket', 'Sprint x1.5 faster, +50 stamina', 'sprintMult*1.5 stam+50'],
  ['Springs', 'c', 'spring', '+15% jump height', 'jump*1.15'],
  ['Pogo Stick', 'u', 'spring', '+35% jump height', 'jump*1.35'],
  ['Bunny Hop', 'u', 'spring', '+20% jump, +10% speed', 'jump*1.2 move*1.1'],
  ['Extra Jump', 'u', 'wing', '+1 mid-air jump', 'jumps+1'],
  ['Triple Jump', 'r', 'wing', '+2 mid-air jumps', 'jumps+2'],
  ['Cloud Walker', 'e', 'wing', '+4 mid-air jumps', 'jumps+4'],
  ['Parkour Master', 'e', 'wing', '+1 air jump, +25% jump, unlocks Dash (E)', 'jumps+1 jump*1.25 dash+1'],
  ['Moon Shoes', 'u', 'moon', '-30% gravity', 'grav*0.7'],
  ['Astronaut', 'e', 'moon', '-50% gravity, +1 air jump', 'grav*0.5 jumps+1'],
  ['Anvil Boots', 'c', 'fist', '+30% gravity, +15% damage', 'grav*1.3 dmg*1.15'],
  ['Dash', 'u', 'rocket', 'Press E to dash', 'dash+1'],
  ['Blink Dash', 'r', 'ghost', 'Dash (E) with much faster recharge', 'dash+2'],
  ['Ninja', 'l', 'ghost', 'Dash x2, +30% speed, smaller, +20% crit', 'dash+2 move*1.3 scale*0.8 crit+0.2'],
  ['Glider', 'u', 'feather', 'Hold Space in the air to glide', 'glide+1'],
  ['Parachute Pants', 'c', 'feather', 'Hold Space to glide. Very fashionable.', 'glide+1'],
  ['Flying Circus', 'l', 'wing', '+5 air jumps, glide, -40% gravity', 'jumps+5 glide+1 grav*0.6'],
  ['Ground Pound', 'r', 'fist', 'Press C in mid-air to slam down and explode', 'slam+1'],
  ['Meteor Strike', 'e', 'boom', 'Huge slam explosion (C in mid-air)', 'slam+2'],
  ['Hammer of Thunder', 'l', 'bolt', 'Slam (C), chain lightning 3, explosive bullets', 'slam+2 chain+3 explode+2'],
  ['Recoil Surfing', 'r', 'rocket', 'Massive recoil. Shoot down to fly.', 'recoil+12'],

  // ---------- gun throw ----------
  ['Gun Grenade', 'u', 'bomb', 'Q: throw your gun — explodes into 10 bullets', 'throwN+10'],
  ['Yeet Cannon', 'r', 'gun', 'Q: throw your gun — explodes into 20 bullets', 'throwN+20'],
  ['Bullet Pinata', 'e', 'confetti', 'Q: thrown gun explodes into 40 bullets + confetti', 'throwN+40 confetti+1'],
  ['Quick Hands', 'u', 'clock', '-40% gun-throw cooldown, +3 throw bullets', 'throwCd*0.6 throwN+3'],
  ['Yeetageddon', 'm', 'gun', 'Thrown gun bursts into 80 bullets, -60% cooldown', 'throwN+80 throwCd*0.4'],

  // ---------- orbit / on-kill ----------
  ['Buddy Orb', 'u', 'orbit', 'A glowing orb circles you and hurts enemies', 'orbit+1'],
  ['Orb Squad', 'r', 'orbit', '+3 damaging orbs', 'orbit+3'],
  ['Planetary System', 'l', 'orbit', '+6 damaging orbs', 'orbit+6'],
  ['Nova', 'r', 'star', 'Kills release a ring of 12 bullets', 'nova+1'],
  ['Supernova', 'e', 'star', 'Kills release a ring of 36 bullets', 'nova+3'],

  // ---------- knockback ----------
  ['Knockback Rounds', 'c', 'fist', '+60% knockback', 'kb*1.6'],
  ['Leaf Blower', 'u', 'wing', 'x3 knockback. Push them off the roof!', 'kb*3'],
  ['Wrecking Ball', 'r', 'fist', 'x5 knockback, bigger bullets', 'kb*5 size*1.5'],
  ['Yeet Rounds', 'e', 'rocket', 'x9 knockback. Bye bye.', 'kb*9'],
  ['Lasso Bullets', 'r', 'magnet', 'Hits PULL enemies toward you', 'kb*-1.5'],

  // ---------- conditional ----------
  ['Air Ace', 'u', 'wing', '+40% damage while airborne', 'airDmg+0.4'],
  ['Sky Pirate', 'e', 'wing', '+100% damage while airborne, +1 air jump', 'airDmg+1 jumps+1'],
  ['Berserker', 'u', 'skull', '+50% damage below 40% HP', 'berserk+0.5'],
  ['Last Stand', 'r', 'skull', '+120% damage below 40% HP', 'berserk+1.2'],
  ['Drive-By', 'u', 'boot', '+35% damage while sprinting', 'sprintDmg+0.35'],
  ['Camper', 'c', 'eye', '+40% damage while standing still', 'stillDmg+0.4'],
  ['Turret Mode', 'r', 'target', '+100% damage while standing still', 'stillDmg+1'],

  // ---------- cosmetic-ish fun ----------
  ['Rainbow Rounds', 'c', 'confetti', 'Rainbow bullets, +5% damage. Fabulous.', 'rainbow+1 dmg*1.05'],
  ['Confetti Cannon', 'c', 'confetti', 'Hits explode into confetti, +10% fire rate', 'confetti+1 rate*1.1'],
  ['Disco Ball', 'r', 'confetti', 'Rainbow confetti bullets that split into 4', 'rainbow+1 confetti+1 split+4'],

  // ---------- mythic chaos ----------
  ['Black Hole Sun', 'm', 'vortex', 'Black holes + big explosions + burn', 'hole+1 explode+3 burn+10'],
  ['God Gun', 'm', 'crown', 'x2 damage, x2 fire rate, +3 bullets', 'dmg*2 rate*2 pellets+3 spread+0.03'],
  ['Chaos Engine', 'm', 'dice', 'Explode, split, bounce, home, burn, chain. Yes.', 'explode+2 split+3 bounce+2 homing+2 burn+6 chain+1'],
  ['Bullet Hell', 'm', 'bullets', '+15 bullets, x2 fire rate, -50% damage', 'pellets+15 spread+0.2 rate*2 dmg*0.5'],

  // ---------- extra filler-but-fun to pass 200 ----------
  ['Duct Tape Scope', 'c', 'target', '-25% spread, +5% crit', 'spread*0.75 crit+0.05'],
  ['Greased Barrel', 'c', 'gun', '+10% fire rate, +10% bullet speed', 'rate*1.1 speed*1.1'],
  ['Pocket Lint', 'c', 'feather', '+5% everything-ish (damage, speed, rate)', 'dmg*1.05 move*1.05 rate*1.05'],
  ['Protein Shake', 'c', 'fist', '+15 HP, +10% knockback', 'maxHp+15 kb*1.1'],
  ['Comfy Sneakers', 'c', 'boot', '+8% speed, +15 stamina', 'move*1.08 stam+15'],
  ['Hot Coffee', 'c', 'battery', '+20% stamina regen, +5% fire rate', 'stamRegen*1.2 rate*1.05'],
  ['Shiny Casing', 'c', 'bullet', '+8% damage, +10% bullet size', 'dmg*1.08 size*1.1'],
  ['Bubble Wrap', 'c', 'shield', '+10 HP, 5% damage reduction', 'maxHp+10 armor+0.05'],
  ['Mild Salsa', 'c', 'fire', 'Burn 2/s, +5% fire rate', 'burn+2 rate*1.05'],
  ['Cold Brew', 'c', 'ice', 'Slow 10%, +5% damage', 'freeze+0.1 dmg*1.05'],
  ['Trick Shot', 'u', 'bounce', '+1 bounce, +15% crit', 'bounce+1 crit+0.15'],
  ['Pinwheel', 'u', 'vortex', '+1 bullet, wiggly', 'pellets+1 wave+1'],
  ['Kinetic Battery', 'u', 'battery', '+20% fire rate, hits restore 4 stamina', 'rate*1.2 stamOnHit+4'],
  ['Thermite', 'r', 'fire', 'Burn 12/s, pierce 1', 'burn+12 pierce+1'],
  ['Glacier Gun', 'r', 'ice', 'Slow 40%, bullets 50% bigger', 'freeze+0.4 size*1.5'],
  ['Storm Chaser', 'r', 'bolt', 'Chain 1, +20% bullet speed, +10% speed', 'chain+1 speed*1.2 move*1.1'],
  ['Vampire Bats', 'e', 'drop', '+3 homing bullets that heal 15% of damage', 'pellets+3 homing+3 lifesteal+0.15 dmg*0.7'],
  ['Shockwave Boots', 'e', 'boom', 'Ground Pound (C) + 1 extra air jump', 'slam+1 jumps+1'],
  ['Atomic Pinata', 'l', 'confetti', 'Cluster 8, rainbow, explosive, confetti', 'cluster+8 rainbow+1 explode+2 confetti+1'],
  ['Dragon Lord', 'l', 'fire', 'Burn 20/s, +4 fan bullets, +1 air jump', 'burn+20 pellets+4 fan+1 jumps+1'],
  ['Time Warp', 'l', 'clock', 'x2.5 fire rate, -60% reload, +10 mag', 'rate*2.5 reload*0.4 mag+10'],
  ['Infinity Orb', 'm', 'orbit', '+8 orbs, regen 8/s', 'orbit+8 regen+8'],
  // ---------- pack 2: 100 more ----------
  ['Espresso Shot', 'c', 'battery', '+15% fire rate, +10% move speed', 'rate*1.15 move*1.1'],
  ['Pocket Sand', 'c', 'dice', 'Bullets slow enemies 15%', 'freeze+0.15'],
  ['Rubber Duck Ammo', 'c', 'bounce', 'Bullets bounce once, +10% knockback', 'bounce+1 kb*1.1'],
  ['Spicy Sauce', 'c', 'fire', 'Burn 4/s', 'burn+4'],
  ['Barrel Extension', 'c', 'sniper', '+20% bullet speed, -30% spread', 'speed*1.2 spread*0.7'],
  ['Snack Pouch Mag', 'c', 'gun', '+6 magazine', 'mag+6'],
  ['Butter Fingers (Good Kind)', 'c', 'clock', '-20% reload time', 'reload*0.8'],
  ['Comfy Shoes', 'c', 'boot', '+12% move speed', 'move*1.12'],
  ['Trampoline Socks', 'c', 'spring', '+20% jump height', 'jump*1.2'],
  ['Vitamin Gummies', 'c', 'heart', 'Regenerate 1.5 HP/s, +10 max HP', 'regen+1.5 maxHp+10'],
  ['Lucky Penny', 'c', 'clover', '6% chance to fire 4 bonus bullets, +4% crit', 'luck+0.06 crit+0.04'],
  ['Sharp Eyes', 'c', 'eye', '+40% headshot damage', 'headMult+0.6'],
  ['Cardio Day', 'c', 'battery', '+30 stamina, +20% stamina regen', 'stam+30 stamRegen*1.2'],
  ['Shoulder Pads', 'c', 'shield', '6% damage reduction', 'armor+0.06'],
  ['Baby Orb', 'c', 'orbit', 'A tiny orb, -5% move speed', 'orbit+1 move*0.95'],
  ['Fizzy Rounds', 'c', 'confetti', 'Bullets pop into 2 minis, confetti', 'cluster+2 confetti+1'],
  ['Wobble Gun', 'c', 'bolt', 'Wiggly bullets, +15% fire rate', 'wave+1 rate*1.15'],
  ['Heavy Slugs', 'c', 'bullet', '+25% damage, +20% knockback, -10% fire rate', 'dmg*1.25 kb*1.2 rate*0.9'],
  ['Feather Boots', 'c', 'feather', '-12% gravity', 'grav*0.88'],
  ['Pep Talk', 'c', 'star', '+20% damage below 40% HP, +10 max HP', 'berserk+0.2 maxHp+10'],
  ['Spare Battery', 'c', 'battery', 'Hits restore 3 stamina, +10% fire rate', 'stamOnHit+3 rate*1.1'],
  ['Twin Pop', 'c', 'bullets', '+1 bullet, -25% damage', 'pellets+1 dmg*0.75'],
  ['Hot Wings', 'u', 'wing', 'Burn 6/s, +1 air jump', 'burn+6 jumps+1'],
  ['Freezer Burn', 'u', 'ice', 'Slow 25%, burn 3/s. Confusing.', 'freeze+0.25 burn+3'],
  ['Pinball Machine', 'u', 'bounce', 'Bounce 4 times, +10% damage', 'bounce+4 dmg*1.1'],
  ['Mosquito Swarm', 'u', 'bullets', '+4 tiny homing bullets, -50% damage', 'pellets+4 size*0.5 homing+2 dmg*0.5'],
  ['Laser Pointer', 'u', 'target', 'Perfect accuracy, +40% bullet speed', 'spread*0 speed*1.4'],
  ['Bulk Order', 'u', 'gun', '+15 magazine, -10% reload', 'mag+15 reload*0.9'],
  ['Pogo Pro', 'u', 'spring', '+40% jump, +1 air jump, -10% move speed', 'jump*1.4 jumps+1 move*0.9'],
  ['Hamster Wheel', 'u', 'battery', '+50% stamina regen, sprinting costs 30% less', 'stamRegen*1.5 sprintCost*0.7'],
  ['Squeaky Hammer', 'u', 'fist', '+60% knockback', 'kb*1.6'],
  ['Disco Inferno', 'u', 'confetti', 'Rainbow bullets, chain 1, confetti', 'rainbow+1 chain+1 confetti+1'],
  ['Ninja Stars', 'u', 'saw', '+2 fan bullets, pierce 1, +15% bullet speed', 'pellets+2 fan+1 pierce+1 speed*1.15'],
  ['Hot Air Balloon', 'u', 'feather', 'Glide, -20% gravity', 'glide+1 grav*0.8'],
  ['Blood Orange', 'u', 'drop', 'Heal 8% of damage, regen 2 HP/s', 'lifesteal+0.08 regen+2'],
  ['Sneaky Snake', 'u', 'homing', 'Mild homing, wiggly bullets', 'homing+1 wave+1'],
  ['Pressure Cooker', 'u', 'bomb', 'Bullets explode when range ends, +15% damage', 'expireBoom+1 explode+1.2 dmg*1.15'],
  ['Coffee Grinder', 'u', 'saw', 'x1.4 fire rate, +30% spread', 'rate*1.4 spread*1.3'],
  ['Rubber Band Gun', 'u', 'bounce', 'Boomerang bullets, +1 bounce', 'boomerang+1 bounce+1'],
  ['Parkour Gloves', 'u', 'fist', 'Dash (E), +10% move speed', 'dash+1 move*1.1'],
  ['Bubble Shield', 'u', 'shield', '12% damage reduction, +15 max HP', 'armor+0.12 maxHp+15'],
  ['Lunar Sneakers', 'u', 'moon', '-30% gravity, +15% jump', 'grav*0.7 jump*1.15'],
  ['Sticky Fingers', 'u', 'bomb', 'Sticky mini-bombs, +4 magazine', 'sticky+1 explode+1 mag+4'],
  ['Revenge Plot', 'u', 'skull', 'Reflect 20% damage, +35% damage below 40% HP', 'thorns+0.2 berserk+0.35'],
  ['Rooftop Runner', 'u', 'boot', '+30% damage while sprinting, +8% speed', 'sprintDmg+0.3 move*1.08'],
  ['Patient Sniper', 'u', 'sniper', '+50% damage while still, +25% bullet speed', 'stillDmg+0.5 speed*1.25'],
  ['Fortune Cookie', 'u', 'clover', '15% chance to fire 4 bonus bullets, +5% crit', 'luck+0.15 crit+0.05'],
  ['Kite Runner', 'u', 'wing', '+30% damage in the air, glide', 'airDmg+0.3 glide+1'],
  ['Mini Gun Mode', 'u', 'gun', 'x1.8 fire rate, -35% damage, +10 mag', 'rate*1.8 dmg*0.65 mag+10'],
  ['Encore', 'u', 'star', 'Last bullet x2.5, first bullet x2', 'lastShot+1.5 firstShot+1'],
  ['Ice Cube Tray', 'u', 'ice', '+3 icy bullets in a fan, slow 15%', 'pellets+3 fan+1 freeze+0.15 dmg*0.7'],
  ['Lightning Rod', 'u', 'bolt', 'Chain 2, -15% damage', 'chain+2 dmg*0.85'],
  ['Self Care', 'u', 'heart', 'Regen 4 HP/s, hits heal 1 HP', 'regen+4 hpOnHit+1'],
  ['Bowling Ball', 'r', 'bomb', 'Huge slow heavy bullets, big knockback, pierce 2', 'size*2.5 speed*0.6 kb*2.2 pierce+2 dmg*1.3'],
  ['Spaghetti Code', 'r', 'split', 'Bullets wiggle, split into 3, bounce once', 'wave+1 split+3 bounce+1'],
  ['Pinata Party', 'r', 'confetti', 'Bullets burst into 6 rainbow minis', 'cluster+6 rainbow+1 confetti+1'],
  ['Bat Out of Hell', 'r', 'fire', 'Burn 10/s, +25% move speed', 'burn+10 move*1.25'],
  ['Snow Globe', 'r', 'ice', 'Slow 45%, bullets grow', 'freeze+0.45 grow+0.6'],
  ['Heat Seeker', 'r', 'homing', 'Strong homing, +20% damage', 'homing+3 dmg*1.2'],
  ['Zap Coil', 'r', 'bolt', 'Chain 3, slow 20%', 'chain+3 freeze+0.2'],
  ['Railgun', 'r', 'sniper', 'x2 bullet speed, pierce 4, +40% damage, -40% fire rate', 'speed*2 pierce+4 dmg*1.4 rate*0.6'],
  ['Kangaroo Legs', 'r', 'spring', '+2 air jumps, +30% jump', 'jumps+2 jump*1.3'],
  ['Jet Sneakers', 'r', 'rocket', 'Dash (E), ground pound (C), +1 air jump', 'dash+1 slam+1 jumps+1'],
  ['Trash Can Lid', 'r', 'shield', '25% damage reduction, reflect 20%', 'armor+0.25 thorns+0.2'],
  ['Hydra Blood', 'r', 'drop', 'Heal 15% of damage, hits heal 2 HP', 'lifesteal+0.15 hpOnHit+2'],
  ['Pocket Galaxy', 'r', 'orbit', '+4 orbs', 'orbit+4'],
  ['Shotgun Wedding', 'r', 'shotgun', '+6 pellets, +80% spread, -40% damage, +40% knockback', 'pellets+6 spread+0.06 dmg*0.6 kb*1.4'],
  ['Bouncy Castle', 'r', 'bounce', 'Bounce 6 times, bullets grow', 'bounce+6 grow+0.4'],
  ['Cluster Truck', 'r', 'split', 'Cluster 4 + split 3', 'cluster+4 split+3'],
  ['Wall Hacks', 'r', 'ghost', 'Bullets pass through walls, -20% damage', 'ghost+1 dmg*0.8'],
  ['Gravity Well', 'r', 'vortex', 'Small black holes on impact, +20% knockback', 'hole+0.5 kb*1.2'],
  ['Phoenix Feather', 'r', 'feather', 'Explode on death, regen 5 HP/s', 'deathBomb+1 regen+5'],
  ['Reload Fireworks', 'r', 'confetti', 'Reloading fires 14 rainbow bullets', 'reloadNova+14 rainbow+1 confetti+1'],
  ['Cannonball Dive', 'r', 'boom', 'Big ground pound (C), +50% damage in the air', 'slam+2 airDmg+0.5'],
  ['Assassin Creed', 'r', 'skull', 'x3.5 headshots, +10% crit', 'headMult+2 crit+0.1'],
  ['Iron Lunchbox', 'r', 'fist', '+60 max HP, 20% armor, -10% speed', 'maxHp+60 armor+0.2 move*0.9'],
  ['Grenade Juggler', 'r', 'bomb', 'Q: throw your gun (16 bullets), -30% cooldown', 'throwN+16 throwCd*0.7'],
  ['Swiss Cheese', 'e', 'saw', 'Pierce 5, bullets pass walls, +20% damage', 'pierce+5 ghost+1 dmg*1.2'],
  ['Thunderdome', 'e', 'bolt', 'Chain 4, kills release 12 bullets', 'chain+4 nova+1'],
  ['Meteor Shower', 'e', 'boom', 'Arcing explosive shells that burst into 5', 'bgrav+30 explode+3 cluster+5 rate*0.8'],
  ['Saturn Rings', 'e', 'orbit', '+6 orbs, 15% armor', 'orbit+6 armor+0.15'],
  ['Shadow Clone', 'e', 'ghost', 'Fire backwards + 2 fan bullets, +1 dash', 'back+1 pellets+2 fan+1 dash+1'],
  ['Volcano', 'e', 'fire', 'Burn 18/s, explosive bullets, kills release fire rings', 'burn+18 explode+2 nova+1'],
  ['Blizzard', 'e', 'ice', '+5 freezing bullets, slow 50%', 'pellets+5 freeze+0.5 spread+0.04 dmg*0.7'],
  ['Demolition Derby', 'e', 'fist', 'Huge size, +120 HP, massive knockback', 'scale*1.4 maxHp+120 kb*2 move*0.9'],
  ['Angel Wings', 'e', 'wing', 'Glide, +3 air jumps, -30% gravity', 'glide+1 jumps+3 grav*0.7'],
  ['Cell Division', 'e', 'split', 'Split into 6 on hit, cluster 6', 'split+6 cluster+6'],
  ['Turbo Mode', 'e', 'battery', 'x2 fire rate, +50% move speed, -20% damage', 'rate*2 move*1.5 dmg*0.8'],
  ['Vampire Lord', 'e', 'drop', 'Heal 30% of damage, +40 max HP, regen 3 HP/s', 'lifesteal+0.3 maxHp+40 regen+3'],
  ['Bullet Storm Deluxe', 'e', 'bullets', 'Reload fires 30 bullets, +8 fan bullets, -50% damage', 'reloadNova+30 pellets+8 fan+1 dmg*0.5'],
  ['Comet Tail', 'e', 'rocket', 'Bullets accelerate and explode when range ends', 'accel+3 expireBoom+1 explode+2.5'],
  ['Spaghettification', 'l', 'vortex', 'Big black holes, homing, +40% damage', 'hole+1.2 homing+2 dmg*1.4'],
  ['Thor Hammer', 'l', 'bolt', 'Chain 6, huge ground pound, +60% damage', 'chain+6 slam+3 dmg*1.6'],
  ['Infinite Ammo Glitch', 'l', 'gun', '+80 magazine, -70% reload, x1.5 fire rate', 'mag+80 reload*0.3 rate*1.5'],
  ['Superhero Cape', 'l', 'wing', 'Glide, +4 air jumps, dash, +80% damage in the air', 'glide+1 jumps+4 dash+1 airDmg+0.8'],
  ['Wyvern Roar', 'l', 'fire', '+10 fire bullets in a fan, burn 25/s', 'pellets+10 fan+1 burn+25 dmg*0.6'],
  ['Walking Castle', 'l', 'shield', '+200 HP, 40% armor, reflect 50%', 'maxHp+200 armor+0.4 thorns+0.5 move*0.85'],
  ['Galaxy Brain', 'l', 'star', 'Homing, pierce 3, bounce 3, +30% damage', 'homing+2 pierce+3 bounce+3 dmg*1.3'],
  ['Big Bang', 'm', 'boom', 'Every bullet explodes HUGE and bursts into 12', 'explode+8 cluster+12 confetti+1 rate*0.7'],
  ['Rooftop God', 'm', 'crown', 'x2 damage, x2 fire rate, +100 HP, +2 air jumps', 'dmg*2 rate*2 maxHp+100 jumps+2'],
  ['Final Boss', 'm', 'skull', '+16 orbs, regen 15/s, kills release 48 bullets', 'orbit+16 regen+15 nova+4'],
];

function parseMods(str) {
  return str.trim().split(/\s+/).map((tok) => {
    const m = tok.match(/^(\w+)([*+=])(-?[\d.]+)$/);
    if (!m) throw new Error('bad mod ' + tok);
    return [m[1], m[2], parseFloat(m[3])];
  });
}

export const UPGRADES = RAW.map((r, i) => ({
  id: i, name: r[0], rarity: r[1], icon: r[2], desc: r[3], mods: parseMods(r[4]),
}));

export function computeStats(ids) {
  const s = { ...BASE };
  for (const id of ids) {
    const u = UPGRADES[id];
    if (!u) continue;
    for (const [k, op, v] of u.mods) {
      if (!(k in s)) s[k] = 0;
      if (op === '*') s[k] *= v;
      else if (op === '+') s[k] += v;
      else s[k] = v;
    }
  }
  s.rate = Math.min(s.rate, 30);
  s.spread = Math.min(Math.max(s.spread, 0), 0.4);
  s.pellets = Math.min(Math.round(s.pellets), 40);
  s.armor = Math.min(s.armor, 0.7);
  s.scale = Math.min(Math.max(s.scale, 0.5), 2.2);
  s.grav = Math.max(s.grav, 0.3);
  s.size = Math.min(s.size, 7);
  s.speed = Math.min(Math.max(s.speed, 40), 1400);
  s.mag = Math.max(1, Math.round(s.mag));
  s.reload = Math.max(0.2, s.reload);
  s.life = Math.min(Math.max(s.life, 0.3), 6);
  s.maxHp = Math.max(20, Math.round(s.maxHp));
  s.orbit = Math.min(Math.round(s.orbit), 16);
  s.jumps = Math.min(Math.round(s.jumps), 12);
  s.crit = Math.min(s.crit, 1);
  s.luck = Math.min(s.luck, 1);
  s.throwCd = Math.max(1, s.throwCd);
  s.bounce = Math.min(Math.round(s.bounce), 30);
  s.pierce = Math.round(s.pierce);
  return s;
}

const BY_RARITY = {};
for (const u of UPGRADES) (BY_RARITY[u.rarity] ||= []).push(u);

// boost > 1 shifts weights toward rarer upgrades (kill streaks)
export function rollChoices(n = 3, boost = 1) {
  const picks = [];
  let guard = 0;
  while (picks.length < n && guard++ < 100) {
    let total = 0;
    const ws = RARITY_ORDER.map((k, i) => { const w = RARITY[k].w * Math.pow(boost, i); total += w; return w; });
    let x = Math.random() * total, ri = 0;
    while (x > ws[ri]) { x -= ws[ri]; ri++; }
    const pool = BY_RARITY[RARITY_ORDER[Math.min(ri, 5)]];
    const u = pool[(Math.random() * pool.length) | 0];
    if (!picks.includes(u.id)) picks.push(u.id);
  }
  return picks;
}

export function highestRarity(ids) {
  let best = -1;
  for (const id of ids) best = Math.max(best, RARITY[UPGRADES[id].rarity].idx);
  return best;
}
