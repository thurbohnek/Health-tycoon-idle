# Playable 3b: smooth, and everything makes sense (binding)

Same game, growth, controls and pace as `prototype/play3`. The owner played it on a real Android phone and reported: people hang in the air on the hospital wall, equipment is not used, and it lags terribly.

## 1. Engine
- **Nothing is painted while playing.** All static art (ground, buildings, equipment, people frames, icons, text plates where possible) is baked at BUILD time by Chromium from the existing drawing code into WebP pictures and atlases with a JSON index. The game only shows pictures.
- **WebGL** renderer: a small batcher of our own (textured quads, alpha, additive, tint, camera). Canvas 2D fallback using the same pictures. Handles lost context. HUD stays HTML.
- Load only the current stage and the next one, decoded ahead (`createImageBitmap` or `img.decode`), uploaded in small pieces, never in the middle of a tap or swipe. Release older stages.
- Budget: at most 120 draw calls and about 1500 quads a frame; under 110 MB of textures in total at any time; largest texture 2048; script under 4 ms a frame with 4x CPU slowdown in Chromium in every stage; no single frame over 50 ms with 4x slowdown, also in building scenes; saving never blocks.
- Still sharp: about 2 picture pixels per CSS pixel at normal zoom. The blurry look of the owner's screenshots must be gone. Lower only the canvas resolution, and only a little, when frames are late.
- `Settings` has `Show speed` (off by default): frames per second, slowest frame, script time, draw calls, texture memory, renderer name. The owner can send a screenshot of it.
- One file is easiest, at most 12 MB. Several files in the same folder with relative paths are allowed only if needed, but it must work under CSP with images as data: or blob: too.

## 2. Everything makes sense
- **Nobody floats.** Every person stands on a floor or road, or is seen from the waist up behind glass, clipped by the window frame and at the right height for that floor. Never on brick, roof, pillar or balcony edge.
- **Equipment is used.** The patient sits or lies ON it, in the right pose for exactly that equipment. The staff member stands where they can reach it, with the right tool, and works. The machine moves, lights or steams only while it is used. When nobody is treated, it stands still.
- **Size fits people.** A dentist chair is as big as its patient.
- More places in a room means **a second set of the same equipment**, not stools beside it. If there is no space, change room size or layout.
- Waiting people do not stand on top of each other, on equipment or in the staff member's way.
- The right people: births are for adult women (a companion may sit beside), children go where children go, clothes follow the era for everyone, the player included, who keeps the coral scarf and hair knot as a mark.
- Speed of treatment, pace, prices and controls stay as they are unless something above needs a change; then rerun `bot.mjs check`.

## 3. Contract between art and engine
In `40-data.js`: `EQUSE[station][gen] = { units: [[dx,dy]...], patient: { dx, dy, pose, lift, f }, staff: { dx, dy, pose, tool, f }, front: 0|1 }` in metres from each unit's middle; `front: 1` means the picture has a separate front part drawn over the patient (blanket, chair arm, machine ring). Ward beds use the same shape. Poses: idle, walk, sit, lie, recline, work, carry, cheer plus those the art side adds to `POSES` in `20-people.js` with their frame count. `drawEquip(c, station, gen, t, busy, part)` with part `back` or `front`, periodic in t with the loop length given in `EQLOOP`, so it can be baked as frames.
