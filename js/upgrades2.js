// ============================================================
//  UPGRADES, pack 10 — 1000 more: shotguns, snipers, knives and new mechanics
//  One per line:  Name|rarity|icon|mods|flavour (optional)
//  The description on the card is written from the mods by describe(), so it always says what the upgrade really does.
// ============================================================
const LIST = `
Sawed-Off|r|shotgun|shotgun+30|Huge damage up close, 2 shells, quick reload.
Over-Under|r|shotgun|shotgun+40|Two quick blasts, the kick throws you backwards.
Street Sweeper|r|shotgun|shotgun+50|Fully automatic with a drum of 14 shells.
Slug Cannon|r|shotgun|shotgun+45|One huge slug, accurate at long range.
Frostbiter|e|shotgun|shotgun+55|Freezing pellets slow enemies.
Dragon's Roar|e|shotgun|shotgun+60|A cone of fire that keeps burning.
Pinball Blaster|e|shotgun|shotgun+65|Pellets bounce 3 times.
Stormbreaker|e|shotgun|shotgun+70|Every blast chains lightning to 3 more enemies.
Flak Cannon|l|shotgun|shotgun+80|Shells explode on impact and at the end of their range.
Void Mauler|l|shotgun|shotgun+90|Homing pellets that drag enemies toward you.
Judgement Day|m|shotgun|shotgun+140|Four barrels, 20 pellets, nobody left standing.
Longwatch|r|sniper|sniper+35|Bolt action, brutal headshots.
Rapid Marksman|r|sniper|sniper+45|Semi-automatic, 14 rounds.
Silent Crossbow|r|sniper|sniper+40|Silent: bots do not hear it.
Cryo Lance|r|sniper|sniper+30|Hits freeze enemies almost solid.
Phoenix Rifle|e|sniper|sniper+55|Hits set enemies ablaze.
Trickshot Rifle|e|sniper|sniper+50|Bounces 5 times, +40% damage per bounce.
Tesla Longbow|e|sniper|sniper+60|Lightning jumps to 5 more enemies.
Fifty Caliber|e|sniper|sniper+65|Enormous damage and knockback, goes through 2 enemies.
Seeker Rifle|e|sniper|sniper+70|Bullets chase their target.
Wraith Rifle|l|sniper|sniper+80|Shoots straight through walls.
Siegebreaker|l|sniper|sniper+85|Every hit is a big explosion.
Railspike|l|sniper|sniper+95|Almost instant, goes through everyone in line.
Starpiercer|m|sniper|sniper+150|Shots burst into 6 shards on hit.
Birdshot|c|shotgun|shotgun+12|For birds. Big ones.
Red Shells|c|shotgun|shotgun+8 sgMag+1
Shell Loop|c|shotgun|shotgun+5 sgMag+2
Greased Pump|c|shotgun|shotgun+8 sgRate*1.1
Quick Thumb|c|shotgun|shotgun+8 sgReload*0.85
Wide Mouth|c|shotgun|shotgun+14 sgSpread*1.2
Modified Choke|c|shotgun|shotgun+8 sgSpread*0.85
Longer Barrels|c|shotgun|shotgun+8 sgRange*1.2
Door Knocker|c|shotgun|shotgun+8 sgKb*1.25|Knock knock.
Walnut Stock|c|shotgun|shotgun+10 kbRes+0.1
Rock Salt|c|shotgun|shotgun+6 freeze+0.12
Hot Shells|c|shotgun|shotgun+6 burn+3
Porch Defender|c|shotgun|shotgun+8 sgArmor+0.06|Get off my roof.
Farmhand|c|shotgun|shotgun+8 sgSpd*1.06
Extra Pellet|c|shotgun|shotgun+4 sgPellets+1
Duck Season|c|shotgun|shotgun+8 airDmg+0.15
Shell Bandolier|c|shotgun|shotgun+5 mag+3 sgMag+1
Snap Barrel|c|shotgun|shotgun+6 sgReload*0.9 sgRate*1.05
Close Talker|c|shotgun|shotgun+6 nearDmg+0.1|Personal space is overrated.
Tin Can Practice|c|shotgun|shotgun+7 crit+0.05
Barn Door|c|shotgun|shotgun+16 sgRange*0.9|You cannot miss it.
Steel Shot|c|shotgun|shotgun+9 pierce+1
Rubber Shot|c|shotgun|shotgun+7 bounce+1
Shoulder Rest|c|shotgun|shotgun+11 sgRate*1.04
Magnetic Pellets|c|shotgun|shotgun+6 homing+0.8
Mosquito Shot|c|shotgun|shotgun+7 sgLeech+0.03
Quick Grab|c|shotgun|shotgun+7 knifeSwap*0.85
Buck Fever|u|shotgun|shotgun+18 sgRate*1.12
Double Aught|u|shotgun|shotgun+24
Triple Aught|u|shotgun|shotgun+16 sgPellets+2
Hallway Sweeper|u|shotgun|shotgun+15 sgSpread*1.15 sgPellets+3
Shell Juggler|u|shotgun|shotgun+15 sgReload*0.75
Tube Extension|u|shotgun|shotgun+15 sgMag+3
Full Choke|u|shotgun|shotgun+16 sgSpread*0.7
Flight Control Wads|u|shotgun|shotgun+14 sgSpread*0.8 sgRange*1.25
Kick Like a Mule|u|shotgun|shotgun+18 sgKb*1.5
Breaching Shells|u|shotgun|shotgun+16 opener+0.2
Hot Pursuit|u|shotgun|shotgun+14 sgSpd*1.12
Bouncer Jacket|u|shotgun|shotgun+15 sgArmor+0.1
Blood Shells|u|shotgun|shotgun+14 sgLeech+0.06
Point Blank|u|shotgun|shotgun+14 nearDmg+0.2
Slam Fire|u|shotgun|shotgun+12 sgRate*1.2
Incendiary Shells|u|shotgun|shotgun+14 burn+6
Chilled Buckshot|u|shotgun|shotgun+14 freeze+0.2
Trick Pellets|u|shotgun|shotgun+13 bounce+2
Quarter Shells|u|shotgun|shotgun+12 sgMag+2 sgReload*0.9|Loaded with loose change.
Wallop|u|shotgun|shotgun+28 sgRate*0.92
Shell Game|u|shotgun|shotgun+14 refund+0.05
Angry Goose|u|shotgun|shotgun+15 sgSpd*1.06 sgKb*1.2|HONK.
Garage Gunsmith|u|shotgun|shotgun+15 dmg*1.06
Boom Box|u|shotgun|shotgun+12 explode+1
Tag Team|u|shotgun|shotgun+14 swapDmg+0.2
Clay Pigeon|u|shotgun|shotgun+15 airDmg+0.25 sgRange*1.1
Splatter Pattern|u|shotgun|shotgun+13 split+1
Last Shell|u|shotgun|shotgun+15 lastShot+0.5
First Shell|u|shotgun|shotgun+15 firstShot+0.5
Crowd Control|u|shotgun|shotgun+13 sgPellets+2 sgKb*1.15
Homemade Shells|u|shotgun|shotgun+20 sgSpread*1.1 luck+0.04
Room Service|u|shotgun|shotgun+14 dash+1
Wrecking Shells|u|shotgun|shotgun+17 sgKb*1.3 kbRes+0.1
Riot Shells|r|shotgun|shotgun+28 sgKb*1.6 sgArmor+0.1
Speed Pump|r|shotgun|shotgun+24 sgRate*1.3
Magnum Shells|r|shotgun|shotgun+42 sgKb*1.2
Sixteen Pellets|r|shotgun|shotgun+20 sgPellets+5
Tight Pattern|r|shotgun|shotgun+26 sgSpread*0.55 sgRange*1.2
Tactical Tube|r|shotgun|shotgun+24 sgMag+5
Shell Catcher|r|shotgun|shotgun+24 refund+0.08 sgMag+2
Vampire Shells|r|shotgun|shotgun+24 sgLeech+0.1
Volcanic Buckshot|r|shotgun|shotgun+24 burn+10
Cryo Buckshot|r|shotgun|shotgun+24 freeze+0.35
Shock Shells|r|shotgun|shotgun+22 chain+1
Grenade Shells|r|shotgun|shotgun+22 explode+1.8
Rubber Riot|r|shotgun|shotgun+24 bounce+3 sgRange*1.4
Breach and Clear|r|shotgun|shotgun+25 opener+0.35 dash+1
Trench Runner|r|shotgun|shotgun+24 sgSpd*1.2
Nose to Nose|r|shotgun|shotgun+25 nearDmg+0.35
Bulletproof Barkeep|r|shotgun|shotgun+24 sgArmor+0.2|Last call.
Double Pump|r|shotgun|shotgun+22 echo+0.1
Combo Breacher|r|shotgun|shotgun+24 combo+0.03
Quick Change|r|shotgun|shotgun+22 swapDmg+0.35 knifeSwap*0.7
Kneecapper|r|shotgun|shotgun+26 vsSlow+0.3 freeze+0.1
Pepper Grinder|r|shotgun|shotgun+20 sgRate*1.45 dmg*0.93
Homing Pellets|r|shotgun|shotgun+22 homing+2
Finish Line|r|shotgun|shotgun+24 execute+0.08
Iron Curtain|r|shotgun|shotgun+22 shield+25 sgArmor+0.08
Critical Buck|r|shotgun|shotgun+24 crit+0.15
Overloaded Shells|r|shotgun|shotgun+55 sgMag+-1 sgReload*1.1|Do not try this at home.
Lead Wall|r|shotgun|shotgun+20 sgPellets+4 sgSpread*1.2
Shell Shocker|r|shotgun|shotgun+24 reloadNova+10
Meat Tenderizer|e|shotgun|shotgun+60 sgKb*1.4
Hurricane Shells|e|shotgun|shotgun+40 sgPellets+8 sgSpread*1.2
Machine Shotgun|e|shotgun|shotgun+36 sgRate*1.7 sgMag+4
Bottomless Tube|e|shotgun|shotgun+38 sgMag+12
Lava Shells|e|shotgun|shotgun+40 burn+18
Avalanche Shells|e|shotgun|shotgun+40 freeze+0.5 vsSlow+0.2
Thunder Shells|e|shotgun|shotgun+38 chain+2 crit+0.1
Mortar Shells|e|shotgun|shotgun+38 explode+3
Phantom Shells|e|shotgun|shotgun+40 ghost+1
Bloodbath|e|shotgun|shotgun+42 sgLeech+0.18
Walking Bunker|e|shotgun|shotgun+42 sgArmor+0.3 kbRes+0.3
Face to Face|e|shotgun|shotgun+44 nearDmg+0.5 sgSpd*1.15
Instant Reload Glove|e|shotgun|shotgun+38 sgReload*0.4
Sniper Shotgun|e|shotgun|shotgun+42 sgSpread*0.3 sgRange*2|Best of both worlds.
Echoing Boom|e|shotgun|shotgun+38 echo+0.2
Rampage Shells|e|shotgun|shotgun+38 killRage+0.4 killReload+1
Two for One|e|shotgun|shotgun+38 refund+0.15 sgMag+3
Pellet Storm|e|shotgun|shotgun+36 sgPellets+6 bounce+2
Sledgehammer Shells|e|shotgun|shotgun+70 sgKb*2 sgRate*0.85
Splitshot|e|shotgun|shotgun+36 split+3 sgRange*1.2
Demolisher|l|shotgun|shotgun+85 explode+4 sgKb*1.5
Buckshot Blizzard|l|shotgun|shotgun+70 freeze+0.6 sgPellets+8
Hell's Doorbell|l|shotgun|shotgun+75 burn+25 opener+0.4|Ding dong.
Full Auto Buckshot|l|shotgun|shotgun+65 sgRate*2.2 sgMag+10
Zero Distance|l|shotgun|shotgun+75 nearDmg+0.9
Immortal Bouncer|l|shotgun|shotgun+70 sgArmor+0.35 sgLeech+0.15
Thunderclap Shells|l|shotgun|shotgun+70 chain+4 thunder+40
Shell Factory|l|shotgun|shotgun+70 refund+0.3 sgMag+15
Titan Slugs|l|shotgun|shotgun+130 sgRate*0.8 size*1.5
Wall of Lead|l|shotgun|shotgun+60 sgPellets+14 sgSpread*1.3
End of Discussion|m|shotgun|shotgun+220 sgKb*2.5
Shotgun Singularity|m|shotgun|shotgun+130 hole+1 sgPellets+6
Ragnarok Shells|m|shotgun|shotgun+140 explode+5 burn+25 chain+3
Lord of the Pump|m|shotgun|shotgun+150 sgRate*2 sgReload*0.4 sgLeech+0.15
Hunting Season|c|sniper|sniper+12
Wind Reader|c|sniper|sniper+8 snSpeed*1.2
Hip Shooter|c|sniper|sniper+8 snSteady*0.7
Steady Breath|c|sniper|sniper+8 snCharge+0.1
Bolt Oil|c|sniper|sniper+8 snRate*1.1
Stripper Clip|c|sniper|sniper+8 snReload*0.85
Two More Rounds|c|sniper|sniper+7 snMag+2
Clean Lens|c|sniper|sniper+7 crit+0.05
Forehead Magnet|c|sniper|sniper+8 snHead*1.1
Sling Strap|c|sniper|sniper+8 snSpd*1.08
Deer Stand|c|sniper|sniper+8 stillDmg+0.15
Boat Tail Rounds|c|sniper|sniper+10 snSpeed*1.1
Field Dressing|c|sniper|sniper+7 regen+1
Whisper Quiet|c|sniper|sniper+7 cloak+0.2
Fence Post|c|sniper|sniper+9 kb*1.2
Cold Fingers|c|sniper|sniper+6 freeze+0.12
Tracer Load|c|sniper|sniper+6 burn+3
Long Arms|c|sniper|sniper+7 farDmg+0.1
Skewer|c|sniper|sniper+7 snPierce+1
Bird Watcher|c|sniper|sniper+8 airDmg+0.15
Camp Stool|c|sniper|sniper+7 stillDmg+0.1 regen+0.5
Match Grade|c|sniper|sniper+14 snRate*0.95
Side Holster|c|sniper|sniper+7 swapDmg+0.1
Rubber Butt Pad|c|sniper|sniper+9 kbRes+0.1
Soft Steps|c|sniper|sniper+8 move*1.03
Copper Solids|c|sniper|sniper+11 pierceDmg+0.1
Lucky Bullet|c|sniper|sniper+7 luck+0.04
Marksman's Coin|c|sniper|sniper+7 snCrit+0.06
Overwatch|u|sniper|sniper+18 stillDmg+0.2
Hollow Point Match|u|sniper|sniper+26
Quick Scope|u|sniper|sniper+16 snSteady*0.4 snRate*1.05
No Scope|u|sniper|sniper+18 snSteady*0.15|Montage not included.
Speed Bolt|u|sniper|sniper+15 snRate*1.2
Box Magazine|u|sniper|sniper+15 snMag+4
One in the Chamber|u|sniper|sniper+16 firstShot+0.4
Held Breath|u|sniper|sniper+15 snCharge+0.2
Brainstorm|u|sniper|sniper+15 snHead*1.2
Long Distance Call|u|sniper|sniper+15 farDmg+0.2
Kebab|u|sniper|sniper+15 snPierce+2|With extra sauce.
Kebab Deluxe|u|sniper|sniper+14 snPierce+1 pierceDmg+0.2
Freeze Frame|u|sniper|sniper+14 freeze+0.25
Hot Barrel Match|u|sniper|sniper+14 burn+7
Runaway Sniper|u|sniper|sniper+15 snSpd*1.15
Glint|u|sniper|sniper+15 snCrit+0.1
Medic Marksman|u|sniper|sniper+14 snLeech+0.06
Dead Calm|u|sniper|sniper+14 calmFast+1
Curved Shot|u|sniper|sniper+14 homing+1.5
Bank Robber|u|sniper|sniper+14 bounce+2
Fast Hands Sniper|u|sniper|sniper+15 snReload*0.7
Hypervelocity|u|sniper|sniper+15 snSpeed*1.6
Fragile Target|u|sniper|sniper+15 opener+0.25
Sidearm Drill|u|sniper|sniper+14 swapDmg+0.25
Popping Balloons|u|sniper|sniper+15 airDmg+0.3
Rooftop Ghost|u|sniper|sniper+14 cloak+0.4
Paper Target|u|sniper|sniper+17 critMult+0.2
Nerves of Steel|u|sniper|sniper+16 kbRes+0.2
High Ground|u|sniper|sniper+15 jump*1.1 farDmg+0.1
Thumper|u|sniper|sniper+18 kb*1.6
Cherry Picker|u|sniper|sniper+14 execute+0.05
Split Decision|u|sniper|sniper+14 split+2
Copper Rain|u|sniper|sniper+12 luck+0.1
Third Eye|r|sniper|sniper+26 snHead*1.35
Rapid Bolt|r|sniper|sniper+24 snRate*1.35
Perfect Patience|r|sniper|sniper+25 snCharge+0.4
From Another Postcode|r|sniper|sniper+25 farDmg+0.4
Shish Kebab King|r|sniper|sniper+24 snPierce+4 pierceDmg+0.25
Extended Overwatch|r|sniper|sniper+24 snMag+6 snReload*0.85
Glass Eye|r|sniper|sniper+24 snCrit+0.2
Explosive Tips|r|sniper|sniper+24 explode+2.2
Icebreaker|r|sniper|sniper+25 freeze+0.35 vsSlow+0.25
Burning Question|r|sniper|sniper+25 burn+11 vsBurn+0.15
Arc Rounds|r|sniper|sniper+23 chain+2
Ambusher|r|sniper|sniper+24 cloak+0.6 opener+0.25
Sprinting Sniper|r|sniper|sniper+24 snSpd*1.3
Double Zero|r|sniper|sniper+22 pellets+1
Soul Scope|r|sniper|sniper+24 snLeech+0.12
Cascade Shot|r|sniper|sniper+22 split+3 pierce+1
Bounty Hunter|r|sniper|sniper+24 killShield+30
Hit List|r|sniper|sniper+24 killRage+0.3
Whirlwind Reload|r|sniper|sniper+24 snReload*0.5
Anti-Air Rifle|r|sniper|sniper+24 airDmg+0.5 snSpeed*1.3
Heavy Caliber|r|sniper|sniper+48 snRate*0.9 kb*1.4
Quickdraw Scope|r|sniper|sniper+24 snSteady*0.25 swapDmg+0.3
Guided Reticle|r|sniper|sniper+22 homing+3.5
Two Birds|r|sniper|sniper+22 echo+0.12|One stone.
Mirror Shot|r|sniper|sniper+22 bounce+3 bounceDmg+0.2
Spotter Drone|r|sniper|sniper+22 orbit+1 snCrit+0.08
Longer Longwatch|r|sniper|sniper+28 life*1.5 farDmg+0.2
Executioner's Scope|r|sniper|sniper+24 execute+0.1
Mind Reader|e|sniper|sniper+42 snHead*1.6
Sniper Swarm|e|sniper|sniper+36 pellets+2 spread+0.01
Full Moon Shot|e|sniper|sniper+42 snCharge+0.7
Horizon Hunter|e|sniper|sniper+42 farDmg+0.7 snSpeed*1.4
Gatling Sniper|e|sniper|sniper+36 snRate*1.8 snMag+8|Who approved this?
Everything Skewer|e|sniper|sniper+40 snPierce+10 pierceDmg+0.3
Ice Tomb|e|sniper|sniper+42 freeze+0.6 opener+0.2
Dragon Eye|e|sniper|sniper+42 burn+20 snCrit+0.1
Lightning Scope|e|sniper|sniper+40 chain+3 thunder+20
Blackout Round|e|sniper|sniper+40 hole+0.5
Rocket Scope|e|sniper|sniper+40 explode+3.5 kb*1.3
Wallbanger|e|sniper|sniper+40 ghost+1 farDmg+0.15
Phantom Marksman|e|sniper|sniper+42 cloak+1 snCharge+0.2
Blood Contract|e|sniper|sniper+42 snLeech+0.22
Loaded Dice Scope|e|sniper|sniper+42 snCrit+0.35
Trophy Wall|e|sniper|sniper+40 killShield+40 killSpeed+0.2
Echo Shot|e|sniper|sniper+38 echo+0.22
Gravity Rifle|e|sniper|sniper+42 kb*-2 vsSlow+0.2|Come here.
Trigger Discipline|e|sniper|sniper+65 snRate*0.85 snHead*1.3
Swift Falcon|e|sniper|sniper+42 snSpd*1.4 snSteady*0.3
Moonshot|l|sniper|sniper+75 farDmg+1.1
Skull Collector|l|sniper|sniper+75 snHead*2
Belt-Fed Sniper|l|sniper|sniper+65 snRate*2.2 snMag+20
Winter's Verdict|l|sniper|sniper+75 freeze+0.7 vsSlow+0.6
Sunfire Scope|l|sniper|sniper+75 burn+30 explode+2
Thunderbolt Rifle|l|sniper|sniper+70 chain+5 thunder+50
Reaper's Appointment|l|sniper|sniper+75 execute+0.2 cloak+0.5
Trinity Shot|l|sniper|sniper+62 pellets+2 homing+2
Center of the Universe|l|sniper|sniper+75 snCharge+1.2 snSteady*0.2
Bullet With Your Name|l|sniper|sniper+75 homing+9 snHead*1.25
Orbital Sniper|m|sniper|sniper+130 strike+90 farDmg+0.5
Continental Drift|m|sniper|sniper+230 kb*3 snPierce+5
Eye of Eternity|m|sniper|sniper+140 snHead*2.2 snCrit+0.3 snCharge+0.5
The Last Word|m|sniper|sniper+150 execute+0.3 hpDmg+0.1
`.trim().split('\n');

const MORE = `
Combo Meter|c|fist|combo+0.015|Keep it going.
Jab Jab Hook|c|fist|combo+0.012 rate*1.05
Drum Solo|c|gun|combo+0.01 mag+3
Rubber Physics|c|bounce|bounce+1 bounceDmg+0.1
Billiard Chalk|c|bounce|bounceDmg+0.2 bounce+1|Corner pocket.
Tile Sliders|c|bounce|bounce+1 speed*1.1
Toothpick|c|saw|pierce+1 pierceDmg+0.1
Needle Rounds|c|saw|pierce+1 size*0.8 dmg*1.06
Knitting Needles|c|saw|pierceDmg+0.15 pierce+1 rate*1.04
Marshmallow Roast|c|fire|burn+3 vsBurn+0.06
Bug Zapper|c|bolt|chain+1 dmg*0.95
Lighter Fluid|c|fire|vsBurn+0.12 burn+2
Snow Day|c|ice|freeze+0.1 vsSlow+0.08
Ice Skates|c|ice|vsSlow+0.1 freeze+0.08 move*1.02
Brain Freeze Bite|c|ice|freeze+0.12 hpOnHit+0.5
Friendly Handshake|c|fist|nearDmg+0.12
Arm's Length|c|target|farDmg+0.12
Loud Hello|c|boom|opener+0.12
Good Morning|c|star|opener+0.1 firstShot+0.2
Rude Awakening|c|fist|opener+0.08 dmg*1.05
Running Low|c|gun|lowAmmo+0.15
Empty Pockets|c|gun|lowAmmo+0.2 mag+-1
Bottom of the Barrel|c|gun|lowAmmo+0.12 reload*0.92
Costume Change|c|clock|swapDmg+0.12 knifeSwap*0.9
Weapon Rack|c|gun|swapDmg+0.15
Heavy Boots|c|boot|kbRes+0.15
Suction Cups|c|boot|kbRes+0.12 jump*1.03
Magnet Soles|c|magnet|kbRes+0.2 move*0.98
Sandbags|c|shield|kbRes+0.1 maxHp+8
Meditation App|c|heart|calmFast+0.5
Green Tea|c|heart|calmFast+0.4 regen+0.6
Power Nap|c|moon|calmFast+0.6 stamRegen*1.1
Happy Landing|c|feather|airRate+0.12
Air Guitar|c|feather|airRate+0.1 airDmg+0.06
Jump Rope Champ|c|spring|airRate+0.08 jump*1.06
Penny Saved|c|gun|refund+0.04
Boomerang Ammo Bag|c|gun|refund+0.03 mag+3
Recycling Bin|c|gun|refund+0.05 mag+1|Reduce, reuse, reload.
Stutter Step|c|clock|echo+0.03
Hiccups|c|bullets|echo+0.025 rate*1.03
Copy Paste|c|bullets|echo+0.035 spread+0.004
Little Victory|c|star|killSpeed+0.1
Zoomies|c|boot|killSpeed+0.12 stam+10
Fist Pump|c|fist|killRage+0.1
Hype Playlist|c|star|killRage+0.12 move*1.02
Trophy Shield|c|shield|killShield+10
Pat on the Back|c|heart|killShield+8 regen+0.5
Paper Tiger|c|skull|hpDmg+0.008
Termite Rounds|c|skull|hpDmg+0.006 rate*1.05
Corn Flakes|c|heart|maxHp+12
Banana|c|heart|maxHp+6 stam+15|Potassium!
Blueberry Muffin|c|heart|maxHp+8 move*1.02
Pancake Stack|c|heart|maxHp+16 move*0.99
Bubble Tea|c|heart|regen+0.8 jump*1.04
Oven Mitts|c|shield|armor+0.03 burn+1
Cardboard Cutout|c|shield|dodge+0.03
Slippery Fish|c|shield|dodge+0.025 move*1.02
Tin Bucket|c|shield|armor+0.05 move*0.98|Fits like a helmet.
Toy Shield|c|shield|shield+8
Soap Bubble|c|shield|shield+6 jump*1.03
Pinecone|c|saw|thorns+0.08
Sea Urchin|c|saw|thorns+0.06 maxHp+6
Hand Mirror|c|shield|reflect+0.05
Velcro Shoes|c|boot|move*1.04 kbRes+0.05
Roller Skates|c|boot|move*1.06 kbRes+-0.05
Shoe Polish|c|boot|move*1.05
Paper Route|c|boot|move*1.03 stam+12
Morning Stretch|c|spring|jump*1.05 stam+8
Balloon Shoes|c|feather|grav*0.94 jump*1.03
Tail Wind|c|boot|sprintMult*1.05
Easy Breathing|c|drop|sprintCost*0.9
Side Quest|c|star|stamOnHit+2
Snack Rounds|c|heart|hpOnHit+0.8
Lunch Money|c|heart|hpOnHit+0.6 mag+2
Garden Hose|c|gun|mag+5 spread+0.003
Coin Pouch|c|gun|mag+4 crit+0.02
Zip Tie|c|gun|mag+4 reload*0.95
Tape Roll|c|clock|reload*0.9 mag+2
Fresh Batteries|c|battery|rate*1.08 reload*0.95
Wind-Up Toy|c|battery|rate*1.1 life*0.95
Metronome|c|clock|rate*1.09
Paperweight|c|bullet|dmg*1.12 speed*0.92
Ball Bearings|c|bullet|dmg*1.07 bounce+1
Pocket Change|c|dice|dmg*1.05 luck+0.03
Shiny Pebble|c|star|dmg*1.06 crit+0.03
Snapping Twigs|c|bullet|dmg*1.09 life*0.92
Straw Blower|c|bullet|speed*1.15 size*0.85 rate*1.05
Slip Stream|c|bullet|speed*1.12 dmg*1.04
Telescope Toy|c|eye|life*1.2 spread*0.9
Paper Towel Tube|c|eye|spread*0.75
Reading Glasses|c|eye|spread*0.85 headMult+0.08
Snow Cone Maker|c|ice|freeze+0.1 size*1.08
Tennis Balls|c|bounce|bounce+1 size*1.15
Ping Pong|c|bounce|bounce+2 dmg*0.93
Hot Glue|c|fire|burn+2 dmg*1.05
Toaster Pop|c|fire|burn+4 rate*0.98
Sunscreen|c|fire|burn+3 armor+0.02
Match Head|c|fire|burn+4 life*0.95
Fridge Magnet|c|magnet|homing+0.8
Compass Needle|c|magnet|homing+0.6 speed*1.05
Dog Whistle|c|homing|homing+0.7 life*1.05
Door Bell|c|bolt|crit+0.04 firstShot+0.15
Wishbone|c|clover|crit+0.05 critMult+0.05
Lucky Ticket|c|clover|luck+0.05 crit+0.02
Penny Whistle|c|clover|luck+0.06
Birthday Candle|c|star|critMult+0.15
Bullseye Sticker|c|target|headMult+0.12
Dart Board|c|target|headMult+0.1 spread*0.95
Cannon Confetti|c|confetti|confetti+1 dmg*1.05
Crayon Box|c|confetti|rainbow+1 rate*1.05|64 colours.
Finger Guns|c|confetti|confetti+1 rate*1.04 luck+0.02
Bubble Wand|c|bullet|size*1.2 bgrav+-2
Kazoo|c|star|kb*1.15 confetti+1
Leaf Pile|c|feather|kb*1.1 grav*0.97
Cold Pizza|c|heart|maxHp+9 killShield+5
Sock Puppet|c|ghost|dodge+0.02 cloak+0.15
Bed Sheet Ghost|c|ghost|cloak+0.25 move*1.01
Couch Cushion|c|shield|armor+0.02 kbRes+0.08
Garlic Bread|c|heart|lifesteal+0.02 maxHp+5
Mosquito Net|c|heart|lifesteal+0.02 armor+0.02
Slide Whistle|c|spring|jump*1.04 airDmg+0.08
Ant Farm|c|bullets|size*0.7 rate*1.12
Snooze Button|c|clock|stillDmg+0.12 calmFast+0.3
Park Bench|c|target|stillDmg+0.18
Ice Breaker Joke|c|ice|opener+0.08 freeze+0.08
Track Baton|c|boot|sprintDmg+0.08 stam+15
Bad Mood|c|fist|berserk+0.08 rate*1.04
Stubborn Goat|c|fist|berserk+0.1 kbRes+0.1
Paint Can|c|knife|knife+15 confetti+1
Letter Opener|c|knife|knife+18
Pizza Cutter|c|knife|knife+12 knifeCd*0.92
Garden Shears|c|knife|knife+14 knifeCrit+0.04
Can Opener|c|knife|knife+12 opener+0.08
Box Cutter|c|knife|knife+10 knifeSwap*0.8
Fish Knife|c|knife|knife+13 knifeLeech+0.04
Hockey Stick|c|knife|knife+12 knifeKb*1.2
Jogger's Blade|c|knife|knife+10 knifeSpd*1.08
Steak Knife|c|knife|knife+16 hpOnHit+0.5
Bread Knife|c|knife|knife+14 maxHp+5
Rolling Pin|c|knife|knife+20 knifeCd*1.05
Pot Lid|c|knife|knife+10 knifeArmor+0.05
Tuning Fork|c|knife|knife+11 waveSpeed*1.15
Pocket Comb|c|knife|knife+9 knifeCd*0.95 move*1.02
Icicle Pick|c|knife|knife+11 freeze+0.1
Hot Spatula|c|knife|knife+11 burn+3
Swiss Army Tool|c|knife|knife+10 shotgun+6 sniper+6|Something for everyone.
Prom Night|u|confetti|confetti+1 rainbow+1 dmg*1.14
Streak Keeper|u|fist|combo+0.025
Speed Bag|u|fist|combo+0.02 rate*1.1
Piano Hands|u|fist|combo+0.018 reload*0.85
Rhythm Game|u|star|combo+0.02 crit+0.05|Perfect! Perfect! Good.
Rally Points|u|star|combo+0.018 stamOnHit+3
Geometry Homework|u|bounce|bounce+2 bounceDmg+0.2
Pinball Tilt|u|bounce|bounceDmg+0.35 bounce+1
Squash Court|u|bounce|bounce+3 bounceDmg+0.1 speed*1.1
Skipping Stone|u|bounce|bounce+2 bounceDmg+0.15 bgrav+4 dmg*1.1
Skewer Set|u|saw|pierce+2 pierceDmg+0.2
Sewing Machine|u|saw|pierce+1 rate*1.2
Hole Puncher|u|saw|pierceDmg+0.35 pierce+1
Domino Effect|u|saw|pierce+3 dmg*0.97
Barbecue|u|fire|burn+5 vsBurn+0.15
Gasoline Puddle|u|fire|vsBurn+0.25 burn+3
Slow Cooker|u|fire|burn+7 rate*0.95
Heat Wave|u|fire|burn+4 size*1.25
Ice Rink|u|ice|vsSlow+0.25 freeze+0.12
Shatter|u|ice|freeze+0.18 vsSlow+0.18
Cold Snap|u|ice|freeze+0.22 crit+0.05
Penguin March|u|ice|freeze+0.15 armor+0.05
Close Encounter|u|fist|nearDmg+0.25
Phone Booth Fight|u|fist|nearDmg+0.2 armor+0.05
Elevator Manners|u|fist|nearDmg+0.18 kb*1.3
Hot Breath|u|fire|nearDmg+0.15 burn+4
Pen Pal|u|target|farDmg+0.25
Long Division|u|target|farDmg+0.2 split+1
Bird's Eye|u|eye|farDmg+0.18 headMult+0.15
Postage Stamp|u|target|farDmg+0.15 speed*1.3
Surprise Party|u|confetti|opener+0.25 confetti+1
Alarm Clock|u|clock|opener+0.2 rate*1.08
Big Entrance|u|boom|opener+0.18 explode+1
Appetizer|u|heart|opener+0.18 hpOnHit+1
Last Dollar|u|gun|lowAmmo+0.35
Countdown Clock|u|clock|lowAmmo+0.3 rate*1.06
Desperate Measures|u|gun|lowAmmo+0.25 berserk+0.15
Cliffhanger|u|gun|lowAmmo+0.25 lastShot+0.6
Swiss Watch|u|clock|swapDmg+0.25 knifeSwap*0.75
Quick Study|u|star|swapDmg+0.2 crit+0.06
Jack of All Trades|u|star|swapDmg+0.15 shotgun+10 sniper+10
Baton Pass|u|boot|swapDmg+0.2 move*1.05
Rooted|u|shield|kbRes+0.3
Sumo Stance|u|shield|kbRes+0.25 maxHp+18
Lighthouse|u|shield|kbRes+0.2 stillDmg+0.2
Anchored|u|shield|kbRes+0.35 jump*0.96
Quiet Place|u|moon|calmFast+1
Spa Day|u|heart|calmFast+0.8 maxHp+12
Deep Sleep|u|moon|calmFast+0.7 regen+1.5
Cloud Nine|u|feather|airRate+0.25
Sky Writer|u|feather|airRate+0.2 jumps+1
Bungee Cord|u|spring|airRate+0.18 jump*1.12
Thrift Shop|u|gun|refund+0.08
Change Jar|u|gun|refund+0.06 crit+0.05
Spare Me|u|gun|refund+0.06 mag+5
Boomerang Budget|u|gun|refund+0.07 reload*0.9
Stereo Sound|u|bullets|echo+0.07
Deja Vu|u|bullets|echo+0.06 dmg*1.06|Deja vu.
Parrot|u|bullets|echo+0.05 rate*1.08
Kick Drum|u|bullets|echo+0.06 kb*1.25
Victory Lap|u|boot|killSpeed+0.25
Track Medal|u|boot|killSpeed+0.2 move*1.04
Bloodrush|u|fist|killRage+0.22
Encore Performance|u|star|killRage+0.18 killSpeed+0.12
Spoils of War|u|shield|killShield+20
Fan Mail|u|heart|killShield+15 killSpeed+0.1
Acid Drops|u|drop|hpDmg+0.015
Woodpecker|u|skull|hpDmg+0.012 rate*1.1
Tax Collector|u|skull|hpDmg+0.013 luck+0.05|He always comes back.
Sunday Roast|u|heart|maxHp+25
Garlic Knots|u|heart|maxHp+16 lifesteal+0.03
Stew Pot|u|heart|maxHp+18 regen+1
Beef Jerky|u|heart|maxHp+15 stam+25
Energy Bar|u|battery|stam+30 rate*1.07
Honey Jar|u|heart|regen+1.6 maxHp+8
Fruit Salad|u|heart|regen+1.2 move*1.04
Chain Mail Socks|u|shield|armor+0.06 kbRes+0.1
Wok Shield|u|shield|armor+0.08 move*0.98
Hoplite Drill|u|shield|armor+0.05 thorns+0.1
Bubble Bath|u|shield|shield+12 regen+0.8
Snow Fort|u|shield|shield+10 freeze+0.12
Side Shuffle|u|boot|dodge+0.06
Matador Cape|u|boot|dodge+0.05 killSpeed+0.1
Banana Peel|u|boot|dodge+0.045 jump*1.08
Barbed Wire|u|saw|thorns+0.18
Rose Bush|u|saw|thorns+0.14 regen+0.8
Angry Mirror|u|shield|reflect+0.08 thorns+0.08
Rollerblades|u|boot|move*1.1 sprintMult*1.04
Windbreaker|u|boot|move*1.08 dodge+0.02
Hop Scotch|u|spring|jumps+1 jump*1.05
Pole Vault|u|spring|jump*1.18
Moon Landing|u|moon|grav*0.85 airDmg+0.12
Soap Box Racer|u|boot|sprintMult*1.12
Bike Pump|u|drop|sprintCost*0.75 stam+15
Marching Band|u|boot|sprintDmg+0.2 stamRegen*1.15
Drive-Thru|u|boot|sprintDmg+0.18 hpOnHit+0.8
Bench Warmer|u|target|stillDmg+0.3
Garden Gnome|u|target|stillDmg+0.25 armor+0.04|Do not blink.
Cornered Badger|u|fist|berserk+0.2 lifesteal+0.03
Bee Keeper|u|homing|homing+2 rate*1.06
Lost and Found|u|homing|homing+1.5 life*1.3
Homing Pigeon|u|homing|homing+2.2 speed*0.92 dmg*1.08
Gift Wrap|u|bomb|explode+2 confetti+1
Soda Shake|u|boom|explode+1.8 kb*1.2
Baking Soda|u|boom|explode+1.6 rate*1.06
Whoopee Cushion|u|boom|explode+1.4 kb*1.4|Classy.
Sparkler|u|fire|explode+1.2 burn+4
Christmas Lights|u|bolt|chain+1 rainbow+1 dmg*1.05
Loose Wiring|u|bolt|chain+1 echo+0.03
Doorknob Shock|u|bolt|chain+1 nearDmg+0.1
Balloon Static|u|bolt|chain+1 grav*0.93
Twin Straws|u|bullets|pellets+1 spread+0.006
Three for Two|u|bullets|pellets+1 mag+4 dmg*0.97
Handful|u|bullets|pellets+2 dmg*0.8
Paper Shredder|u|split|split+2 rate*1.05
Peanut Brittle|u|split|split+3 dmg*0.95
Seed Pod|u|split|cluster+3 life*0.9
Corn Popper|u|confetti|cluster+4 burn+2
Peppermill|u|gun|rate*1.25 dmg*0.94
Sewing Kit|u|gun|rate*1.15 pierce+1 size*0.85
Electric Toothbrush|u|battery|rate*1.18
Turbo Fan|u|battery|rate*1.16 kb*1.15
Leaf Spring|u|spring|kb*1.3 dmg*1.1
Bowling Shoes|u|boot|kb*1.2 kbRes+0.15 move*1.03
Frying Pan|u|fist|dmg*1.2 kb*1.2 rate*0.96|Bonk.
Paint Roller|u|bullet|size*1.5 dmg*1.08
Cinder Block|u|bullet|dmg*1.28 speed*0.88
Anvil Rounds|u|bullet|dmg*1.35 bgrav+6
Wrench|u|gun|dmg*1.15 reload*0.88
Power Drill|u|saw|dmg*1.12 pierce+1
Sharpening Wheel|u|bullet|dmg*1.18 spread*0.85
Garage Sale|u|dice|dmg*1.1 mag+4 luck+0.04
Slip and Slide|u|bullet|speed*1.3 dmg*1.08
Kite Tail|u|bullet|life*1.4 speed*1.1
Magnifying Glass|u|eye|crit+0.1
Loaded Coin|u|clover|crit+0.08 critMult+0.15
Four Aces|u|clover|luck+0.12
Magic Eight Ball|u|dice|luck+0.08 crit+0.05|Outlook good.
Diamond Dust|u|star|critMult+0.35
Papercut Special|u|star|critMult+0.25 rate*1.05
Apple on a Head|u|target|headMult+0.3
Barber Shop|u|target|headMult+0.22 rate*1.06
Hat Trick|u|target|headMult+0.2 killRage+0.12
Tiptoe|u|ghost|cloak+0.35 opener+0.12
Tick Season|u|heart|lifesteal+0.045 rate*1.06
Tip Jar|u|heart|hpOnHit+1.4 luck+0.05
Bandolier Snacks|u|gun|mag+8 hpOnHit+0.8
Clown Pockets|u|gun|mag+12 move*0.98
Zipper Pouch|u|clock|reload*0.75
Magician's Sleeve|u|clock|reload*0.8 echo+0.03
Second Magazine|u|clock|reload*0.82 mag+5
Popcorn Reload|u|vortex|reloadNova+8 cluster+1
Smoke Break|u|vortex|reloadNova+6 calmFast+0.4
Leftover Mines|u|bomb|mine+1 kbRes+0.1
Tin Mines|u|bomb|mine+1 maxHp+10
Firefly|u|orbit|orbit+1 burn+3
Pet Rock|u|orbit|orbit+1 armor+0.04|Loyal.
Ladybug|u|orbit|orbit+1 luck+0.05
Trampoline Park|u|spring|jumpBoom+14 jump*1.06
Double Bounce|u|spring|jumpBoom+16 bounce+1
Curb Stomp|u|boot|stomp+45 grav*1.05
Grape Crusher|u|boot|stomp+40 hpOnHit+0.8
Snowplow|u|boot|dashHit+25 dash+1 freeze+0.1
Paper Rocket|u|rocket|dash+1 airRate+0.1
Wing Suit|u|wing|glide+1 airDmg+0.12
Umbrella Drop|u|wing|glide+1 airRate+0.12
Hard Landing|u|boot|slam+1 armor+0.03
Cannonball Splash|u|boot|slam+1 kb*1.15
Desk Toss|u|gun|throwN+8 throwCd*0.9
Hot Coals|u|fire|fireTrail+5 move*1.04
Snail Trail|u|fire|fireTrail+7
Cold Feet|u|ice|coldAura+0.15 move*1.03
Fifth Element|u|star|bigShot+0.6 rate*1.05
Five Alarm|u|star|bigShot+0.8 burn+3
Snowman Army|u|fist|momentum+0.02 freeze+0.12
Coffee Rush|u|battery|adrenaline+0.12 rate*1.05
Recycle Kill|u|skull|execute+0.04 refund+0.04
Kill Reload Lite|u|skull|killReload+1 mag+-2 dmg*1.06
Tiny Cape|u|wing|scale*0.92 move*1.05
Big Coat|u|heart|scale*1.08 maxHp+30
Drawing Compass|u|knife|knife+20 knifeRange*1.12
Fillet Knife|u|knife|knife+22 knifeLeech+0.08
Barber Razor|u|knife|knife+20 knifeCrit+0.1
Sushi Chef|u|knife|knife+20 knifeCd*0.85
Hatchet|u|knife|knife+35 knifeCd*1.05
Paper Crane|u|knife|knife+18 knifeWave+1 waveDmg*0.85
Boat Oar|u|knife|knife+22 knifeKb*1.4 knifeRange*1.08
Scalpel|u|knife|knife+20 opener+0.2
Ice Skate Blade|u|knife|knife+20 freeze+0.2
Torch Blade|u|knife|knife+20 burn+7
Bodyguard|u|knife|knife+20 knifeArmor+0.1
Courier|u|knife|knife+18 knifeSpd*1.18
Quick Fold|u|knife|knife+20 knifeSwap*0.6 swapDmg+0.15
Sickle|u|knife|knife+20 combo+0.02
Harvest Moon|u|knife|knife+18 waveSize*1.3
Whistle Cut|u|knife|knife+18 waveSpeed*1.3 waveDmg*1.1
Bone Saw|u|knife|knife+22 hpDmg+0.01
Meat Hook|u|knife|knife+26 knifeKb*0.4|Stay.
Kitchen Nightmare|u|knife|knife+20 berserk+0.18
Spin Class|u|knife|knife+18 knifeCd*0.92 stamRegen*1.2
Triple Threat Kit|u|star|knife+14 shotgun+14 sniper+14
Beat Streak|r|fist|combo+0.04
Tap Tap Boom|r|fist|combo+0.03 explode+1.5
Rising Tempo|r|clock|combo+0.03 rate*1.2
Tunnel Vision|r|eye|combo+0.03 spread*0.4
Snooker Champion|r|bounce|bounce+4 bounceDmg+0.3
Angle Grinder|r|bounce|bounceDmg+0.6 bounce+2
Echo Chamber|r|bounce|bounce+3 echo+0.08
Rubber Bandit|r|bounce|bounce+4 homing+1.5
Conga Line|r|saw|pierce+4 pierceDmg+0.3
Laser Printer|r|saw|pierce+2 rate*1.3 size*0.8
Javelin|r|saw|pierceDmg+0.5 pierce+2 speed*1.3
Volcano Vent|r|fire|burn+9 vsBurn+0.25
Pyromaniac|r|fire|vsBurn+0.45 burn+5
Dragon Sneeze|r|fire|burn+8 nearDmg+0.25
Wildfire Season|r|fire|burn+7 fireTrail+7
Ice Sculptor|r|ice|vsSlow+0.45 freeze+0.2
Frost Giant Toe|r|ice|freeze+0.35 kb*1.4
Winter Olympics|r|ice|freeze+0.25 move*1.1
Snow Leopard|r|ice|freeze+0.25 dodge+0.06 killSpeed+0.15
Bear Hug|r|fist|nearDmg+0.4 maxHp+20
Knuckle Sandwich|r|fist|nearDmg+0.35 kb*1.6
Headbutt|r|fist|nearDmg+0.3 stomp+40|Not recommended.
Satellite Dish|r|target|farDmg+0.4 homing+1
Longitude|r|target|farDmg+0.45 life*1.4
Message in a Bottle|r|target|farDmg+0.35 pierce+2
Ambush Predator|r|skull|opener+0.45
First Strike|r|skull|opener+0.35 crit+0.1
Handshake Grenade|r|bomb|opener+0.3 explode+2
Down to the Wire|r|gun|lowAmmo+0.6
Final Act|r|gun|lowAmmo+0.45 lastShot+1.2
Panic Button|r|gun|lowAmmo+0.4 berserk+0.3
Weapon Master|r|star|swapDmg+0.45
Arsenal Dance|r|star|swapDmg+0.35 knifeSwap*0.5
Trick Holster|r|clock|swapDmg+0.3 echo+0.08
Mountain Roots|r|shield|kbRes+0.5
Immovable Object|r|shield|kbRes+0.4 armor+0.1|Meets no force it dislikes.
Stone Garden|r|shield|kbRes+0.3 maxHp+30
Monk Mode|r|moon|calmFast+1.8
Inner Peace|r|moon|calmFast+1.4 armor+0.06
Hidden Spring|r|heart|calmFast+1.2 regen+2.5
Dogfight|r|wing|airRate+0.45
Aerial Ballet|r|wing|airRate+0.3 jumps+1 airDmg+0.15
Sky Barrage|r|wing|airRate+0.3 pellets+1
Coupon Book|r|gun|refund+0.15
Investment Banker|r|gun|refund+0.1 mag+12
Loop Pedal|r|gun|refund+0.1 echo+0.06
Xerox|r|bullets|echo+0.14|PC LOAD LETTER.
Doppelganger|r|bullets|echo+0.1 cloak+0.4
Double Feature|r|bullets|echo+0.1 pellets+1 dmg*0.92
Afterparty|r|confetti|killSpeed+0.35 confetti+1 dmg*1.12
Predator Sprint|r|boot|killSpeed+0.4 sprintMult*1.06
Killing Spree|r|fist|killRage+0.4
Chain Reaction|r|fist|killRage+0.3 explode+1.8
War Drums|r|fist|killRage+0.25 momentum+0.03
War Bonds|r|shield|killShield+35
Bounty Vest|r|shield|killShield+25 armor+0.06
Giant's Bane|r|skull|hpDmg+0.03
Corrosion|r|drop|hpDmg+0.02 burn+7
Piranha Rounds|r|skull|hpDmg+0.02 lifesteal+0.05
Prime Rib|r|heart|maxHp+45
Mammoth Steak|r|heart|maxHp+38 kbRes+0.2
Royal Jelly|r|heart|maxHp+25 regen+3
Field Hospital|r|heart|regen+4
Backup Heart|r|heart|extraLife+1 dmg*0.85
Tank Treads|r|shield|armor+0.14 move*0.97
Dragon Scales|r|shield|armor+0.1 burn+5
Knight's Oath|r|shield|armor+0.09 knife+25
Static Shield|r|shield|shield+22 chain+1
Mirror Bubble|r|shield|shield+20 reflect+0.12
Shadow Boxing|r|boot|dodge+0.08 rate*1.12
Drunken Master|r|boot|dodge+0.1 wave+0.5 dmg*1.12|Wobbly but effective.
Porcupine Parade|r|saw|thorns+0.35
Iron Maiden|r|saw|thorns+0.28 armor+0.06
Karma|r|shield|reflect+0.15 opener+0.2
Hermes Sandals|r|boot|move*1.18 jump*1.08
Cheetah Print|r|boot|sprintMult*1.2 killSpeed+0.12
Bullet Dodger|r|boot|move*1.12 dodge+0.05
Pogo Champion|r|spring|jump*1.3 stomp+35
Moon Resident|r|moon|grav*0.7 airRate+0.2
Sprint Tackle|r|boot|sprintDmg+0.35 kb*1.3
Running Gun Show|r|boot|sprintDmg+0.3 rate*1.15
Statue Garden|r|target|stillDmg+0.5 kbRes+0.2
Zen Archer|r|target|stillDmg+0.45 crit+0.1
Blood Fury|r|fist|berserk+0.35 lifesteal+0.06
Bee Tornado|r|homing|homing+3 pellets+2 size*0.6 dmg*0.85
Radar Lock|r|homing|homing+4 speed*1.1
Fireflies|r|homing|homing+3 burn+6
Dynamite Lunch|r|bomb|explode+3
Bubblegum Bombs|r|bomb|explode+2.4 sticky+1 kb*1.3
Bath Bomb|r|bomb|explode+2.5 freeze+0.15
Sparky Bombs|r|bomb|explode+2.2 chain+1
Ball Lightning|r|bolt|chain+2 size*1.5
Power Outage|r|bolt|chain+2 freeze+0.15
Electric Eel|r|bolt|chain+2 lifesteal+0.04
Lightning Bug|r|bolt|chain+1 orbit+1 crit+0.05
Trident|r|bullets|pellets+2 pierce+1 dmg*0.88
Bouquet|r|bullets|pellets+3 fan+1 dmg*0.85
Two-Faced|r|bullets|back+1 dmg*1.2
Octopus Arms|r|bullets|pellets+3 homing+1 dmg*0.8
Fractal Seeds|r|split|split+4 homing+1
Matryoshka|r|split|split+3 cluster+3|There is always a smaller one.
Pomegranate|r|split|cluster+6 burn+4
Woodchipper|r|gun|rate*1.45 dmg*0.92
Jet Engine|r|gun|rate*1.35 speed*1.2
Knitting Circle|r|gun|rate*1.3 homing+1.5
Hydraulic Press|r|bullet|dmg*1.5 rate*0.9
Tungsten Cube|r|bullet|dmg*1.45 speed*0.9 kb*1.3|It is so heavy.
Obsidian Core|r|bullet|dmg*1.35 burn+4
Gemstone Rounds|r|star|dmg*1.3 crit+0.08
Bank Vault|r|gun|mag+25 armor+0.05
Ammo Fairy|r|gun|mag+18 refund+0.05
Speed Rack|r|clock|reload*0.5 mag+6
Sleight of Hand|r|clock|reload*0.55 swapDmg+0.2
Fireworks Reload|r|vortex|reloadNova+14 burn+3
Reload Minefield|r|bomb|mine+2 reload*0.85
Mine Craftsman|r|bomb|mine+2 explode+1.2
Lucky Streak|r|clover|luck+0.18 killRage+0.12
Casino Night|r|dice|luck+0.2 critMult+0.2
Rabbit's Revenge|r|clover|luck+0.15 jump*1.12
Surgeon|r|star|crit+0.2
Heartbreaker|r|star|critMult+0.7
Shattered Diamond|r|star|critMult+0.5 split+2
Dentist Appointment|r|target|headMult+0.55|Open wide.
Crown Remover|r|target|headMult+0.45 opener+0.15
Mirage|r|ghost|cloak+0.8 dodge+0.04
Smoke and Mirrors|r|ghost|cloak+0.6 reflect+0.1
Transfusion|r|heart|lifesteal+0.12
Leech Farm|r|heart|lifesteal+0.08 maxHp+20
Vending Machine|r|heart|hpOnHit+3 mag+5
Comet Dash|r|rocket|dash+1 dashHit+45 fireTrail+4
Bull Rush|r|rocket|dashHit+60 dash+1 kbRes+0.2
Crater Kick|r|boot|slam+1 stomp+60
Shockwave Hop|r|spring|jumpBoom+30 jumps+1
Bubble Pop Hop|r|spring|jumpBoom+26 freeze+0.12
Moon and Star|r|orbit|orbit+2 crit+0.08
Hula Hoop|r|orbit|orbit+2 move*1.06
Magma Trail|r|fire|fireTrail+12
Permafrost Boots|r|ice|coldAura+0.25 kbRes+0.15
Walk-In Freezer|r|ice|coldAura+0.3 vsSlow+0.15
Drumroll|r|star|bigShot+1.4 rate*1.08
Fifth Avenue|r|star|bigShot+1.2 luck+0.1
Snowball Fight|r|fist|momentum+0.06
Undefeated|r|fist|momentum+0.045 killShield+15
Overdose of Coffee|r|battery|adrenaline+0.3 rate*1.1|Decaf is for quitters.
Zoom Call|r|battery|adrenaline+0.22 sprintDmg+0.15
Mercy Killing|r|skull|execute+0.12
Bouncer's List|r|skull|execute+0.08 kb*1.4
Magic Reload|r|skull|killReload+1 dmg*1.12
Storm Finger|r|bolt|thunder+30 crit+0.08
Weather Report|r|bolt|thunder+22 chain+1
Eject Button|r|rocket|recoil+8 dmg*1.3
Yard Sale|r|gun|throwN+18 throwCd*0.8
Boomerang Throw|r|gun|throwN+14 throwCd*0.6
Tiny Titan|r|feather|scale*0.8 dodge+0.05
Big Friendly Giant|r|heart|scale*1.18 maxHp*1.35
Will-O-Wisp|r|ghost|ghost+1 dmg*0.9
Loose Gravity|r|vortex|kb*-0.8 dmg*1.15
Growth Mindset|r|bullet|grow+1 dmg*1.12
Snowballing|r|bullet|accel+2 grow+0.5
Wind Tunnel|r|bullet|accel+2.5 speed*0.8 dmg*1.2
Butcher's Apprentice|r|knife|knife+55 combo+0.02
Cold Steel|r|knife|knife+38 vsSlow+0.25 freeze+0.15
Flaming Skewer|r|knife|knife+38 vsBurn+0.2 burn+8
Assassin's Handbook|r|knife|knife+36 opener+0.4
Quick Fingers|r|knife|knife+34 knifeCd*0.72
Bamboo Pole|r|knife|knife+34 knifeRange*1.3 knifeKb*1.3
Dancing Blades|r|knife|knife+30 orbit+2
Backflip Slash|r|knife|knife+34 airDmg+0.35 jumps+1
Thief's Blade|r|knife|knife+34 cloak+0.6 knifeSpd*1.1
Barbarian|r|knife|knife+45 berserk+0.3
Shield Bearer|r|knife|knife+32 shield+25 knifeArmor+0.08
Vampire's Letter|r|knife|knife+34 knifeLeech+0.18
Quadruple Crescent|r|knife|knife+28 knifeWave+2 waveSize*0.85
Boomer Wave|r|knife|knife+30 waveDmg*1.3 waveSize*1.2
Cartwheel|r|knife|knife+32 dash+1 dashHit+25
Gravity Slash|r|knife|knife+40 knifeKb*-1 knifeCrit+0.08
Holster Trick|r|knife|knife+32 swapDmg+0.4
Triathlon|r|star|knife+22 shotgun+22 sniper+22
Infinite Combo|e|fist|combo+0.07
Fighting Game Boss|e|fist|combo+0.05 killRage+0.3
Crescendo|e|star|combo+0.05 critMult+0.4
Pool Shark|e|bounce|bounce+6 bounceDmg+0.5
Impossible Angle|e|bounce|bounce+5 homing+3 bounceDmg+0.2
Geometry Lord|e|bounce|bounceDmg+1 bounce+3
Long Skewer|e|saw|pierce+8 pierceDmg+0.4
Drill Sergeant|e|saw|pierceDmg+0.8 pierce+3
Forest Fire|e|fire|burn+16 vsBurn+0.4
Hell's Kitchen|e|fire|burn+14 nearDmg+0.35|It is RAW!
Ash Wednesday|e|fire|vsBurn+0.8 burn+8
Glacial Epoch|e|ice|freeze+0.45 vsSlow+0.4
Shatterpoint|e|ice|vsSlow+0.8 freeze+0.25
Yeti|e|ice|freeze+0.35 maxHp+40 coldAura+0.2
Cage Match|e|fist|nearDmg+0.65
Mosh Pit|e|fist|nearDmg+0.45 thorns+0.3
Telescope Array|e|target|farDmg+0.7
Intercontinental|e|target|farDmg+0.5 explode+3
Assassin's Creedless|e|skull|opener+0.8
Grand Slam Opening|e|skull|opener+0.55 kb*1.8
Last Bullet Hero|e|gun|lowAmmo+1
Broke but Dangerous|e|gun|lowAmmo+0.7 crit+0.15
Quartermaster|e|star|swapDmg+0.7
Four Gun Shuffle|e|star|swapDmg+0.5 rate*1.25
Tectonic Plate|e|shield|kbRes+0.6 armor+0.15
Eye of the Storm|e|moon|calmFast+2.5 stillDmg+0.3
Sanctuary|e|moon|calmFast+2 shield+30
Attack Helicopter|e|wing|airRate+0.7 glide+1
Angel of Death|e|wing|airRate+0.5 airDmg+0.5
Perpetual Motion|e|gun|refund+0.25
Money Printer|e|gun|refund+0.2 rate*1.25|Brrrr.
Hall of Echoes|e|bullets|echo+0.25
Parallel Universe|e|bullets|echo+0.18 ghost+1 dmg*0.95
Time Loop|e|clock|echo+0.18 reload*0.6
Unleashed|e|boot|killSpeed+0.6 killRage+0.3
Serial Winner|e|fist|killRage+0.7
Feeding Frenzy|e|fist|killRage+0.45 lifesteal+0.12
Warlord's Tribute|e|shield|killShield+60
Conqueror|e|shield|killShield+45 momentum+0.05
Titan Slayer|e|skull|hpDmg+0.05
Necrosis|e|skull|hpDmg+0.04 freeze+0.25
World Eater Larva|e|skull|hpDmg+0.035 lifesteal+0.1
Mammoth Heart|e|heart|maxHp+80
Hydra Heart|e|heart|maxHp+50 regen+5
Tree of Life|e|heart|regen+8
Diamond Skin|e|shield|armor+0.22
Living Armor|e|shield|armor+0.16 regen+3
Overshield Engine|e|shield|shield+45 rate*1.15
Probability Cloud|e|boot|dodge+0.18
Afterimage|e|boot|dodge+0.14 move*1.12
Hedgehog Supreme|e|saw|thorns+0.7
Perfect Reflection|e|shield|reflect+0.4
Rocket Sprinter|e|boot|sprintMult*1.35 sprintCost*0.6
Zero G|e|moon|grav*0.5 airDmg+0.3
Infinite Staircase|e|spring|jumps+5 jump*1.1
Charge of the Rhino|e|boot|sprintDmg+0.6 dashHit+50 dash+1
Sentinel|e|target|stillDmg+0.9
Death's Door|e|fist|berserk+0.8
Phoenix Rage|e|fist|berserk+0.55 burn+12
Locust Swarm|e|homing|homing+4 pellets+4 size*0.6 dmg*0.7
Predator Missiles|e|homing|homing+5 explode+3
Mind Control Rounds|e|homing|homing+8 speed*0.85 dmg*1.25
Carpet of Fire|e|bomb|explode+4 burn+10
Bunker Buster|e|bomb|explode+5 opener+0.25
Mini Nuke|e|bomb|explode+6 rate*0.85 dmg*1.2
Superconductor|e|bolt|chain+3 rate*1.2
Storm in a Bottle|e|bolt|chain+3 vsSlow+0.3 freeze+0.15
Machine Gun Nest|e|gun|rate*1.8 stillDmg+0.2
Vulcan Cannon|e|gun|rate*2 spread+0.015 dmg*0.88
Hydra Volley|e|bullets|pellets+4 dmg*0.85
Pentagram|e|bullets|pellets+4 fan+1 burn+8 dmg*0.8
Janus|e|bullets|back+2 pellets+1|Looks both ways.
Neutron Star Core|e|bullet|dmg*1.8 speed*0.9
Meteorite Rounds|e|bullet|dmg*1.6 burn+8 bgrav+4
Heavyweight Title|e|fist|dmg*1.65 kb*1.6 rate*0.92
Russian Doll Rounds|e|split|split+8 dmg*0.95
Supernova Seeds|e|split|cluster+10 explode+1.5
Ammo Dump|e|gun|mag+60
Weapons Depot|e|gun|mag+35 refund+0.08
Hyperspeed Reload|e|clock|reload*0.25
Dragon's Hoard|e|dice|luck+0.35
House Always Wins|e|dice|luck+0.25 crit+0.15
Guaranteed Pain|e|star|crit+0.35
Obliterate|e|star|critMult+1.2
Brain Surgeon|e|target|headMult+1
Puppet Master|e|vortex|kb*-2.5 nearDmg+0.3|Dance.
Vanish|e|ghost|cloak+1.5
Phase Shift|e|ghost|ghost+1 dodge+0.1
Crimson Tide|e|heart|lifesteal+0.22
Bottomless Appetite|e|heart|hpOnHit+6
Warp Drive|e|rocket|dash+3 dashHit+30
Tsar Mines|e|bomb|mine+3 explode+2.5
Extinction Hop|e|spring|jumpBoom+60
Dinosaur Stomp|e|boot|slam+2 stomp+90
Ring of Fire|e|orbit|orbit+4 burn+10
Scorched Earth|e|fire|fireTrail+22
Arctic Aura|e|ice|coldAura+0.45
Fifth Symphony|e|star|bigShot+3
Avalanche of Wins|e|fist|momentum+0.1
Final Mercy|e|skull|execute+0.2
Heavenly Wrath|e|bolt|thunder+70 crit+0.12
Laser Pointer of Doom|e|star|strike+70|The cat will love it.
Hoverboard|e|wing|glide+1 move*1.15 airRate+0.2
Gun Rain|e|gun|throwN+40 throwCd*0.6
Whirlpool Gun|e|vortex|hole+0.6 dmg*1.1
Ogre Mode|e|heart|scale*1.35 maxHp*1.7 dmg*1.2
Fairy Mode|e|feather|scale*0.65 grav*0.75 dodge+0.08
Kraken Knife|e|knife|knife+90 knifeRange*1.3
Blender|e|knife|knife+60 knifeCd*0.6
Cutlass Captain|e|knife|knife+65 combo+0.04 knifeCrit+0.1
Shadow Assassin|e|knife|knife+65 opener+0.7 cloak+0.6
Blood Knight|e|knife|knife+65 knifeLeech+0.25 knifeArmor+0.1
Glacier Splitter|e|knife|knife+65 freeze+0.5 vsSlow+0.3
Forge Master|e|knife|knife+65 burn+18 vsBurn+0.25
Hurricane Blade|e|knife|knife+55 knifeWave+3 waveSpeed*1.3
Titan Cleaver|e|knife|knife+130 knifeCd*1.15 knifeKb*1.5
Ambidextrous|e|star|knife+45 shotgun+45 sniper+45
Endless Combo|l|fist|combo+0.12
Symphony of Destruction|l|star|combo+0.08 rate*1.5 explode+2
Omnidirectional|l|bounce|bounce+12 bounceDmg+0.4
Quantum Billiards|l|bounce|bounceDmg+1.5 bounce+5 homing+2
Spear of Destiny|l|saw|pierce+12 pierceDmg+0.6 speed*1.5
Inferno Emperor|l|fire|burn+28 vsBurn+0.8
Surface of the Sun|l|fire|burn+24 explode+3 fireTrail+10
Eternal Winter|l|ice|freeze+0.7 vsSlow+0.9
Frozen Throne|l|ice|coldAura+0.5 armor+0.2 freeze+0.3
Gladiator King|l|fist|nearDmg+1.1 maxHp+50
God's Telescope|l|target|farDmg+1.2 headMult+0.5
One Punch|l|skull|opener+1.5
Ambush of the Century|l|skull|opener+1 cloak+1
All In|l|gun|lowAmmo+1.8|Push the chips forward.
Master of Arms|l|star|swapDmg+1.2 knifeSwap*0.4
World Tree|l|shield|kbRes+0.8 maxHp+80 regen+4
Nirvana|l|moon|calmFast+3.5 regen+5
Valkyrie|l|wing|airRate+1 airDmg+0.6 jumps+2
Infinite Money|l|gun|refund+0.45
Ouroboros|l|gun|refund+0.3 echo+0.2|It feeds itself.
Broken Record|l|bullets|echo+0.45
Multiverse|l|bullets|echo+0.3 pellets+3 dmg*0.9
Bloodlust|l|fist|killRage+1.2 killSpeed+0.5
Emperor's Guard|l|shield|killShield+100 armor+0.12
Kingslayer|l|skull|hpDmg+0.09
Plague Bearer|l|skull|hpDmg+0.06 burn+18 freeze+0.3
Leviathan Heart|l|heart|maxHp*2.2
Fountain of Youth|l|heart|regen+14 maxHp+30
Celestial Barrier|l|shield|shield+110
Bullet Time|l|boot|dodge+0.3 rate*1.2
Vengeance Incarnate|l|saw|thorns+1 reflect+0.4
Mach Five|l|boot|move*1.5 sprintDmg+0.4
Escape Velocity|l|rocket|jump*1.5 jumps+4 grav*0.6
Living Statue|l|target|stillDmg+1.6 armor+0.1
Undying Rage|l|fist|berserk+1.4 extraLife+1
Hornet Queen|l|homing|homing+6 pellets+7 size*0.6 dmg*0.6
Cruise Missiles|l|homing|homing+7 explode+5 speed*0.8 dmg*1.2
World War Won|l|bomb|explode+8 dmg*1.2
Chain of Command|l|bolt|chain+7
Lightning Emperor|l|bolt|chain+4 thunder+80 crit+0.15
Bullet Printer 3000|l|gun|rate*2.6 mag+30 dmg*0.8
Collapsed Star|l|bullet|dmg*2.4 speed*0.85
Sledge of Creation|l|fist|dmg*2.1 kb*2.2
Thousand Needles|l|bullets|pellets+10 size*0.5 dmg*0.6
Cambrian Explosion|l|split|split+14 homing+2
Ammo Dimension|l|gun|mag+500 reload*0.8
Loaded Universe|l|dice|luck+0.55 critMult+0.5
Certain Death|l|star|crit+0.5 critMult+0.8
Decapitator|l|target|headMult+1.8
Nosferatu's Heir|l|heart|lifesteal+0.35 maxHp+30
Ghost Protocol|l|ghost|cloak+2 opener+0.6 move*1.15
Ninth Planet|l|orbit|orbit+8
Fifth Horseman|l|star|bigShot+5.5
Snowball Avalanche|l|fist|momentum+0.18
Merciless|l|skull|execute+0.3 crit+0.1
Big Laser in the Sky|l|star|strike+140
Black Friday|l|vortex|hole+0.9 kb*1.5|Everyone, one door.
Minefield Mogul|l|bomb|mine+5 explode+3 reload*0.7
Legend of the Blade|l|knife|knife+140 knifeCd*0.75 combo+0.05
Tsunami Edge|l|knife|knife+90 knifeWave+4 waveSize*1.4
Heartless|l|knife|knife+120 hpDmg+0.06
Midnight Duel|l|knife|knife+110 opener+1 knifeCrit+0.2
Complete Arsenal|l|star|knife+80 shotgun+80 sniper+80
Perfect Run|m|fist|combo+0.2 crit+0.2
Ricochet Singularity|m|bounce|bounce+15 bounceDmg+1 hole+0.6
Heat Death|m|fire|burn+45 vsBurn+1.5 fireTrail+15
Entropy|m|ice|freeze+0.8 vsSlow+1.5 coldAura+0.5
Beyond the Horizon|m|target|farDmg+2 speed*1.8 pierce+5
Fists of the Titan|m|fist|nearDmg+2 kb*2 armor+0.15
The First Shot|m|skull|opener+2.5
Master of All Weapons|m|star|swapDmg+2 knife+90 shotgun+90 sniper+90
Eternal Magazine|m|gun|refund+0.7 rate*1.8|Reload? Never heard of it.
Endless Echo|m|bullets|echo+0.8
Warbringer|m|fist|killRage+2 killSpeed+0.8 killShield+80
God Eater|m|skull|hpDmg+0.15 lifesteal+0.15
Soul Fortress|m|heart|extraLife+3 armor+0.15
Heart of the Mountain|m|heart|maxHp*2.8 kbRes+0.8 regen+8
Invisible King|m|ghost|cloak+3 opener+1.2 move*1.3
Seraph|m|wing|airRate+1.6 airDmg+1.2 jumps+6 glide+1
Trillion Volts|m|bolt|chain+10 thunder+120 crit+0.25
Weight of the World|m|bullet|dmg*3.4 rate*0.9
Milky Way|m|orbit|orbit+12 regen+6
Rain From Heaven|m|star|strike+220 thunder+60
Total Collapse|m|vortex|hole+1.6 killHole+1
Big Crunch|m|bomb|explode+12 hole+0.4 dmg*1.4
Army of One|m|gun|pellets+8 rate*1.6 dmg*0.85
Unbroken|m|shield|armor+0.4 shield+120 kbRes+0.5
Blade of Infinity|m|knife|knife+260 knifeRange*1.4 combo+0.1
`.trim().split('\n');

const pct = (v) => Math.round(Math.abs(v) * 100) + '%';
const r1 = (v) => +(+v).toFixed(1);
const S = (n, w) => n + ' ' + w + (Math.abs(n) === 1 ? '' : 's');
// "+20% x" / "-20% x" for a multiplier or an added fraction
const MUL = (t) => (op, v) => (op === '*' ? (v < 1 ? '-' + pct(1 - v) : '+' + pct(v - 1)) : (v < 0 ? '-' : '+') + pct(v)) + ' ' + t;
const ADD = (t) => (op, v) => (op === '*' ? MUL(t)(op, v) : (v < 0 ? '-' : '+') + r1(Math.abs(v)) + ' ' + t);
const LEV = (levels) => (op, v) => { let s = levels[0][1]; for (const [m, t] of levels) if (v >= m) s = t; return s; };
// how each stat reads on a card
const TEXT = {
  dmg: MUL('damage'), rate: MUL('fire rate'), speed: MUL('bullet speed'), size: MUL('bullet size'), life: MUL('range'),
  spread: (op, v) => (op === '*' ? '-' + pct(1 - v) + ' spread' : 'a bit more spread'),
  pellets: (op, v) => '+' + S(v, 'bullet') + ' per shot', mag: ADD('magazine'), reload: (op, v) => (v < 1 ? pct(1 - v) + ' faster reload' : pct(v - 1) + ' slower reload'),
  kb: (op, v) => (v < 0 ? 'bullets pull enemies toward you' : MUL('knockback')(op, v)),
  bounce: (op, v) => '+' + S(v, 'bounce'), pierce: (op, v) => 'bullets go through ' + (v === 1 ? '1 more enemy' : v + ' more enemies'),
  homing: LEV([[0, 'slight homing'], [1.2, 'light homing'], [2, 'homing bullets'], [3.5, 'strong homing'], [6, 'extreme homing']]),
  explode: LEV([[0, 'small explosions on hit'], [2, 'explosions on hit'], [3, 'big explosions on hit'], [5, 'huge explosions on hit'], [8, 'gigantic explosions on hit']]),
  split: (op, v) => 'bullets split into ' + v + ' on hit', cluster: (op, v) => 'bullets burst into ' + v + ' minis at the end of their range',
  chain: (op, v) => 'hits chain lightning to ' + (v === 1 ? '1 enemy' : v + ' enemies'), burn: (op, v) => 'burns for ' + v + ' damage per second',
  freeze: (op, v) => 'hits slow by ' + pct(v), lifesteal: (op, v) => 'heal ' + pct(v) + ' of the damage you deal', crit: MUL('crit chance'), critMult: MUL('crit damage'), headMult: MUL('headshot damage'),
  bgrav: (op, v) => (v > 0 ? 'bullets drop' : 'bullets float upward'), wave: () => 'wobbly bullets', accel: () => 'bullets speed up in flight', grow: () => 'bullets grow in flight',
  hole: (op, v) => (v < 0.7 ? 'small black holes on hit' : v < 1.2 ? 'black holes on hit' : 'giant black holes on hit'), recoil: () => 'every shot pushes you back', sticky: () => 'bullets stick, then explode',
  move: MUL('move speed'), jump: MUL('jump height'), jumps: (op, v) => '+' + S(v, 'air jump'), maxHp: ADD('max HP'), regen: (op, v) => 'regenerate ' + v + ' HP per second',
  stam: ADD('stamina'), stamRegen: MUL('stamina recovery'), sprintCost: (op, v) => (v < 1 ? 'running costs ' + pct(1 - v) + ' less stamina' : 'running costs ' + pct(v - 1) + ' more stamina'), sprintMult: MUL('running speed'),
  grav: (op, v) => pct(Math.abs(1 - v)) + (v < 1 ? ' lower' : ' higher') + ' gravity', dash: (op, v) => (v === 1 ? 'dash (E)' : 'dash (E) with a much shorter cooldown'), throwN: (op, v) => 'throw your gun (Q): it bursts into ' + v + ' bullets', throwCd: (op, v) => pct(1 - v) + ' shorter throw cooldown',
  armor: (op, v) => (v < 0 ? 'take ' + pct(v) + ' more damage' : 'take ' + pct(v) + ' less damage'), thorns: (op, v) => 'attackers take ' + pct(v) + ' of the damage', reflect: (op, v) => 'reflect ' + pct(v) + ' of incoming damage',
  scale: (op, v) => 'you are ' + pct(Math.abs(1 - v)) + (v < 1 ? ' smaller' : ' bigger'), orbit: (op, v) => '+' + S(v, 'orb') + ' circling you', luck: (op, v) => pct(v) + ' chance to fire 4 bonus bullets',
  rainbow: () => 'rainbow bullets', confetti: () => 'confetti on hit', ghost: () => 'bullets pass through walls', back: (op, v) => 'also fires ' + S(v, 'bullet') + ' backwards', fan: () => 'bullets fly in a fan',
  glide: () => 'glide (hold Space)', slam: (op, v) => 'ground pound (C)' + (v > 1 ? ', extra strong' : ''), airDmg: MUL('damage in the air'), berserk: MUL('damage below 40% HP'), sprintDmg: MUL('damage while running'), stillDmg: MUL('damage while standing still'),
  lastShot: MUL('damage on the last bullet of the magazine'), firstShot: MUL('damage on the first bullet of the magazine'), stamOnHit: (op, v) => 'hits give ' + v + ' stamina', hpOnHit: (op, v) => 'hits heal ' + v + ' HP', reloadNova: (op, v) => 'reloading fires a ring of ' + v + ' bullets',
  mine: (op, v) => 'reloading drops ' + S(v, 'mine'), shield: (op, v) => '+' + v + ' shield that recharges', dodge: (op, v) => pct(v) + ' chance to dodge a hit', momentum: MUL('damage per kill this life'), adrenaline: (op, v) => 'hits make you ' + pct(v) + ' faster',
  stomp: (op, v) => 'jumping on heads deals ' + v + ' damage', jumpBoom: (op, v) => 'air jumps send out a ' + v + ' damage shockwave', dashHit: (op, v) => 'dashing into enemies deals ' + v + ' damage', coldAura: (op, v) => 'enemies near you are ' + pct(v) + ' slower',
  fireTrail: (op, v) => 'leave a burning trail (' + v + ' damage per second)', bigShot: (op, v) => 'every 5th shot is huge and deals +' + pct(v) + ' damage', execute: (op, v) => 'hits finish off enemies below ' + pct(v) + ' HP', thunder: (op, v) => 'crits call down lightning for ' + v + ' damage',
  cloak: (op, v) => 'stand still' + (v >= 1 ? ' briefly' : '') + ' to turn invisible', killReload: () => 'kills reload your gun', killHole: () => 'kills open a black hole', strike: (op, v) => 'an orbital laser hits the nearest enemy for ' + v + ' every 6 s', extraLife: (op, v) => '+' + (v === 1 ? '1 extra life' : v + ' extra lives'),
  // knife
  knife: (op, v) => 'knife +' + v + ' damage', knifeKb: (op, v) => (v < 0 ? 'knife hits pull enemies in' : MUL('knife knockback')(op, v)), knifeCd: (op, v) => 'knife swings ' + pct(1 - v) + (v < 1 ? ' faster' : ' slower'), knifeRange: MUL('knife reach'), knifeSwap: (op, v) => 'switch weapons ' + pct(1 - v) + ' faster',
  knifeSpd: MUL('speed with the knife out'), knifeWave: (op, v) => '+' + S(v, 'slash wave') + ' per swing', knifeCrit: MUL('knife crit chance'), knifeLeech: (op, v) => 'knife hits heal ' + pct(v) + ' of the damage', knifeArmor: (op, v) => 'take ' + pct(v) + ' less damage with the knife out',
  waveDmg: MUL('slash wave damage'), waveSize: MUL('slash wave size'), waveSpeed: MUL('slash wave speed'),
  // shotgun
  shotgun: (op, v) => 'shotgun +' + v + ' damage', sgRate: MUL('shotgun fire rate'), sgReload: (op, v) => (v < 1 ? pct(1 - v) + ' faster' : pct(v - 1) + ' slower') + ' shotgun reload', sgMag: (op, v) => (v < 0 ? '-' : '+') + S(Math.abs(v), 'shell'), sgPellets: (op, v) => '+' + S(v, 'pellet') + ' per blast',
  sgSpread: (op, v) => (v < 1 ? pct(1 - v) + ' tighter' : pct(v - 1) + ' wider') + ' blast', sgKb: MUL('shotgun knockback'), sgRange: MUL('shotgun range'), sgSpd: MUL('speed with the shotgun out'), sgArmor: (op, v) => 'take ' + pct(v) + ' less damage with the shotgun out', sgLeech: (op, v) => 'shotgun hits heal ' + pct(v) + ' of the damage',
  // sniper
  sniper: (op, v) => 'sniper +' + v + ' damage', snRate: MUL('sniper fire rate'), snReload: (op, v) => pct(1 - v) + ' faster sniper reload', snMag: (op, v) => '+' + S(v, 'sniper round'), snHead: MUL('sniper headshot damage'), snPierce: (op, v) => 'sniper shots go through ' + (v === 1 ? '1 more enemy' : v + ' more enemies'),
  snSpeed: MUL('sniper bullet speed'), snCrit: MUL('sniper crit chance'), snSpd: MUL('speed with the sniper out'), snLeech: (op, v) => 'sniper hits heal ' + pct(v) + ' of the damage', snSteady: (op, v) => pct(1 - v) + ' steadier sniper shots without zoom', snCharge: MUL('sniper damage while zoomed in'),
  // new mechanics
  combo: (op, v) => '+' + r1(v * 100) + '% damage per hit in a row (up to 10 hits)', bounceDmg: MUL('damage per bounce'), pierceDmg: MUL('damage per enemy gone through'), vsBurn: MUL('damage to burning enemies'), vsSlow: MUL('damage to slowed enemies'),
  hpDmg: (op, v) => 'hits also deal ' + r1(v * 100) + "% of the enemy's current HP", nearDmg: MUL('damage within 10 m'), farDmg: MUL('damage beyond 35 m'), killSpeed: (op, v) => '+' + pct(v) + ' speed for 5 s after a kill', killRage: (op, v) => '+' + pct(v) + ' fire rate for 5 s after a kill',
  killShield: (op, v) => 'kills give ' + v + ' shield', echo: (op, v) => r1(v * 100) + '% chance to fire a shot twice', refund: (op, v) => pct(v) + ' chance that a hit gives the bullet back', opener: MUL('damage to enemies at full health'), lowAmmo: (op, v) => 'up to +' + pct(v) + ' damage as the magazine runs out',
  swapDmg: (op, v) => '+' + pct(v) + ' damage for 3 s after switching weapons', kbRes: (op, v) => (v < 0 ? pct(v) + ' more' : pct(v) + ' less') + ' knockback on you', calmFast: (op, v) => 'heal back to full ' + v + ' s sooner', airRate: MUL('fire rate in the air'),
  expireBoom: () => 'bullets explode at the end of their range',
};
export function describe(mods) {
  const parts = mods.map(([k, op, v]) => { if (!TEXT[k]) throw new Error('no text for ' + k); return TEXT[k](op, v); });
  const s = parts.join(', ');
  return s[0].toUpperCase() + s.slice(1);
}
export const ROWS2 = [...LIST, ...MORE].map((l) => { const [n, r, i, m, f] = l.split('|'); return [n, r, i, f || '', m]; });
