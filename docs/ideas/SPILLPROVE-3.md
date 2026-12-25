# Playable 3: the place that grows (binding brief)

Newest owner feedback: playable 2 was **too boring**. Molten Mill starts with one simple furnace, and that furnace is replaced by a bigger and better one again and again while everything grows out from it. Playable 2 had a fire that stayed a fire. This one is about growth. If anything here conflicts with older documents, this wins.

## The one idea
One plot, one place. A person helps people at a fire. The fire gets a hut around it. The hut is torn down for a house, the house for a bigger one, more houses with other treatments come up beside it, and they grow together into one hospital. The player always sees: *this used to be a fire.*

## Rhythm (the same as Molten Mill)
do it by hand -> hire someone for it -> better equipment -> the red bottleneck moves -> fix it -> save for the NEXT BUILDING -> big scene -> new work by hand -> ...

- Each building stage gives one new job to do by hand, and a hire that takes it over.
- Exactly one next building at a time, on its own large pad, always visible, with a progress bar in the goal line.
- **Every purchase changes something you can see**: a person, a bed, a shelf, a machine, a lamp, a floor, a wall. No purchase is only a number.
- **Equipment comes in generations at the same spot**, and the old one is visibly swapped out.
- Money comes in as piles you sweep up by walking through them, and helpers can later collect.
- Bottleneck shown in red as in Molten Mill. Few words on screen.

## Pace (measured in game time, normal bot)
| | Target |
|---|---|
| First purchase | under 20 s |
| Hut stands | 1:15-2:00 |
| Something affordable or nearly so | always: never over 25 s without a purchase in the first 10 min, never over 40 s later |
| New building stage | about every 2.5-4 min |
| Whole test | 25-30 min, at least 70 purchases, 8 stages |
| Income | at least x4 per stage, so numbers climb fast |
Player walks briskly. Work animations are short. Something always moves.

## The ladder (examples, facts checked against docs/atlas; plan agent may improve contents, not order or footprints)
Footprint in metres, width x depth, of the main building. Its centre is the fire's spot and never moves. The world is 60 x 44 m, centre (30, 22). x goes right, y towards the viewer.

| # | id | Stage | Footprint | The heart (where the fire was) | Feels like |
|---|---|---|---|---|---|
| 0 | fire | Open fire | none | camp fire with a pot | one person, a few mats |
| 1 | hut | Hut | 9 x 7 | hearth under a smoke hole | clay and thatch, 2 beds |
| 2 | house | House | 13 x 10 | brick oven | mud brick, 4 beds, first separate room |
| 3 | hall | Long hall | 18 x 12 | big fireplace with kettles | timber and stone, rows of beds, herb garden |
| 4 | cloister | Hall with side houses | 22 x 14 | kitchen and still | stone arches; 2 side houses with own treatments stand free beside it |
| 5 | infirmary | Infirmary | 28 x 16 | cast-iron stove | brick, tall windows; more side houses |
| 6 | hospital | Hospital | 36 x 20 | boiler room, clean steam | the side houses are joined by corridors into ONE building, second floor, sign, ambulance wagon |
| 7 | modern | Big hospital | 46 x 26 | power and control room | electric light, lift, machines in every room, several floors, vehicles |

After stage 7 comes a short end scene: camera pulls out, then the growth is replayed from the fire to now in about 10 s. End card. No hint of what comes next (the full game goes on to a mega centre, visitors from space and a ship; do not show it).

Side treatments (own small house first, later a department in the big building). Pick 5-6 with good, visible equipment generations. Teeth, eyes, births, bones, medicine making, washing/hygiene, operations and mind are candidates. **The owner's own words are examples, never a checklist.** Real mistakes and discoveries may show up as the reason for an upgrade (for example washing hands), in one short line.

## How it looks
- Same drawn style and people as playable 2, which he did not complain about, but **buildings are the star**.
- Cutaway like Molten Mill: floor, back wall and side walls, low front edge, so all work is visible inside. From stage 4 the back wall rises with upper floors, roofs, chimneys, windows with light and people moving in them. The size must be obvious at a glance.
- **Building scene, 4-5 s**: people step back, old walls come down with dust, frame goes up, walls, roof line, light comes on, people cheer. Equipment swaps: 0.6 s pop with dust and sparkle.
- Ground, road, trees and surroundings change with the stage. Clothes too.
- Camera stays like Molten Mill's. Default zoom may widen a little per stage. At each new stage it pulls back to show the whole building and then returns.

## Controls
Exactly as playable 2 after its test round (tap to walk, swipe with glide, pinch, portrait bubble at the edge brings the camera back, pads as in Molten Mill). Reuse that code. Fix: swipes that start on a button or card should move the world; phone held sideways should be usable.

## Choices
Production routes as in Molten Mill are still in, but **secondary**: 3-4 switches in the whole test, unlocked by equipment, changeable at any time, on a walk-on switch and in the menu. No forced choice cards that stop the game.

## Map
Keep `Your road`: only what has been built. Small part of the game.

## Must have
One self-contained HTML file (`prototype/play3/index.html`), no network, saving that survives reload, damaged save handled, away income with `While you were away: +N`, sound toggle, restart, `Skip ahead` to each stage, works at 360x640 and 390x844, 320 wide without overlap. Own save key. At least 50 fps goal on a mid phone: cache buildings as sprites, step down detail automatically.

## Never
No red cross or crescent or similar emblem, no gore, no death, no health advice, no Molten Mill source or art copied (reading it is fine), nothing that names what is coming beyond the one next purchase. Game text in simple English. Public repo: no names, keys or personal data, no model names.
