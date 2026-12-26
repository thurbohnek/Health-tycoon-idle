# Playable 4: the mega building, and hold for information (binding)

The owner played 3b on a real Android phone: **it runs smoothly now**, and the growth from fire to hospital is right. He asked for two things: **go on with the mega building**, and **hold a finger on anything to learn what it is, as in Molten Mill**. Everything in `SPILLPROVE-3.md` (growth, rhythm, controls, never-list) and `SPILLPROVE-3B.md` (engine, nobody floats, equipment is really used) still holds.

## 1. Hold for information
- Finger still on something for 0.45 s (moved less than the tap slop): short buzz (`navigator.vibrate`, if there), and a small bubble beside the thing. Letting go keeps it open; it closes by itself after some seconds, on the next tap, swipe or walk. A hold never walks, buys or presses a button. It must not disturb tap, swipe, glide, pinch or the portrait bubble. Mouse: the same with the button held.
- **Three parts, like Molten Mill:** a name; one to three short, plain sentences on what it is and what it does here; one line of live numbers (`Beds in use 7 of 12`, `Next: X-ray, 140k`, `Carrying 2 of 3`). The numbers keep changing while it is open.
- **Anything means anything:** every pad and switch, every piece of equipment in every generation, beds, the fire/heart, medicine and linen, coin piles, patients (what is wrong and what they wait for), each kind of staff, yourself and what you carry, rooms, doors, windows, floors, garden, wagons, trees, signs, map places, and the cards and buttons on the screen. Nothing hit: the room or the place you are in.
- Real things carry a true year or age from `docs/atlas` or `docs/research` when it is known there. No invented facts, no health advice. The future is clearly invented and has no years claimed as real.
- Never reveal what is coming, beyond the one next purchase that is already on the screen.
- `Settings`/first minutes: say it once, `Hold on anything to see what it is.` A finger-sized target; the smallest thing under the finger wins (person before bed before room).

## 2. The mega building: four new stages after `Big hospital`
The end scene moves to after the last of them. The fire stays at (30, 22) and is still the heart. **It is still one building that grows**: wings and floors are joined to it, not a new map. At the end it is as big as a city and holds everything about health. A person must look small in it.

| # | id | Stage | About | What joins (examples; pick what plays best and looks best) | Feels like |
|---|---|---|---|---|---|
| 8 | centre | Health centre | 64 x 40 m | A home for old people with a garden, training pool and gym, a school where staff learn and get a badge | today: glass street, daylight, plants |
| 9 | district | Health district | 84 x 54 m | Children's house, vaccine hall and lab tower, a clinic with rounds to people who cannot come (prison, ships, far villages), drones | the 2030s: wood, glass, solar roofs |
| 10 | city | Health city | 104 x 68 m | Organ garden, workshop for new limbs, sleep and calm house, helper robots, a small train indoors | later: living walls, light bridges |
| 11 | mega | The mega centre | 124 x 84 m | Everything under one enormous roof; town-wide care, one last huge machine around the fire | a city of health, breathtaking when you zoom out |

- Use `docs/atlas/*.json`, `docs/research/09-fremtid.md`, `13-personale-utdanning.md`, `18-institusjoner.md` and `docs/ideas/BEHANDLINGSLOP.md` for contents. Pick 10-12 new departments in all. They must differ in what you SEE happen. Old departments keep getting better equipment too, and grow.
- **Education matters to the owner:** the school makes staff better, visibly (badge, new clothes, faster hands).
- **Same rhythm:** do it by hand, hire, better equipment, the red one moves, next building. Exactly one next building. At least 12 purchases per stage; 4-5 minutes per stage; income at least x4 per stage; never over 40 s without a purchase. Nothing that is only a number.
- **No long walks.** Each new wing has its pads close together and near the way in. Moving floors, later the train, carry you quickly. Tapping far away uses them by itself. Old wings run themselves: hired heads run them, and money from far wings comes home to one place.
- Production routes: at most 3 new ones, still switchable at any time.
- **People:** an ordinary Nordic mix and everyday clothes, as in 3b. The near future is the same people in slightly newer clothes, not costumes. Old people, people in wheelchairs and people with new limbs are drawn with dignity. The prison clinic is an ordinary clinic with the same care: no bars as a joke, no punishment.
- Building scenes grow in size: cranes, whole wings lifted in, roofs closing, lights running down the streets.
- When zoomed out, the whole building is a beautiful picture. Zoom out reaches all of it.
- Nothing hints at visitors from space or a ship.

## 3. Engine
- The budgets of 3b hold in the new stages on the same phone: under 110 MB of pictures, about 1500 quads, 120 draw calls, script about 4 ms at 4x slowdown, no frame over 50 ms. A smooth picture beats more detail.
- The world is bigger than 60 x 44: the coordinates may go below 0. Ground and walls are cut in tiles, loaded by where the camera is, with a small overview picture that is always there, so nothing is ever empty or popping.
- Only what is in view moves in detail. Wings out of view are counted together (capacity x time) and look right when you arrive.
- `index.html` keeps stages 0-7 inside and stays under 14 MB. The pictures of stages 8-11 lie in files beside it (`pics-8.js` and so on, under 5 MB each) that are loaded by relative path a good while before they are needed, by fetch or by script tag, so that it also works when opened from disk. If one cannot be loaded: a small `Try again`, and the game goes on in the stage you are in.
- Saves from 3b (`firstfire-test3b`), also finished ones, go on from where they were. A finished one has the next building waiting.

## 4. Done means
Looked at, not only measured: every new room and generation, facades, zoomed fully out, building scenes, on 360 and 412 wide; a full played run from stage 7 to the end by touch; hold on at least 150 different things; no floating, no unused equipment, nobody in the wrong clothes or the wrong bed.

## 5. Look: the owner's inspiration pictures (added 26.12.2026, for the art, join and check agents)
He sent 14 pictures and said: *inspiration, do not conclude that it must look like this, but use it where you have not already solved it.* So: take the feeling and the ideas, keep our own drawn style, and keep the plan's rooms, sizes and ids. Look at the pictures themselves if they are on this machine (folder `p4/inspiration` in the scratch folder named in your job) (the join and check agents too). They are other people's work: never trace, copy or put them in the repo.

**Buildings from above**
- A round, curved main building with solar panels on the whole roof ring, balconies full of plants, and a park with paths and glass roofs in the middle; canals and small bridges around it. A fine idea for the skyline of stages 8-9 and for the zoomed-out picture.
- A huge low building as a grid of many green courtyards, warm light glowing out of each at dusk. This is what stage 11 should feel like fully zoomed out: endless, calm, lit from within.
- A real hospital city: one long flat base with many towers standing on it, coloured tower ends, green slopes and roads around.

**Inside, a huge hall**
- Several open floors with curved balconies around a tall light well with a great ring of light in the roof. People on every floor, department signs in clear letters on each balcony, a waterfall and a garden winding through the ground floor, a big slanted information desk with a glowing body on the screen, helper robots walking among people. This is the best picture of the mega centre: use it for the north skyline side and the front hall of stage 11 (people behind railings, on real floors, never floating).

**Rooms, stages 9-11**
- White, rounded walls that curve into the ceiling, wall frames like soft arches between the beds, round windows with a thick lit rim, wide windows with a view of the city.
- Thin lines of light in floor, wall and ceiling, mostly turquoise and mint; lines in the floor that lead the way; soft islands of colour in the floor around each bed; shiny floors with calm reflections.
- Beds that stand on one foot with light under them; screens on arms with curves and body pictures.
- **Glass capsules**: a rounded bed under a clear lid on one strong foot with a lit round base; big capsules with a padded turquoise bed and a heavy lid that swings open; a white ring that the bed slides through. Use them for the latest generations (for example dream domes, micro medics, ring of light, solo robot): the lid opens, the patient lies down, it closes, lights run, it opens and they get up well.
- A fine net of light points on the floor that shows how everything talks together: a hint of it around the Great Heart and the helper robots.

**Colour**: stage 8 white and pale wood in daylight; stage 9 wood, glass and mint light; stage 10 white with turquoise lines and living green; stage 11 white, gold and deep green with turquoise light. Always warm because of people, plants and the fire: never cold, empty or dark. Our own coral is the accent.

**Not from the pictures**: crosses, snakes on a staff or any such sign (our mark is the flame). Views of planets and stars, and the giant ship, belong to a later part of the game: nothing of it here.

## 6. Money changes with the times (owner's wish, added 26.12.2026)
His words: cash should disappear in time, and then on to cards and further. Payment develops like everything else. The number at the top stays one number, never converted, so nothing gets confusing. What changes is **what lies there, what people hand over, the icon at the top, and how it reaches you**.

| Stage | People pay with | What you see | How it reaches you |
|---|---|---|---|
| 0-1 | gifts: fish, berries, furs, shells, grain | small heaps of goods | walk through |
| 2 | pieces of silver, weighed | small bits of silver and a scale | walk through |
| 3-5 | coins | piles, as today | walk through |
| 6 | notes and coins, a cash register | bundles and coins | walk through |
| 7 | the card arrives as a purchase: card readers | cash piles until then; afterwards a reader on a post that blinks and shows a green tick | by itself, a small spark flies to the number |
| 8 | phone and watch | a soft ring on the counter | by itself |
| 9 | nobody stops to pay; it is settled when you go home well | a short glow at the door | by itself |
| 10-11 | nobody pays at all: the city gives for every person who gets well | threads of light run along the floor to the fire | by itself |

- **Losing cash is an upgrade you feel**: no more sweeping. Two purchases at most (stage 7 `Card readers`, stage 8 `Tap to pay`), inside the present pace. Keep one good thing to gather by hand after that, such as thank-you gifts (flowers, drawings, cakes) that give a small extra; never needed to get on. The `heads` and the coin tower from the plan stay, but the tower fills with light instead of coins from stage 9.
- The amount flying up (`+140k`) must still be seen and feel good, with a sound that fits each kind.
- Old saves: cash lying on the floor when the readers come is paid in. No money is ever lost. `bot.mjs check` must hold its pace again.
- Hold for information covers every kind, with true years only when a source is in `docs/research` or `docs/atlas`. If the year is not there, find a good source, add it to `docs/research/15-okonomi-marked.md` with the link, or leave the year out.
- No real brands, cards, bank names or currencies. No face scanning or watching people.
- **Who does it:** the equipment and people agent draws all of it (heaps, readers, register, icon for each kind, gifts). The join agent wires it into the rules, the pictures, the top icon and the texts. The check agents test it in every stage.
