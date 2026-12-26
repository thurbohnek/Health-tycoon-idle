/* ===== stages 8 to 11: how large the land is, and the building scene laid out among the people (the cars of the train are in 52-late.js) ===== */
for (let n = BIG; n <= LAST; n++) { const s = STAGES[n], b = s.bounds, side = [16, 18, 20, 22][n - BIG]; s.ground = [b[0], b[1], b[2], s.road[1] + 12.6]; s.land = [b[0] - side, b[1] - 6, b[2] + side, s.road[1] + [46, 58, 72, 86][n - BIG]]; }
/* the house goes up round the people: every piece in its right place among them. buildScene() then only draws the fire */
SCENE_MORE.push((push, view, a, n, p) => { if (n < BIG) return; const o = { view, light: gen('light'), heli: gen('rescue') > 1 ? 1 : 0 }; Build.split = 1; for (const q of Build.sceneItems(a, n, p, o)) push(q.y, () => q.draw(ctx, T, o)); });
