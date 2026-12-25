# Playable test 2: brief

Binding for the builder and testers. The owner chose way A (walking) plus the map from way D. In-game text is English.

## Controls: same behaviour as Molten Mill (read `src/6_main.js` 26-60 and 98-125, `src/4_game.js` goTo, `src/5_draw.js` drawPin; write new code)
- Tap = the healer walks there, around obstacles, with a dotted line. She keeps walking while the player looks elsewhere.
- Swipe (over 10 px) = moves the world, never the healer. Release glides on and slows down. Tap or touch catches a glide without walking.
- Pinch and mouse wheel zoom around the fingers. Remember zoom.
- The camera stays where the player put it. It follows her only until the first swipe, and again after the bubble is tapped. Walking never takes it back.
- When she is off screen, a round bubble with her face sits at the screen edge and points to her. Tap it: the camera glides to her and follows.
- No joystick, no drag-to-walk. Arrow keys/WASD on desktop.
- Pads: stand still 0.3 s, coins flow in about 1.2 s, part payment is kept, one level per visit; tap a pad you stand on for the next level.
- The world is about 3 screens wide and 2 high, so swiping matters.

## Routes: the heart of the game
Like choosing a steel type. Upgrades unlock routes; the player chooses what the place makes and treats. Always reversible, never a wrong answer, no big either/or cards.
- Menu tab `Care` with one card per choice, option buttons and one line saying what the chosen option does. The same choices are walk-on switches at the stations (stand 0.35 s). New choices get a small card with `Show me`, a dot on the menu and a `NEW` tag.
- Three kinds of choice: **what to make** at a station, **the mix** between two lines, and **where it goes**: `Use in care` (worth more, needs more steps) or `Sell` (simple, right away).
- The choice must change what you SEE and DO: goods, workers' paths, the kind of patients that come, the queue, the bottleneck, income. Patients show their need as an icon and go to the station that treats it.
- Every route is best in some situation (capacity, supply, staff, who is in the queue). A route pays more per patient but needs more goods, time or trained staff. State measured income of each setting at three stages; none may be best in all.

### Epoch 1: First Fire
Herb patch, water, fire, mats, a stall. Suggested routes, improve if better:
- `Brew`: `Herb tea` (fast, cheap, for bellies and fever) / `Honey salve` (slower, needs honey, for wounds, pays more) / `Both`.
- `Salve`: `Use in care` / `Sell`.
- `Healer's craft`, after training: `Wounds` / `Bones` (splints of wood) / `Teeth`.
About 12 upgrades, 3 stations to build, helpers and training.

### Epoch 2: First Towns
`NEW ERA` transforms the same ground into a clay-brick healing house. New goods: linen, clean water, tablets with recipes. New routes such as `Birth care`, `Eye care`, `Bath house`, with a drain for dirty water. One old route gets a better version. About 10 upgrades, then an honest end of the test, without saying what comes next.

## The map
The look of way D: the landscape as a living map. Opened with a button, and shown at an era change. It shows ONLY what the player has done: lit places for the routes unlocked, the road walked, names and years. Everything ahead is mist, with no names, silhouettes, question-mark counts, number of epochs, locked icons or hints anywhere in the UI. A lit place can be tapped to read one short true sentence with its period. Use `docs/atlas/` for facts and leave out anything unsourced.

## Idle
Works by itself once helpers are hired. Saves locally (try/catch; works without). Coming back after 60 s pays `While you were away: +N`, with a cap. A calm, clear "what now" line and a goal arrow like in Molten Mill.

## Length and feel
First upgrade under 60 s, first route choice at 2-3 min, new era at 8-12 min, end at 15-20 min of active play. `Skip ahead` jumps to: first route, all routes, new era, end. Restart asks first.
Look: way A's own drawings and palette, richer. Everything alive: steam, water, hands working, goods visible in use, day light. Smooth on a mid-range phone; static things are baked; steps down by itself.
