# Playable 4: contract for stages 8-11 (rules, art, engine)

Owner: the rules agent (`40-data.js`, `41-sim.js`, `bot.mjs`). Numbers here are the same as in `40-data.js`; if they ever differ, **the data wins**. Metres, x right, y towards the viewer, fire at (30,22). Coordinates may be negative.

## 1. The idea in one picture
The old hospital (stage 7, x 7..53, y 9..35) **stays exactly where it is, room by room**. Each new building adds a ring round it, like the rings of a tree, so the player always finds the way. Only its outer wall goes: it becomes an open hall, the rooms keep their walls.

| Stage | id | Name | Footprint x | y | Door | New wing (where) | Road y | `bounds` x0,y0,x1,y1 |
|---|---|---|---|---|---|---|---|---|
| 8 | centre | Health centre | -2..62 | 2..42 | 30,42 | `centre`: strip x -2..7 (left) | 45.2..50.1 | -9,-5,69,51 |
| 9 | district | Health district | -12..72 | -5..49 | 30,49 | `district`: strip x 62..72 (right) + front right | 52.2..57.1 | -19,-12,79,58 |
| 10 | city | Health city | -22..82 | -12..56 | 30,56 | `city`: strip x -22..-12 (left) + x -12..-2 | 59.2..64.1 | -29,-19,89,65 |
| 11 | mega | The mega centre | -32..92 | -20..64 | 30,64 | `mega`: front hall y 50..64 | 67.2..72.1 | -39,-27,99,73 |

- **Everything north of y = 9 inside the walls is never walked on** (stage 8: y 2..9, stage 11: y -20..9). That is the skyline: winter gardens, towers, light bridges, one more row of towers for each stage. They can be as tall as you like, they hide nothing.
- **Streets** (always free, no walls or things): `A` y 15.2..17.4, `B` y 23.6..26, `C` the glass street y 35..37.4 and what is free of it down to the front, and the avenue x 26..34 from C to the door. All room doors open onto A or B (in the front hall onto y 57..64).
- Stage 0-7 are unchanged, bounds 0,0,60,44.
- Outer wall: `x0 = 30-w/2` ..., as before. In the way: outer wall, room walls, equipment, beds, `decor` boxes, lifts, `decor` north strip (added by the rules).

## 2. New fields in `STAGES[n]` (n 8..11; 0..7 have `bounds` too)
- `bounds [x0,y0,x1,y1]` size of the world. `road [y0,y1]` the busy road.
- `rooms[].wing` id of the wing. `rooms` hold ALL rooms of the stage, core too. `open:1` = floor only.
- `decor [{ id, kind, n, x, y, w, d }]` solid places nobody walks in (top left). kind: `grove` indoor trees, `pond` water with stones, `cafe` tables and plants, `homes` low house fronts with doors, windows, balconies, `play` soft climbing hill, `books` library shelves. Put ambient people only INSIDE a decor box, sitting or standing on its floor.
- `metro [[x,y]]` as in stage 7: where people come and go. From stage 8 they are **indoor glass lifts** to the underground (2.6 m wide, doors at the front edge y-.25). Each department uses the nearest. In the outer world nothing else is needed; ambient walkers in the street are welcome.
- `heads { wing: [x,y] }` desk of the hired head of a wing, `tower [x,y]` the coin tower (money of wings with a head comes here; pile lies at x, y+.9).
- `pads`, `spots`, `q`, `coins`, `drop`, `staff`, `sw` as before.

### Rooms added (x, y = top left; w x d; door)
| St | Room | x,y | w x d | Door | Notes |
|---|---|---|---|---|---|
| 8 | home | -2,9 | 9 x 6.2 | 2.5,15.2 | winter garden seen through its back windows |
| 8 | school | -2,17.4 | 9 x 6.2 | 2.5,23.6 | blackboard / light board on the back wall, diplomas |
| 8 | pool | -2,26 | 9 x 9 | open | light tiles, plants |
| 8 | sun ward | 53,26 | 9 x 9 | open, id `sunward` | 4 more beds; from stage 11 also 53,9 9 x 14.6 id `sunward2` 8 more |
| 9 | kids | 62,9 | 10 x 6.2 | 67,15.2 | painted walls, low windows |
| 9 | vaccine | 62,17.4 | 10 x 6.2 | 67,23.6 | the lab tower rises behind (north strip, x 62..72) |
| 9 | lab | 62,26 | 10 x 9 | open | makes vaccine |
| 9 | rounds | 54,42.4 | 18 x 6.4 | open | vehicle hall; tunnel house at x 69..72 |
| 10 | limbs | -22,9 | 10 x 6.2 | -17,15.2 | workshop, limbs hanging in a row |
| 10 | organs | -22,17.4 | 10 x 6.2 | -17,23.6 | bright theatre |
| 10 | vats | -22,26 | 10 x 9 | open | organ garden: makes organs |
| 10 | sleep | -12,9 | 10 x 6.2 | -7,15.2 | dim, blue; replaces decor `glasshouse` |
| 11 | micro | 3.5,50 | 14 x 7 | 10.5,57 | dark blue with tiny lights |
| 11 | town | 33,50 | 14 x 7 | 40,57 | the whole back wall is a picture of the town |
| 11 | memory | 50,50 | 12 x 7 | 56,57 | warm, tree of light |

Lifts (`metro`) added: 8: 2.5,38.4 (left), 60.4,37 (right). 9: 67,37.4. 10: -17,38 and -7,37.4. 11: 10.5,62.6 and 56,62.6 (front hall). The two of stage 7 (21.4,36.4 and 35.6,36.4) stay.
The rescue vehicle stands outside the front wall at 43.6, front+1.9, gate in the wall at x 49.75 (stage 11: 48.5).

## 3. New kinds of purchase (`BUYS[].kind`)
| kind | what | What must be SEEN |
|---|---|---|
| `badge` | `carer`, `healer`, `walker`, `all` | 1-2 of them sit in the school for `S.cls.T` s (`S.cls = { what, who, t, T }`, t counts up), then walk out with a round **gold badge on the chest**, a fresh uniform detail, and work faster. `badgeOf(who)` = 0, 1, 2 (2: badge with a ribbon) |
| `ride` | generation 1..4 | see 5 |
| `head` | wing id | a person with a tablet at a small round desk at `heads[wing]`; board with small lights. From now the wing gets its goods by itself and its money flies to the coin tower. First one also raises the tower: a glass column 2.4 m tall that fills with coins (full = pile above the price of the cheapest pad) |
| `drones` | 1 | small white drones with a box fly from lab, wash and pot to where it is missing: event `drone {from,to,g}` |
| `bots` | 1 | the carriers become friendly rounded robots with a shelf (role `carry` workers), faster, taller load |
| `great` | 1 | the last purchase: the Great Heart. A tall ring machine of glass and gold rises AROUND the fire (inside the heart box x 25.65..34.35, y 21.2..23.1); rings turn, light runs from it through all streets |

## 4. New departments (each looks different from all others)
`time` and `pay` are in `CARE`. Room set as before (`roomSet`).

| id | Comes for | What you SEE |
|---|---|---|
| home | `chair` old people | old people in good chairs by the garden windows; someone brings a cup, they talk, plant flowers, laugh. A home, not a ward |
| pool | `walk` stiff people | they walk in warm water, water moves round the waist, a trainer waves them on |
| school | `book` students in staff clothes | teacher points at the board; students write, later practise on a doll; they leave with a gold badge (`w.badge = 1`) |
| kids | `bear` children | bright, low; healer kneels and listens to a teddy first |
| vaccine | `shield` everybody | the fastest line of all: sleeve up, one second, plaster, next |
| rounds | nobody comes | clinic buses are packed, drive into the tunnel, come back. Three destinations by turns: `Prison clinic`, `Ship in the harbour`, `Far village` (`m.dest` 0,1,2). Same care for everyone |
| organs | `heart` | asleep under a clean blanket; a glass ball with a small glowing heart is carried in, lights turn green. No blood |
| limbs | `leg` | someone comes on a crutch, gets a new leg or arm, and walks out easily |
| sleep | `moon` | people sleep in round nests, breathing slowly, soft music, dim light |
| micro | `dots` | thousands of tiny lights swirl round a calm person and settle |
| town | nobody comes | operators before a wall-high town at night; a house blinks coral, they help from afar, it turns gold |
| memory | `photo` old people, pairs | under a tree of light; pictures of their life float down as warm squares |

Makers (like `wash`): `lab` -> good `vac` (small cool box, mint lid), `vats` -> good `organ` (glass ball with a coral light). School, lab and vats have a production switch (`sw`).

## 5. Rides: moving floors, then the indoor train
`RIDES[gen] = { kind: 'floor'|'train', n, lines: [{ id, pts: [[x,y]...], stops: [[x,y]...] }] }`. Bought generation: `S.c.ride` (0 none). Tap-to-walk, staff and carriers use them by themselves when it is quicker.
| gen | Bought in | Kind | Where |
|---|---|---|---|
| 1 | 8 | floor | street B: x -1..19.5 and x 40.5..61, y 24.8 |
| 2 | 9 | floor | street B: x -11..19.5 and x 40.5..71 |
| 3 | 10 | train | one line: -21,24.8 > 21.6,24.8 > 21.6,16.3 > 38.6,16.3 > 38.6,24.8 > 81,24.8 (up and over behind the fire) |
| 4 | 11 | train | the same out to x -30 and 90, and a branch 19,24.8 > 19,60.5 > 58,60.5 to the front hall |

- Two lanes, one each way, always on the right-hand side: lane middle .5 m from the line, .9 m wide. Floors: dark belt, light arrows moving. Train: two flush light rails in the floor, low platform dots at `stops`; it never blocks anybody.
- Whoever rides has `e.ride = { gen, kind, dx, dy }` (direction), otherwise `null`. On a floor: draw them standing (`idle`), gliding. On a train: draw a small open car round them (2 m long, two seats, wood and glass) and the person sitting. Empty cars standing at the stops and one passing now and then are art only.

## 6. Equipment, one row for each station x generation
Size = width x height in metres of one unit. "p:" patient pose, "s:" staff pose and tool. Exact offsets in `EQUSE` (room for each thing: `EQW` in `41-sim.js`); loops in `EQLOOP`. New pose `tread`: walking on the spot, driven by time (n 8, t 1). New tools: `tablet`, `teddy`. Generations are index numbers in `GENS`.

### Stage 8, today: white, pale wood, glass, plants
| Station gen | Name | Size | Draw | p / s |
|---|---|---|---|---|
| home 0 | Good chairs | 1.1x1.2, 3 units | high-backed armchair in soft green, round side table with a cup and a plant | p: chair / s: tend, cup |
| home 1 | Garden room | 1.9x1.3, 3 | the chair before a raised wooden flower box; flowers nod when touched | p: leanin / s: tend, jug |
| pool 0 | Training pool | 3.4x1.0, 2 | raised basin with blue water, steel rails, steps; `front` = water and near edge to the waist | p: tread, lift -10 / s: point (behind) |
| pool 1 | Water runway | 2.3x1.7, 3 | glass tank with a belt under water, small screen; `front` = glass and water | p: tread / s: press |
| school 0 | Classroom | 1.2x1, 3 | small desk and chair, notebook, bag | p: write, pad / s: one, point, pointer |
| school 1 | Practice dolls | 2.2x1.1, 2 | a bed with a plain cloth-coloured practice doll and a monitor | p: tend (standing at the left) / s: one, point |
| ward 8 | Turning beds | as ward 7 | pale wood ends, soft air mattress that swells slowly in waves, small screen on an arm | p: lie / s: tend |
| teeth 5 | Tooth scanner and mill | 2x1.7, 2 | chair 4 in white and mint, screen with a turning tooth, small glass box where a tooth is cut | p: recline, ah / s: scope |
| scan 2 | Open scanner | 3.7x1.8, 1 | two big round plates above and below, open on all sides, sky picture on the upper one | p: lie / s: press |
| wash 5 | Washing tunnel | 3x1.6, 1 | long steel machine, baskets go in left and come out clean right, round windows with foam | s: press |
| rescue 3 | Electric ambulance | 3.4x1.7 | white, coral line, big windows, soft light under it; the table: `stretcher` 3, wide and calm | p: lie / s: bandage |

### Stage 9, the 2030s: wood, glass, mint light, solar roofs
| Station gen | Name | Size | Draw | p / s |
|---|---|---|---|---|
| kids 0 | Play corner | 1.2x.9, 3 | a round soft stool like a mushroom, blocks, a teddy on a small stool | p: chair / s: kneel, teddy |
| kids 1 | Boat beds | 2.1x1.5, 3 | a small wooden boat as a bed, sail as lamp, rocks slowly; `front` = side of the boat and blanket | p: lie / s: tend, cup |
| vaccine 0 | Vaccine chairs | 1.2x1.2, 3 | mint chair with arm rest, cool box on wheels | p: chair / s: reach, needle |
| vaccine 1 | Quick gates | 1.3x2.1, 4 | slim wooden arch, light runs down when somebody stands in it, small arm touches the sleeve; `front` = near post | p: idle / s: two for all, press |
| lab 0 | Lab bench | 2.8x1.5, 1 | long bench, microscope, racks of small bottles, a slow shaker | s: lookin (behind) |
| lab 1 | Vaccine printer | 3x2, 1 | three glass columns that bubble mint, bottles roll out on a small belt | s: press |
| rounds 0 | Clinic buses | 3.4x1.8, 2 | rounded bus, side door open with shelves inside while packed; one road colour each | s: press at the back door |
| rounds 1 | Clinic drones | 2.4x1.3, 3 | big quiet drone with four covered rotors on a round pad; bag hangs under | s: press |
| medicine 5 | Medicine printer | 2x1.8 | white cabinet with a window; a print head lays small coloured pills in rows | - |
| eyes 5 | Printed eye window | 2x1.7, 2 | bed, slim arm with a ring of light, a clear lens floats on a plate | p: lie / s: press |
| bones 4 | Bone printer | 2x1.7, 2 | table with an arch; an arm builds a white lattice bone in light | p: lie / s: press |
| wash 6 | Germ light | 2.8x1.9, 1 | glass closet, violet light sweeps over linen and tools, door slides | s: press |

### Stage 10, later: living walls, light bridges, coral and glass
| Station gen | Name | Size | Draw | p / s |
|---|---|---|---|---|
| vats 0 | Organ garden | 3.4x1.8, 1 | row of four glass jars among leaves; in each a small coral light that grows and pulses (simple heart and bean shapes, no flesh) | s: press |
| vats 1 | Organ trees | 3.4x2.4, 1 | two white trees with glass balls as fruit, light climbs the stems | s: press |
| organs 0 | Swap table | 2.1x1.8, 2 | wide table with a clear hood, ball of glass on an arm, small panel coral to green; `front` = blanket and hood edge | p: lie, sleep / s: needle (behind) |
| limbs 0 | Fitting chair | 1.8x1.4, 2 | leather chair, bench with tools, finished legs and arms on a stand | p: chair / s: kneel, splint |
| limbs 1 | Limb printer | 2x1.8, 2 | chair beside a ring that prints a leg line by line, in the colours the person chose | p: chair / s: press |
| sleep 0 | Sleep nests | 2.2x1.2, 3 | round woven nest with soft cover, small hanging moon; `front` = cover and rim | p: lie, sleep / s: one, write, tablet |
| sleep 1 | Dream domes | 2.3x1.6, 3 | the nest under a thin glass dome, slow green and violet light in it | p: lie, sleep / s: one, press |
| ward 9 | Floating beds | as ward 7 | no legs: a shell a hand above the floor, light under it, rises and sinks 2 px | p: lie / s: tend |
| teeth 6 | Tooth garden | 2x1.7, 2 | chair 5 and a small glass garden where white teeth grow like buds | p: recline, ah / s: scope |
| birth 5 | Cradle ward | 2x1.7, 2 | round soft bed, a cradle like a leaf that rocks by itself, warm light | p: recline / s: cloth (behind) |
| pool 2 | Walking suits | 1.6x2, 3 | light frame along legs and back, held by a rail above, dots of light at the knees; `front` = frame | p: tread / s: press |
| medicine 6 | Living medicine | 2x2 | tall green glass column with leaves and slow bubbles, drops fall into cups | - |
| school 2 | Light school | 1.7x1.7, 3 | round table with a body of soft blue light above it that turns slowly | p: press (standing) / s: one, point |
| scan 3 | Ring of light | 2.2x1.6, 2 | plain bed; a thin ring of light glides from head to foot and back | p: lie / s: one, press |

### Stage 11: white, gold and deep green under one roof
| Station gen | Name | Size | Draw | p / s |
|---|---|---|---|---|
| micro 0 | Micro medics | 2.2x1.8, 3 | bed inside a wide open ring; hundreds of tiny lights stream round the person | p: lie / s: two, press |
| micro 1 | Light shower | 1.5x2.3, 4 | stand on a round plate, lights fall like snow and settle; `front` = nearest lights | p: idle / s: two, press |
| town 0 | Town desk | 2.4x1.3, 3 | curved desk, seen from behind the operator; the wall shows the town (states below) | s: press, seen from behind |
| town 1 | Town table | 3x1.4, 3 | round table with a small glowing model of streets and houses | s: point (behind) |
| memory 0 | Memory tree | 2.2x2.2, 3 | bench round a tree of light, warm squares float down | p: chair / s: one, play, lute |
| memory 1 | Memory room | 2.6x2.2, 3 | the bench inside a half round of light that shows a meadow, a street, a kitchen by turns | p: leanback / s: one, press |
| ward 10 | Garden beds | as ward 7 | floating shell with a low living hedge as head end, small flowers, warm ring of light | p: lie / s: tend |
| surgery 5 | Solo robot | 2.2x1.9, 2 | four slim arms come down from a round light and work alone; the surgeon watches at a panel | p: lie, sleep / s: press |
| eyes 6 | Sense garden | 2.1x1.5, 2 | soft chair among flowers; shapes of light teach the eyes | p: recline / s: point |
| kids 2 | Story dome | 2x1.8, 3 | half dome like an open egg; animals of light walk round | p: leanback / s: two, press |
| home 2 | Robot helpers | 1.7x1.4, 4 | chair as before, a small round robot rolls up with tea and a blanket | p: chair / s: two, tend, cup |

`rounds` and `town` use `S.dept[k].pl[i]`: `go` = `load` (staff works, `p` 0..1), `out` (away or connected, `p` 0..1), `back` (1.2 s: coming home / house turns gold). Bus: during the first and last 1.2 s of `out` it drives behind the tunnel house (x 69..72, drawn in front) and is hidden in between. Drone: rises straight up through a round roof opening, and comes down.

### Decor boxes (`decor`, solid, x,y top left, w x d)
- 8: sungarden grove 54.6,9.6 4.8x5; lilies pond 54.6,18 4.8x5; cafe 8,37.8 9.5x3.2; flowers grove 42,37.8 5.5x3.2; palms grove 51.8,37.8 6x3.2.
- 9 adds: glasshouse grove -11.4,9.4 8.8x5.2; pond -9.5,17.9 6.9x5.2; orchard grove -9.5,27 6.9x7; market cafe -10,43.4 14x4.4; birches grove 7,43.4 10.5x4.4; birches2 grove 21,43.4 4x4.4; books 36,43.4 11.5x4.4; tunnel 69,42.6 3x6 (the dark mouth the buses drive into).
- 10 adds (glasshouse goes): palmhouse grove 72.6,9.4 8.8x5.2; climb play 72.6,17.9 8.8x5.2; orchard2 grove 72.6,27 8.8x7; homesW -21,41.4 6.5x6.5; homesE 74.4,41.4 7x6.5; mossW grove -20,50.4 16x4.4; cafe2 0,50.4 16x4.4; books2 36,50.4 11.5x4.4; mossE grove 56,50.4 22x4.4.
- 11 adds (sungarden, lilies, cafe2, books2, mossE go): forestW grove -31.4,9.4 8.8x5.2; lakeW pond -31.4,17.9 8.8x5.2; homesW2 -31.4,27 8.8x7; homesW3 -31,41 8.4x8; meadowW grove -31,52 9x9; the same on the right (forestE 82.6,9.4; lakeE 82.6,17.9; homesE2 82.6,27; homesE3 83,41; meadowE 82,52); mossE2 grove 64,50.4 14x4.4; homesS -19,57.6 16x4.4; homesS2 64.5,57.6 14x4.4.
- Also solid: tower 26.6,33; head desks at core 16.6,29.8; centre 5.6,38.4; district 70.6,38.6; city -13,38.6 (1 m wide, the head stands behind it, dy -.35).
- New beds: 55.2/59 at y 28.2, 31.2 (stage 8); 55.2/59 at y 10.7, 13.4, 19.2, 22 (stage 11).

### New pictures for signs
Bubbles (`needS`): chair, walk, book, bear, shield, heart, leg, moon, dots, photo. Goods: vac, organ. Switch pictures (`optS`): school hands / words, lab many / strong, vats quick / slow.

## 7. People
- `CARE[k].who`: which looks come. Old: 1, 7, 12 and NEW 14, 15, 16. Children: 3, 9, 13 and NEW 17, 18. New limbs: NEW 19 (woman, leg), 20 (man, arm): before treatment a crutch / empty sleeve pinned neatly, after (`w.well`) a well-made visible new limb. 21: young person in a wheelchair (rolls when walking, moves over to the equipment). The rules use a number only if `LOOKS[n]` exists. `LOOKN` stays 13 for the old departments.
- Ordinary Nordic mix. **Clothes age 6** (stage 8-9): today's jackets, knitwear, trainers, a little lighter and cleaner. **Age 7** (stage 10-11): the same clothes, softer cuts, one thin line of colour at a hem. No costumes, no silver.
- Staff from stage 8: tunic and trousers in one colour for each wing (core teal, centre sage, district sky blue, city lilac, mega warm white with gold line). Player keeps coral.
- Students (school): staff trousers, own sweater. Heads: jacket and tablet.
- New hires (id: name): homehelper Home helper, trainer Trainer, teacher Teacher, childnurse Children's nurse, vaccinator Vaccinator, labworker Lab worker, roundteam Clinic driver, grower Organ gardener, organdoctor Organ surgeon, limbmaker Limb maker, sleepguide Sleep guide, microguide Micro guide, townteam Town operator, memoryguide Memory guide. Heads: headcore, headcentre, headdistrict, headcity.

## 8. Building scenes (7 s for stages 8-11, `sceneLen(n)`; progress is still `1 - S.scene / RULE.scene`)
From stage 8 on **nobody leaves**: patients, staff and you stay where you are, frozen in the middle of what they do (let them look up and cheer), because the old rooms stay. Only the ring around them is built.

| To | What happens |
|---|---|
| 8 | two cranes; glass walls of the new street are lowered in, old outer wall sinks, trees are lifted in, sun runs along the roof |
| 9 | the whole children's house and lab tower arrive hanging from four cranes and click in on the right; solar roofs unfold |
| 10 | light bridges reach across from tower to tower, leaves run up the walls, train rails light up from left to right |
| 11 | one enormous roof of ribs closes from both sides over everything; dusk for a second; lights run down every street from the fire outward |

Surroundings: 8 park and bus stop, 9 bicycles, trees, electric buses, harbour far behind, 10 green city roofs, quiet cars, 11 the town leans on the building: parks and houses close round it. Never space, ships in the sky or strange beings.

## 9. Rules the engine needs
- `VIEW = [x0,y0,x1,y1]` (metres) is set by the drawing each frame. From stage 8, a department with staff whose room is more than 5 m outside `VIEW` is counted together: `S.dept[k].far = 1`, its people leave `S.people`. When it comes near again it is filled at once with people already lying, sitting and queueing. `VIEW = null` (default, tests): everything in detail.
- Save key and format unchanged (`v: 3`). A finished 3b save loads with `ended = 0` and the pad `Health centre` waiting.
- `jumpTo(n)` n 0..11 = start of stage n, `jumpTo(12)` = nearly done (was 8). `LAST = 11`.
- `crewStep` in `50-draw.js`: from stage 8 new people should come out of the nearest lift, not from y 42.4; during a scene to stage 8+ they stay. `on` (somebody works) for `lab` and `vats` is `S.mk[k].busy`, for `rounds` and `town` `m.working` (there is no `m.who`).
- `S.dept[k].pl` may be shorter than before after a purchase; `useOf`, `staffAt` give the answer as always. `lab` and `vats` have no `S.dept`.
- Skip ahead: buttons for 12 stages and `End` = `jumpTo(LAST + 1)`; the old `8` now means the start of stage 8.
- `S.hint`, goals, pads: unchanged. New events: `drone`, `made {k,g}`, `badge`, `goOut {k,i,dest}`, `cameBack {k,i,dest,x,y}`. A counted wing sends no `pay` or `better`.
- `great` shows its pad only when everything else is bought. `BUYS` for `ride`, `head`, `badge`, `drones`, `bots`, `great` need a pad icon.
- Numbers reach billions: the money text needs `B` and `T`.

## Appendix: every purchase of stages 8-11 (made from the data)
Pad = tile the player stands on. Price in coins; `40-data.js` wins if they differ. `centre` (stage 7, build) 2.8M at 39.5,36.9.

| Stage | kind | id | Text on the pad | Pad x,y | Price |
|---|---|---|---|---|---|
| 8 | hire | homehelper | Home helper | 5.95, 13.65 | 1.2M |
| 8 | hire | trainer | Trainer | 5.95, 30.65 | 1.6M |
| 8 | hire | teacher | Teacher | 5.95, 22.05 | 2M |
| 8 | head | headcore | Head of the old hospital | 16.6, 32 | 2.3M |
| 8 | gear | bed_8 | Turning beds | 35.4, 30 | 2.5M |
| 8 | ride | floor1 | Moving floor | 17.2, 27.4 | 2.6M |
| 8 | badge | nursebadge | Nurse badges | 5.95, 22.05 | 2.8M |
| 8 | gear | gardenroom | Garden room | -0.95, 13.65 | 3M |
| 8 | gear | mill | Tooth scanner | 8.05, 22.05 | 3.2M |
| 8 | gear | openscan | Open scanner | 41.05, 22.05 | 3.5M |
| 8 | gear | runway | Water runway | -0.95, 30.65 | 3.7M |
| 8 | gear | tunnelwash | Washing tunnel | 12, 32.6 | 4M |
| 8 | gear | dolls | Practice dolls | -0.95, 22.05 | 4.2M |
| 8 | beds | bed22 | Sun ward | 57.1, 33.6 | 4.5M |
| 8 | badge | healbadge | Healer badges | 5.95, 22.05 | 4.9M |
| 8 | gear | eambulance | Electric ambulance | 47.55, 30.65 | 5M |
| 8 | build | district | Health district | 39.5, 38.4 | 28M |
| 9 | hire | childnurse | Children's nurse | 70.95, 13.65 | 9.5M |
| 9 | hire | vaccinator | Vaccinator | 70.95, 22.05 | 14M |
| 9 | hire | labworker | Lab worker | 67, 33 | 17M |
| 9 | hire | roundteam | Clinic drivers | 57.8, 47.9 | 20M |
| 9 | head | headcentre | Head of the centre | 5.6, 40.4 | 21M |
| 9 | gear | boats | Boat beds | 63.05, 13.65 | 23M |
| 9 | gear | vacprint | Vaccine printer | 64, 33 | 24M |
| 9 | gear | medprint | Medicine printer | 22, 29 | 26M |
| 9 | gear | gates | Quick gates | 63.05, 22.05 | 28M |
| 9 | drones | drones | Drones | 70.8, 31.2 | 29M |
| 9 | gear | eyewindow | Printed eye window | 41.05, 13.65 | 31M |
| 9 | gear | boneprint | Bone printer | 47.55, 22.05 | 33M |
| 9 | ride | floor2 | Long moving floor | 17.2, 27.4 | 36M |
| 9 | gear | germlight | Germ light | 12, 32.6 | 38M |
| 9 | badge | walkbadge | Carrier badges | 5.95, 22.05 | 40M |
| 9 | gear | clinicdrone | Clinic drones | 55.4, 47.9 | 43M |
| 9 | build | city | Health city | 39.5, 38.4 | 80M |
| 10 | hire | grower | Organ gardener | -17, 33 | 50M |
| 10 | hire | organdoctor | Organ surgeon | -13.05, 22.05 | 70M |
| 10 | hire | limbmaker | Limb maker | -13.05, 13.65 | 85M |
| 10 | hire | sleepguide | Sleep guide | -3.05, 13.65 | 95M |
| 10 | head | headdistrict | Head of the district | 70.6, 40.6 | 100M |
| 10 | ride | train | Indoor train | 17.2, 27.4 | 110M |
| 10 | gear | bed_9 | Floating beds | 35.4, 30 | 120M |
| 10 | gear | organtree | Organ trees | -20, 33 | 130M |
| 10 | gear | limbprint | Limb printer | -20.95, 13.65 | 130M |
| 10 | bots | bots | Helper robots | 25, 29 | 140M |
| 10 | gear | domes | Dream domes | -10.95, 13.65 | 150M |
| 10 | gear | toothgarden | Tooth garden | 8.05, 22.05 | 160M |
| 10 | gear | cradles | Cradle ward | 14.55, 13.65 | 170M |
| 10 | gear | suits | Walking suits | -0.95, 30.65 | 180M |
| 10 | gear | livingmed | Living medicine | 22, 29 | 200M |
| 10 | gear | ringlight | Ring of light | 41.05, 22.05 | 210M |
| 10 | build | mega | The mega centre | 39.5, 38.4 | 420M |
| 11 | hire | microguide | Micro guide | 16.45, 54.65 | 300M |
| 11 | hire | townteam | Town operators | 45.95, 54.65 | 440M |
| 11 | hire | memoryguide | Memory guide | 60.95, 54.65 | 550M |
| 11 | head | headcity | Head of the city | -13, 40.6 | 550M |
| 11 | ride | train2 | City line | 17.2, 27.4 | 600M |
| 11 | gear | bed_10 | Garden beds | 35.4, 30 | 650M |
| 11 | gear | shower | Light shower | 4.55, 54.65 | 700M |
| 11 | gear | lightschool | Light school | -0.95, 22.05 | 750M |
| 11 | gear | solo | Solo robot | 47.55, 13.65 | 800M |
| 11 | gear | towntable | Town table | 34.05, 54.65 | 900M |
| 11 | gear | sensegarden | Sense garden | 41.05, 13.65 | 950M |
| 11 | beds | bed30 | Eight more beds | 57.1, 33.6 | 1000M |
| 11 | gear | storydome | Story dome | 63.05, 13.65 | 1100M |
| 11 | badge | goldbadge | Gold ribbons | 5.95, 22.05 | 1200M |
| 11 | gear | robothelp | Robot helpers | -0.95, 13.65 | 1300M |
| 11 | gear | memoryroom | Memory room | 51.05, 54.65 | 1400M |
| 11 | great | great | The Great Heart | 22, 29 | 1900M |
