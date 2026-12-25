# Prototype brief: one scene, four ways to play

Four small prototypes show **the same place, rules, words and numbers**. Only the way you play and see it changes. The owner compares them and picks what feels best, or mixes them.

**Status:** the numbers were run with a simple bot (section 6). No person has played them. Everything here is a test, not the final game.

| Id | Prototype | You are | The one thing it must prove |
|---|---|---|---|
| `walk` | Walking game, 2D | The healer. Walk, carry, stand on pads | The loop the owner already likes, in a new world |
| `depth` | 3D game | The healer, in a real 3D space | Whether depth, light and camera make the place worth looking at |
| `manage` | No walking | The hand above the place. Tap, drag and hold | Whether it is still fun when nobody has to walk |
| `web` | Map-led | The one who chooses roads. The place is a living spot on a map | Whether the journey and the choices can lead the game |

## 1. The story in one line

One healer at a fire → a queue → helpers → **water or herbs?** → a new problem → the fire becomes a town.

Whole run: **3-4 minutes**. The next step is always visible without reading.

## 2. The scene (shared)

Portrait. The ground is **10 wide x 16 deep** in metres, `x` right and `y` down. Keep the relations between places even if a prototype draws them differently.

| Thing | Position | Looks like |
|---|---|---|
| Fire | 5, 9 | Ring of stones, warm light. **Always the centre. Never removed** |
| Mat 1 | 3, 7 | Woven mat |
| Mat 2 | 7, 7 | Pale outline until bought |
| Herb rack | 8.2, 10.5 | Wooden rack with hanging bundles |
| Queue | from 1, 8.5 down to 1, 15 | Footpath. People stand, sit, lean, look around |
| Old stone | 8.6, 13 | Mossy boulder. Does nothing. Hums once when the choice opens |
| Water traveller | 2, 2.6 | Woman with a jug, by a dry stream bed |
| Herb traveller | 8, 2.6 | Man with a seed basket, by bare earth |
| New building | y 1-5.5, full width | Empty at the start. This area must change most |
| Horizon | above y 0 | Low hills. The path not chosen lights up here |

**People:** clearly different ages, body shapes, skin tones, hair and clothes. They arrive slumped or holding an arm, cheek or belly. When helped they straighten up, smile and walk out faster than they came. The player always wears a coral scarf.

**Need icons:** belly, tooth, arm, tired face. They are only decoration. All needs follow the same rule.

## 3. Rules (shared)

1. Three people wait at 0:00. New ones arrive at a fixed interval, which stays the same until the next upgrade that changes it. When the queue is full, nobody new arrives. **Nobody leaves angry and nobody dies.**
2. Before the choice, each treatment uses 1 herb. Mats hold 6 herbs. The rack never runs out. From `Herb Runner` on, mats and shelves are always stocked. The player carries 4.
3. A patient needs 0.6 s to settle, then the treatment time. No helper: the player must do it. With a helper: the player's help makes that mat x1.5 faster.
4. Coins fall beside the mat. The player can collect them, and they collect themselves after 3 s.
5. Buying: walking versions stand still 0.3 s, then coins pour in for 0.9 s. Tapping versions press once. Part payment is kept.
6. Upgrades open **one after another** in the order below. Show the next one only.
7. Coin total and every price stay on screen. No timers, no failure, no ads, no shop.

### Upgrades before the choice

| # | Label | Cost | Effect | Visible change |
|--:|---|--:|---|---|
| 1 | `HIRE Helper` | 15 | Mat 1 treats by itself, 5.0 s | A second person joins |
| 2 | `Second Mat` | 20 | One more mat **with its own helper** | Mat and person appear |
| 3 | `Herb Runner` | 30 | Herbs arrive by themselves. **The place now runs alone** | Runner with a back basket |
| 4 | `Better Herbs` | 35 | 5 → 8 coins per patient | Rack becomes fuller and greener |
| 5 | `TRAIN Helpers` | 45 | 5.0 → 3.5 s | Helpers get a sash |
| 6 | `Big Fire` | 60 | **Opens the choice** | Flame doubles, light reaches the hills |

## 4. The choice

When `Big Fire` is bought, two travellers walk in from the top and stop. An ember rises from the fire. The whole place keeps working.

- The player takes the ember to **one** traveller and holds it there for 3 s. A ring fills. Letting go early cancels it at no cost.
- While holding, the new building shows as a see-through ghost.
- Each traveller shows two pictures, **gift** and **trouble**. Words are at most eight.

| | `Water House` | `Herb House` |
|---|---|---|
| Traveller says | `I found a spring.` | `I know these plants.` |
| Gift line | `+ Helps many at once` | `+ Better help for each` |
| Trouble line | `! Needs looking after` | `! Everyone will want some` |
| Shape and colour | Drop, blue | Leaf, green |
| **What appears** | A wide pool, stream and stepping stones. Mats roll up. Low, open, bright | Two mats stay under a roof of plants. Shelves of jars, pots, smoke. Tall, close, warm |
| **Work** | Pool treats **4 at once**. No herbs carried. 8 coins each | **2 at once**, one jar each. **16 coins** each |
| **Queue** | New person every 1.0 s, short and fast | New person every 1.9 s, longer, and people chat |
| **Motion and sound** | Ripples, splashes, light on faces | Swaying leaves, bubbling pots, clinking jars |
| **Trouble** | `The ducks moved in!` Each patient adds 4 mud. At 50 the pool is brown, has ducks, and is 20 % slower | `Everybody wants some!` From 12 s after the choice, a shopper with an empty basket joins the queue every 2.5 s and blocks a mat for 1.6 s. Pays 4 |
| **By hand** | `Clear the pool`: 2 s. Mud back to 0 | `Hand out jars`: 1 s. First shopper leaves happy and pays 4 |
| **Answer, 120 coins** | `Stone Drain`: water stays clear, **5 places**, ducks get a small pond | `Market Stall`: shoppers get their own line and pay 4 every 2.5 s |
| **Mood after** | Many small thanks | Few big thanks |

On commit, the other traveller waves and walks over the hills. A light appears there: green if water was chosen, blue if herbs were chosen. Text: `They will build it over there.`

Show `Every cure brings a new problem.` **once**, when the trouble starts.

## 5. New era

- After the answer is built, the fire shows `NEW ERA` for **300 coins**.
- **Transformation, 6 s, can be skipped:** the fire flares → a ring of light spreads → clay walls rise outward → clothes change → morning light → camera pulls back. Work never stops.
- Card, 2 s: `Clay Town` · `3000 BC` · `Your fire is now a town.`

| `Clay Town` | From `Water House` | From `Herb House` |
|---|---|---|
| Shape | Wide and low. Three pools joined by canals and small bridges | High and close. Terraces, a drying tower and shelf walls |
| Colour | Pale clay with blue tile and moving reflections | Red clay with green roofs, jars and thin smoke |
| On the horizon | A small green town | A small blue town |

- Income doubles. Eight people arrive at once, cheerful.
- One last pad: `Upper Floor`, 250 coins. It adds a visible second level.
- 25 s after the transformation the end card slides up. It does not stop play.

**End card:** `You built The Water Town.` or `You built The Herb Town.`
Line: `Over the hills, someone built the other one.`
Buttons: **`Try the other path`** (returns to the moment of choice, same coins) · `Start over` · `Keep playing`

## 6. Numbers

This block is the only source for numbers. Copy it unchanged.

```js
const SCENE = {
  start: { coins: 0, queue: 3, herbsMat1: 2, herbsMat2: 4, firstArrival: 3.0 },
  carry: 4, matHerbMax: 6, settle: 0.6, playerTreat: 2.5, helperTreat: 5.0, trainedTreat: 3.5,
  assist: 1.5, pay: 5, payBetter: 8, coinAutoCollect: 3.0,
  walkSpeed: 3.4, padDelay: 0.3, padPay: 0.9,
  queueCap: 8, queueCapAfterChoice: 12,
  arrivalEvery: { start: 4.0, helper: 3.6, mat: 2.6, train: 2.2 },
  upgrades: [
    { id: "helper", label: "HIRE Helper", cost: 15 },
    { id: "mat", label: "Second Mat", cost: 20 },
    { id: "runner", label: "Herb Runner", cost: 30 },
    { id: "herbs", label: "Better Herbs", cost: 35 },
    { id: "train", label: "TRAIN Helpers", cost: 45 },
    { id: "fire", label: "Big Fire", cost: 60 }
  ],
  choice: { travellersWalkIn: 4.0, hold: 3.0 },
  water: { places: 4, treat: 3.5, pay: 8, arrivalEvery: 1.0,
    mudPerPatient: 4, mudLimit: 50, mudSpeed: 0.8, clearTime: 2.0,
    answer: { id: "drain", label: "Stone Drain", cost: 120, places: 5, mud: 0 } },
  herb: { places: 2, treat: 3.5, pay: 16, arrivalEvery: 1.9,
    shopperAfter: 12, shopperEvery: 2.5, shopperBlocks: 1.6, shopperPay: 4, handOutTime: 1.0,
    answer: { id: "stall", label: "Market Stall", cost: 120 } },
  era: { label: "NEW ERA", cost: 300, transform: 6.0, payFactor: 2, crowd: 8,
    upperFloor: 250, endCardAfter: 25 }
};
```

**Bot timing.** Two bots, walking and tapping, each at full speed and at 65 % speed:

| Moment | Water | Herb |
|---|--:|--:|
| `HIRE Helper` | 0:17-0:26 | same |
| `Herb Runner` | 0:54-1:16 | same |
| `Big Fire` | 1:43-2:05 | same |
| Choice made | 1:51-2:19 | same |
| Trouble visible | 2:09-2:36 | 2:06-2:44 |
| Answer bought | 2:16-2:44 | 2:14-2:53 |
| `NEW ERA` bought | 2:47-3:09 | 2:40-3:09 |
| End card (31 s later, calculated) | 3:18-3:40 | 3:11-3:40 |

- The two paths are at most 7 s apart in the same test.
- The bot waits 6 s before fixing the trouble, never walks around things and never stops to look. **Real people will probably be slower.** If a run passes 4:30, lower costs in all four prototypes, not in one.
- Not in the bot: helping after the choice, handing out jars, collecting coins by hand, `Upper Floor` and the town phase.

## 7. Colours

| Name | Hex | Use |
|---|---|---|
| `Ink` | `#12343B` | Text and icons |
| `Linen` | `#FFF4E2` | Labels and cards |
| `Coral` | `#FF8F70` | Player, ember, next step you can afford |
| `Copper` | `#9A4B2C` | Coins and prices |
| `Celadon` | `#8CCDB8` | Healed and upgraded things |
| `Trouble` | `#A8243C` | Trouble mark, always with `!` |
| `Sand` / `Shade` | `#C99B6B` / `#7A5A48` | First ground and its shadow |
| `Dusk` / `Sun` | `#5B6C8F` / `#FFC98A` | Sky before and light at the horizon |
| `Water` / light | `#1F6F8B` / `#A9E3EC` | Water path |
| `Mud` | `#8A6B45` | Dirty pool |
| `Herb` / light | `#4F7A2E` / `#B9D477` | Herb path |
| `Clay` / `Red clay` | `#D9B98C` / `#B5694A` | Town after water / herbs |

`Ink`, `Copper`, `Water`, `Herb` and `Trouble` on `Linen`, `Ink` on `Coral`, and white on `Water` or `Herb` all reach at least 4.5:1. Never show a state by colour alone. **Light:** low evening sun before, clear morning after.

**Do not use:** crosses, crescents or crystals as medical signs, blood, wounds, needles, outlines and pills copied from other games, or the look of the owner's steel game.

## 8. All text

| When | Text |
|---|---|
| Title | `First Fire` · `Long ago` |
| Start button | `Begin` |
| First hint | `walk` and `depth`: `Bring herbs to the mat` · `manage`: `Tap the herbs` · `web`: `Light the first place` |
| Second hint | `Now help her` |
| Patient helped | `Better!` · `Thank you!` · `Oh, nice.` (small, now and then) |
| No herbs | `No herbs` |
| Helper hired | `She learns by watching you.` |
| Runner hired | `It runs without you now.` |
| Choice opens | `Two travellers. One ember.` |
| Hint at the choice | `Take the ember to one of them` |
| Other path | `They will build it over there.` |
| Trouble | `Every cure brings a new problem.` then the line in section 4 |
| Answer built | Water: `Clear again. The ducks approve.` · Herb: `A line for shopping. A line for help.` |
| Era ready | `NEW ERA` |
| Small button, corner | `Restart` |

Nothing may suggest that water or herbs cure a real illness. No plant is named.

## 9. The same actions in four ways

| Action | `walk` | `depth` | `manage` | `web` |
|---|---|---|---|---|
| Move | Drag anywhere, or arrow keys | Drag anywhere or WASD. Camera follows and turns gently | None | Drag to pan, pinch or scroll to zoom |
| Fetch herbs | Walk to rack, then mat | Same | Tap rack. Four bundles fly to the emptiest mat | Tap rack point. A bundle runs along the line |
| Treat | Stand by the mat | Same | Hold on the patient | Tap the lit mat point once per patient. It then takes the normal time |
| Buy | Stand on the pad | Stand on the pad | Tap the card at the bottom, which shows where it will land | Tap the next dim point beside the fire. It lights up |
| Choose | Carry the ember up | Same. Camera drops low, both ghosts seen against the sky | Drag the ember onto one of two sides of the place | Drag the ember along one of two roads. The map uncovers as it moves |
| Clear pool / hand out jars | Stand there | Stand there | Swipe the ducks away / tap a shopper | Tap the trouble mark on the road |
| New era | Stand at the fire | Stand at the fire. Camera rises and circles | Hold the fire | Hold the fire. The map zooms out and shows a new region |

Fetching or treating by tap takes about 0.6 s including the flight, plus the treatment time.

**What each one should look like**

- `walk`: 2D from above at a slant. Soft clay shapes and long shadows. Everything moves a little.
- `depth`: real 3D with a low sun, shadows, water that reflects and smoke. Not the 2D version with boxes.
- `manage`: cutaway view like an open doll's house. The whole place fits on one screen, and people walk by themselves.
- `web`: a hand-drawn evening map with threads of light. The healer place is a small **living** scene in the middle, with moving people. The queue comes along the road. After the choice, dim roads to later discoveries show without names.

## 10. Technical rules

- One self-contained HTML file per prototype. No network calls, no saved personal data. A library must be inside the file, with its licence text.
- Works at 390 x 844 with touch, and on a computer with mouse. Touch targets at least 44 px, text at least 14 px.
- At most 24 people drawn. Show the rest as `+5`. Aim for 60 fps on a computer and at least 30 on a phone. **Write down what was measured and on what.**
- Game rules run apart from drawing, with a fixed step. A slow screen must not change the numbers.
- Sound off at the start, with one button. Generated sound only. Honour reduced motion.
- All art is made for this project. Nothing copied.

**For testing:** `?go=choice`, `?go=water`, `?go=herb`, `?go=water-town`, `?go=herb-town` jump straight there. `?speed=4` runs faster. `window.proto.state()` returns `{ t, coins, queue, owned, path, phase, served }`.

## 11. Finished when

1. A new player reaches the end card in 3-4.5 minutes without help.
2. Pictures of the two towns, 200 px wide and without text, are clearly different.
3. Both paths can be finished, and `Try the other path` works.
4. Doing nothing after `Herb Runner` still earns coins. Nothing can get stuck.
5. All texts and numbers match this file.
6. No errors in the console at 390 x 844 or 1280 x 800.

**Ask after playing:** What did you choose? What became different? Do you want to see the other one? Which of the four would you open again tomorrow?

## 12. What this does not test

Long-term balance, income while away, later eras, many places at once, or how the final graphics perform on cheap phones. A nicer-looking prototype may win for its looks. Ask about **looks** and **play** separately.
