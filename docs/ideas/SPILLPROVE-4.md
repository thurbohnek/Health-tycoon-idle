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
