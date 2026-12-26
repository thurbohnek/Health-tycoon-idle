/* ===== everything the place is made of. Only data: change numbers here, not in the rules (41-sim.js). =====
   Metres in a world of 60 x 44. x goes right, y goes towards you. The fire is at (30, 22) and never moves.

   STAGES[n]  n 0..7
     w, d       footprint of the main building (its middle is the fire)
     rooms      [{ id, x, y, w, d, door:[x,y] }]  x,y = top left. open:1 = no walls, only another floor.
                out:1 = outside the main building, under the open sky.   door = middle of the gap in the wall
     houses     [{ id, x, y, w, d, door }] free-standing side houses. HERE x,y = THE MIDDLE (as Build.house wants it).
                buy: 'id' = it stands only after that purchase
     spots      { station: [x,y] }  middle of the equipment on the floor
     beds       [[x,y]...] beds of the ward, in the order they are filled
     staff      { station: [x,y] } where the player stands to help. Where patients lie and hired people stand: EQUSE below
     drop       { station: [x,y] } where goods are put down or picked up
     coins      { station: [[x,y]...] } where the money piles up
     q          { station: [x, y, dx, dy, most, inTwoRows] } waiting line, first spot first
     pads       { key: [x,y] } where things are bought. build = the large pad
     sw         { route: [x,y] } walk-on switches     metro: [[x,y]...] where people come from and go to when there is a busy road
     door       [x,y,width] the way in     gates: more gaps in the front wall [x,y,width]
     heart      [half width, y0, y1] what is solid around the fire's spot                                   */
const WORLD = { w: 60, h: 44 };
const FIRE = [30, 22];

/* a treatment room: always the same inside, so people always know where to go. x,y top left */
const roomSet = (x, y, w) => { const c = x + w / 2, k = w / 2, r = v => Math.round(v * 100) / 100, p = (a, b) => [r(c + a), r(y + 1.35 + b)];
  return { spot: p(0, 0), staff: p(-.5, 1.1), drop: p(k - .6, 1.95), coins: [p(-k + .65, 1.95)], q: [r(c), r(y + 3.75), 0, 1.2, 5, 1], A: p(-k + 1.05, 3.3), B: p(k - 1.05, 3.3) }; };

const STAGES = [
  { id: 'fire', n: 'Open fire', w: 0, d: 0, heart: [1, 21.5, 22.6], door: [30, 26, 0],
    rooms: [], houses: [],
    spots: { heart: [30, 22], medicine: [27.6, 21.9], garden: [23.6, 21.4], ward: [31.9, 25.5], light: [33, 21.4] },
    beds: [[28, 25], [34, 25], [28, 27.4], [34, 27.4]], drop: { heart: [29.4, 23.5], garden: [24.9, 22.9], ward: [30.7, 25.4] }, coins: { ward: [[29.7, 26.1], [32.5, 26.6]] },
    q: { ward: [30.9, 28.7, 0, 1.2, 8, 1] }, pads: { ward: [36.4, 24.4], staff: [26, 26.2], heart: [25.7, 24.2], carry: [32.6, 23.2], garden: [23.4, 24], hall: [34.4, 22.8], build: [37.4, 27.6] }, sw: {} },

  { id: 'hut', n: 'Hut', w: 9, d: 7, heart: [1.55, 21.4, 22.75], door: [30, 25.5, 2.4],
    rooms: [{ id: 'bones', x: 36.4, y: 18.9, w: 5, d: 5.8, door: [38.9, 24.7], open: 1, out: 1 }], houses: [],
    spots: { heart: [30, 22], medicine: [27, 24.5], garden: [21.4, 21], ward: [33.4, 22.3], light: [26, 22] },
    beds: [[27.1, 19.9], [32.9, 19.9], [30, 19.7], [33.2, 24.5]], drop: { heart: [29.2, 23.6], garden: [22.6, 22.6], ward: [32.3, 23.3] }, coins: { ward: [[27.3, 21.3], [32.2, 21.2]] },
    q: { ward: [30.2, 25, 0, 1.2, 8, 1] }, pads: { ward: [27.4, 28.2], staff: [24.6, 28.2], heart: [23, 26.3], carry: [33.2, 28], garden: [21.3, 24], hall: [36, 27.4], build: [35, 30.6] }, sw: {} },

  { id: 'house', n: 'House', w: 13, d: 10, heart: [1.95, 21.4, 22.75], door: [30, 27, 2.8],
    rooms: [{ id: 'teeth', x: 23.5, y: 17, w: 4.5, d: 5.6, door: [25.75, 22.6] }, { id: 'bones', x: 32, y: 17, w: 4.5, d: 5.6, door: [34.25, 22.6], open: 1 }], houses: [],
    spots: { heart: [30, 22], medicine: [28, 25.3], garden: [18.6, 21.6], ward: [32.5, 26.2], light: [30, 20.3], bench: [27, 28.6] },
    beds: [[25.1, 24], [35.1, 24], [25.1, 25.7], [35.1, 25.7], [30, 18.2]], drop: { heart: [29.4, 23.7], garden: [20, 23.2], ward: [32.6, 24.9] }, coins: { ward: [[26.6, 25.3], [33.4, 25.4], [31.5, 19]] },
    q: { ward: [30.3, 26.5, 0, 1.2, 8, 1] }, pads: { ward: [38.4, 25.4], staff: [38.4, 28], heart: [22, 28], carry: [24.6, 29.4], garden: [18.6, 24.8], hall: [33.6, 29], build: [36, 32] }, sw: {} },

  { id: 'hall', n: 'Long hall', w: 18, d: 12, heart: [2.35, 21.4, 22.75], door: [30, 28, 3.2],
    rooms: [{ id: 'teeth', x: 21, y: 16, w: 5, d: 5.8, door: [23.5, 21.8] }, { id: 'bones', x: 34, y: 16, w: 5, d: 5.8, door: [36.5, 21.8] }, { id: 'wash', x: 21, y: 23.4, w: 4.4, d: 4.6, door: [25.4, 25.4], open: 1 }], houses: [],
    spots: { heart: [30, 22], desk: [32.8, 27.1], medicine: [27.4, 25.3], garden: [16.6, 22.4], ward: [33.2, 23.6], wash: [22.8, 24.9], light: [30, 20.2], bench: [26.6, 29.8] },
    beds: [[27.5, 17.4], [32.7, 17.4], [35.2, 24], [37.8, 24], [35.2, 26.6], [37.8, 26.6], [30.1, 17.4]], drop: { heart: [29.4, 23.8], garden: [18, 24], ward: [33.2, 24.8], wash: [23.4, 26.3] }, coins: { ward: [[28.7, 18.9], [31.3, 18.9], [36.5, 25.3]] }, staff: { wash: [22.6, 26.1] },
    q: { ward: [30.3, 27.5, 0, 1.2, 9, 1] }, pads: { ward: [40.8, 25.4], staff: [40.8, 28], heart: [23.6, 30.4], carry: [20.4, 29.8], garden: [16.8, 25.6], wash: [18.6, 27.6], wash2: [25.2, 27.2], hall: [34, 30], build: [37, 33.2] }, sw: { medicine: [25.7, 23.1] } },

  { id: 'cloister', n: 'Hall with side houses', w: 22, d: 14, heart: [2.95, 21.4, 22.85], door: [30, 29, 3.4],
    rooms: [{ id: 'teeth', x: 19, y: 15, w: 5.4, d: 5.8, door: [21.7, 20.8] }, { id: 'bones', x: 35.6, y: 15, w: 5.4, d: 5.8, door: [38.3, 20.8] }, { id: 'wash', x: 19, y: 23.4, w: 5, d: 5.6, door: [24, 25.8], open: 1 }],
    houses: [{ id: 'birth', x: 11.2, y: 21, w: 6, d: 6, door: [11.2, 24] }, { id: 'eyes', x: 48.8, y: 21, w: 6, d: 6, door: [48.8, 24], buy: 'eyehouse' }],
    spots: { heart: [30, 22], desk: [33.4, 27.8], medicine: [26.6, 25.6], garden: [15.2, 28.4], ward: [33.8, 23.4], wash: [21, 25.2], light: [30, 19.8], bench: [26, 30.8] },
    beds: [[26, 16.5], [28.7, 16.5], [31.4, 16.5], [34, 16.5], [36.4, 23.8], [39.2, 23.8], [36.4, 26.8], [39.2, 26.8]], drop: { heart: [29.2, 23.9], garden: [16.4, 30], ward: [34, 24.8], wash: [22.4, 26.7] }, coins: { ward: [[27.3, 18.1], [32.7, 18.1], [37.8, 25.3]] }, staff: { wash: [21.2, 26.5] },
    q: { ward: [30.3, 28.5, 0, 1.2, 10, 1] }, pads: { ward: [43, 27], staff: [43, 29.8], heart: [23.2, 31.4], carry: [20, 31.4], garden: [15.6, 31.8], wash: [20.4, 28.2], wash2: [23.6, 28.2], hall: [34.2, 31], house: [48.8, 25.8], build: [38, 34.2] }, sw: { medicine: [24.7, 23.2] } },

  { id: 'infirmary', n: 'Infirmary', w: 28, d: 16, heart: [2.95, 21.4, 22.85], door: [30, 30, 3.6],
    rooms: [{ id: 'teeth', x: 16, y: 14, w: 5.6, d: 5.9, door: [18.8, 19.9] }, { id: 'bones', x: 38.4, y: 14, w: 5.6, d: 5.9, door: [41.2, 19.9] }, { id: 'wash', x: 16, y: 23.6, w: 6, d: 6.4, door: [22, 26], open: 1 }],
    houses: [{ id: 'birth', x: 11.2, y: 21, w: 6, d: 6, door: [11.2, 24] }, { id: 'eyes', x: 48.8, y: 21, w: 6, d: 6, door: [48.8, 24] }, { id: 'mind', x: 3.8, y: 22.4, w: 6, d: 6, door: [3.8, 25.4], buy: 'mindhouse' }, { id: 'surgery', x: 56.2, y: 22.4, w: 6, d: 6, door: [56.2, 25.4] }],
    spots: { heart: [30, 22], desk: [34, 28.7], medicine: [25.4, 25.8], garden: [20.6, 33.6], ward: [34.6, 23.4], wash: [18.4, 25.4], light: [30, 19.6], bench: [26, 32] },
    beds: [[24, 15.6], [26.6, 15.6], [29.2, 15.6], [31.8, 15.6], [34.4, 15.6], [37, 23.8], [39.8, 23.8], [42.6, 23.8], [37, 27.2], [39.8, 27.2]], drop: { heart: [29.2, 23.9], garden: [22, 35.2], ward: [34.6, 24.9], wash: [20, 27] }, coins: { ward: [[25.3, 17.3], [30.5, 17.3], [38.4, 25.5], [41.2, 25.5]] }, staff: { wash: [18.6, 26.8] },
    q: { ward: [30.3, 29.5, 0, 1.2, 10, 1] }, pads: { ward: [40, 32.2], staff: [37.4, 32.2], heart: [23.4, 28.6], carry: [26.2, 28.4], garden: [18, 35.8], wash: [17.6, 28.9], wash2: [20.6, 28.9], hall: [34.6, 32], house: [3.8, 27.4], build: [39, 35.8] }, sw: { medicine: [23.7, 26.2], ward: [36.6, 21.3], wash: [22.9, 23.4] } },

  { id: 'hospital', n: 'Hospital', w: 36, d: 20, heart: [3.7, 21.3, 22.95], door: [30, 32, 4.2],
    rooms: [{ id: 'mind', x: 12, y: 12, w: 6, d: 6, door: [15, 18] }, { id: 'birth', x: 18, y: 12, w: 6, d: 6, door: [21, 18] }, { id: 'eyes', x: 36, y: 12, w: 6, d: 6, door: [39, 18] }, { id: 'surgery', x: 42, y: 12, w: 6, d: 6, door: [45, 18] },
      { id: 'teeth', x: 12, y: 19.9, w: 6, d: 6, door: [15, 25.9] }, { id: 'bones', x: 42, y: 19.9, w: 6, d: 6, door: [45, 25.9] }, { id: 'wash', x: 12, y: 27.4, w: 6.4, d: 4.6, door: [18.4, 29.4], open: 1 }, { id: 'rescue', x: 39.6, y: 32.9, w: 6, d: 5.6, door: [42.6, 38.5], open: 1, out: 1 }], houses: [],
    spots: { heart: [30, 22], desk: [34.5, 30.7], medicine: [24.6, 25.8], garden: [18.6, 35], ward: [35, 24.6], wash: [14.4, 28.7], light: [30, 19.2], bench: [26, 34], tubes: [26.8, 20.4], vehicle: [48, 35.2] },
    beds: [[25.6, 13.7], [28.4, 13.7], [31.2, 13.7], [34, 13.7], [25.6, 16.4], [28.4, 16.4], [31.2, 16.4], [34, 16.4], [36.6, 21.6], [39.4, 21.6], [36.6, 27.4], [39.4, 27.4], [36.6, 30], [39.4, 30]], drop: { heart: [29.2, 24], garden: [20, 36.6], ward: [35, 26], wash: [16.2, 30.3] }, coins: { ward: [[27, 15.1], [32.6, 15.1], [38, 23], [38, 28.7]] }, staff: { wash: [14.6, 30.1] },
    q: { ward: [30.3, 28, 0, 1.2, 12, 1] }, pads: { ward: [42.4, 29.6], staff: [45, 29.6], heart: [22.4, 28.2], carry: [25.2, 28.4], garden: [15.8, 36.4], wash: [19.8, 27.4], wash2: [19.8, 30], hall: [34.4, 34], build: [35.4, 36.6] }, sw: { medicine: [22.6, 23.4], ward: [35.4, 19.3], wash: [19.6, 24.8], mind: [17.2, 18.6] } },

  { id: 'modern', n: 'Big hospital', w: 46, d: 26, heart: [4.35, 21.2, 23.1], door: [30, 35, 5], gates: [[49.75, 35, 2.4]],
    rooms: [{ id: 'mind', x: 7, y: 9, w: 6.5, d: 6.2, door: [10.25, 15.2] }, { id: 'birth', x: 13.5, y: 9, w: 6.5, d: 6.2, door: [16.75, 15.2] }, { id: 'eyes', x: 40, y: 9, w: 6.5, d: 6.2, door: [43.25, 15.2] }, { id: 'surgery', x: 46.5, y: 9, w: 6.5, d: 6.2, door: [49.75, 15.2] },
      { id: 'teeth', x: 7, y: 17.4, w: 6.5, d: 6.2, door: [10.25, 23.6] }, { id: 'store', x: 13.5, y: 17.4, w: 6.5, d: 6.2, door: [16.75, 23.6] }, { id: 'scan', x: 40, y: 17.4, w: 6.5, d: 6.2, door: [43.25, 23.6] }, { id: 'bones', x: 46.5, y: 17.4, w: 6.5, d: 6.2, door: [49.75, 23.6] },
      { id: 'wash', x: 7, y: 26, w: 7, d: 9, door: [14, 29], open: 1 }, { id: 'rescue', x: 46.5, y: 26, w: 6.5, d: 6, door: [49.75, 32] }], houses: [],
    spots: { heart: [30, 22], desk: [33.5, 33.5], medicine: [23.6, 26], garden: [16.75, 19], ward: [36, 25.6], wash: [9.8, 28], light: [30, 18.8], bench: [25.6, 37], tubes: [25.4, 20.2], vehicle: [43.6, 36.9] },
    beds: [[22.2, 10.7], [25, 10.7], [27.8, 10.7], [30.6, 10.7], [33.4, 10.7], [36.2, 10.7], [22.2, 13.6], [25, 13.6], [27.8, 13.6], [30.6, 13.6], [33.4, 13.6], [36.2, 13.6], [38.2, 27.8], [41, 27.8], [43.8, 27.8], [38.2, 31], [41, 31], [43.8, 31]], drop: { heart: [29.2, 24.2], garden: [16.75, 20.8], ward: [36, 27], wash: [11.8, 29.7] }, coins: { ward: [[23.6, 12.2], [29.2, 12.2], [34.8, 12.2], [39.6, 29.4], [42.4, 29.4]] }, staff: { wash: [10, 29.5] },
    q: { ward: [30.3, 29.2, 0, 1.2, 12, 1] }, pads: { ward: [35.4, 30], staff: [35.4, 33], heart: [22, 29], carry: [25, 29], garden: [18.7, 22.3], wash: [9, 32.6], wash2: [12, 32.6], hall: [22, 32.4] }, sw: { medicine: [21.2, 25], ward: [37.9, 24.4], wash: [15.2, 27.4], mind: [12.4, 15.95] }, metro: [[21.4, 36.4], [35.6, 36.4]] }
];
/* fill in what is the same in every treatment room */
const ROOMSET = ['bones', 'teeth', 'birth', 'eyes', 'mind', 'surgery', 'rescue', 'scan'];
for (const s of STAGES) { for (const k of ['staff']) s[k] = s[k] || {}; const L = s.rooms.concat(s.houses.map(h => ({ ...h, x: h.x - h.w / 2, y: h.y - h.d / 2 })));
  for (const r of L) if (ROOMSET.includes(r.id)) { const c = roomSet(r.x, r.y, r.w); s.spots[r.id] = c.spot; s.staff[r.id] = c.staff; s.drop[r.id] = c.drop; s.coins[r.id] = c.coins; s.q[r.id] = r.out ? [c.q[0], c.q[1] - .25, 0, .75, c.q[4], c.q[5]] : c.q; /* out in the yard they stand closer: behind them is the road */ s.pads[r.id + 'A'] = c.A; s.pads[r.id + 'B'] = c.B; }
  s.spots.store = s.spots.ward; }                      // the shelf with medicine for the beds stands where the ward's goods are put down

/* ---------- what can be bought at one spot, oldest first. art: [kind, number] in Equip.LIB; new: still to be drawn ----------
   Dates and ids are from docs/atlas. y is shown nowhere; it is for us. A line is shown once, small, when it is bought */
const GENS = {
  ward: [                                                                       // all beds are swapped at once
    { n: 'Mats', art: ['bed', 0] },
    { n: 'Reed beds', art: ['bed', 1] },
    { n: 'Beds with linen', art: ['bed', 2] },
    { n: 'Wooden beds', art: ['bed', 3] },                                      // bimaristan 800, monastery_hospital 860
    { n: 'Warm wool beds', art: ['bed', 4] },
    { n: 'Iron beds', art: ['bed', 5] },                                        // nightingale_lamp 1854
    { n: 'Beds on wheels', art: ['bed', 6] },                                   // hospital_bed 1909
    { n: 'Beds with monitors', art: ['bed', 7] }],                              // intensive_care 1953, pulse_oximeter 1972
  medicine: [                                                                   // starts at -1: nothing but the pot
    { n: 'Mortar', art: ['medicine', 0] },                                      // mortar_pestle -35000
    { n: 'Herb shelf', art: ['medicine', 1] },
    { n: 'Copper still', art: ['medicine', 2] },                                // distillery 900
    { n: 'Pill press', art: ['medicine', 3], line: '1843: pills that are all the same size.' },   // pill_press 1843
    { n: 'Medicine tanks', art: ['medicine', 4], line: '1941: mould grown in deep tanks.' }],     // deep_tank 1941
  store: [                                                                      // the shelf at the ward
    { n: 'Basket', art: ['store', 0] },
    { n: 'Recipe shelf', art: ['store', 2], line: 'Recipes on clay. Nobody has to guess.' },      // clay_prescriptions -2400
    { n: 'Jar cabinet', art: ['store', 4] },                                    // albarello_jar 1344, monastery_pharmacy 1221
    { n: 'Dispensing robot', art: ['store', 6] }],                              // dispensing_robot 1980
  garden: [{ n: 'Wild herbs', art: ['garden', 0] }, { n: 'Herb bed', art: ['garden', 1] }, { n: 'Two herb beds', art: ['garden', 2] }, { n: 'Full herb garden', art: ['garden', 3] }],
  wash: [
    { n: 'Water jug', art: ['wash', 0] },
    { n: 'Soap basins', art: ['wash', 1] },                                     // soap -2800
    { n: 'Great wash tub', art: ['wash', 2] },
    { n: 'Hand-wash wall', art: ['wash', 3], line: '1847: doctors wash their hands, and more people live.' },   // semmelweis 1847
    { n: 'Steam steriliser', art: ['wash', 4], line: '1879: hot steam makes tools truly clean.' }],      // steam_autoclave 1879
  bones: [
    { n: 'Splints', art: ['bones', 0] },                                        // bone_setter (no sure year)
    { n: 'Pulling frame', art: ['bones', 1] },                                  // hippocratic_bench -400
    { n: 'Plaster table', art: ['bones', 2], line: '1851: a bandage that turns hard as stone.' },        // plaster_cast 1851
    { n: 'X-ray room', art: ['bones', 3], line: '1895: now you can see the bone.' }],                    // xray_tube 1895
  teeth: [
    { n: 'Beeswax fillings', art: ['teeth', 0] },                               // beeswax_filling -4500
    { n: 'Bow drill and chair', art: ['teeth', 1], line: 'No tooth worm in there after all.' },          // stone_tooth_drill -7000, tooth_worm -1800
    { n: 'Fine steel tools', art: ['teeth', 1], new: 'chair 1 with a wall rack of fine tools' },          // al_zahrawi_tools 1000
    { n: 'Foot-pedal drill', art: ['teeth', 2] },                               // treadle_drill 1871
    { n: 'Air drill', art: ['teeth', 4] }],                                     // air_turbine_drill 1957
  birth: [
    { n: 'Birth mat', art: ['birth', 0] },
    { n: 'Birthing chair', art: ['birth', 1] },                                 // birthing_chair -1450
    { n: 'Birth bed', art: ['birth', 2], line: 'Midwives now train on a cloth doll.' },                  // birth_machine 1759
    { n: 'Birth room', art: ['birth', 3] },                                     // rural_midwife_registry 1902
    { n: 'Newborn room', art: ['birth', 4] }],                                // baby_incubator 1880, pregnancy_ultrasound 1958
  eyes: [
    { n: 'Eye baths', art: ['eyes', 0] },                                       // brass_vessel_salve 900
    { n: 'Reading glasses', art: ['eyes', 1] },                                 // reading_glasses 1290
    { n: 'Eye chart', art: ['eyes', 2] },                                       // snellen_chart 1862
    { n: 'Slit lamp', art: ['eyes', 3] },                                       // slit_lamp 1911
    { n: 'Eye laser', art: ['eyes', 4] }],                                      // laser_eye 1987
  mind: [
    { n: 'Music corner', art: ['mind', 0], new: 'a lute player beside the two seats' },                  // healing_music 900, edirne_music_hospital 1488
    { n: 'Talking couch', art: ['mind', 2], line: '1880: a cure made of talking.' },                     // talking_cure 1880
    { n: 'Music group', art: ['mind', 3] },                                     // music_therapy 1944
    { n: 'Brain magnet', art: ['mind', 4] }],                                   // magnetic_brain_coil 1985
  surgery: [
    { n: 'Strong table', art: ['surgery', 0] },
    { n: 'Sleeping gas', art: ['surgery', 1], line: '1846: asleep, and no pain.' },                      // ether_inhaler 1846, ether_day 1842
    { n: 'Steel table and spray', art: ['surgery', 2], line: '1871: a mist against germs.' },            // carbolic_spray 1871
    { n: 'Keyhole tower', art: ['surgery', 3] },                                // keyhole_surgery 1980, keyhole_tower 1985
    { n: 'Surgery robot', art: ['surgery', 4] }],                               // surgical_robot 2000
  rescue: [                                                                     // the vehicle stands at spots.vehicle
    { n: 'Horse ambulance', art: ['vehicle', 0], new: 'horse wagon at spots.vehicle' },                  // horse_cart_ambulance 1487, flying_ambulance_triage 1792
    { n: 'Motor ambulance', art: ['vehicle', 1], new: 'early motor ambulance' },                         // motor_ambulance 1899
    { n: 'Rescue helicopter', art: ['vehicle', 2], new: 'helicopter landing on the roof pad' }],         // air_ambulance_helicopter 1950
  scan: [
    { n: 'CT scanner', art: ['bones', 4] },                                     // ct_scanner 1971
    { n: 'MRI scanner', art: ['bones', 4], new: 'wider, square, coral light, lit ring' }],               // mri_scanner 1977
  light: [{ n: 'Oil lamps', art: ['lamp', 0] }, { n: 'Hanging lanterns', art: ['lamp', 1] }, { n: 'Gas lamps', art: ['lamp', 2] }],   // starts at -1
  bench: [{ n: 'Waiting bench', art: ['bench', 2] }, { n: 'Waiting seats', art: ['bench', 3] }],                                       // starts at -1
  desk: [{ n: 'Coin desk', art: ['desk', 1] }]                                                                                         // starts at -1
};
const FROM_NONE = ['medicine', 'light', 'bench', 'desk'];                       // stations that are empty until the first thing is bought

/* ---------- who comes for what ----------
   from: first stage. use: goods for one person. time: seconds with the first equipment. pay: before the place gets better.
   extra: goods that are used when they are there, and then pay more. needs: names of the thought bubbles */
const CARE = {
  ward:    { from: 0, n: 'Beds', needs: ['belly', 'fever'], use: { med: 1 }, extra: { linen: 1 }, time: 5, pay: 5, every: 1 },
  bones:   { from: 1, n: 'Bones', needs: ['bone'], use: {}, extra: { linen: 1 }, time: 7, pay: 11, every: 3 },
  teeth:   { from: 2, n: 'Teeth', needs: ['tooth'], use: { med: 1 }, time: 6, pay: 11, every: 3 },
  birth:   { from: 4, n: 'Births', needs: ['birth'], use: { linen: 1 }, time: 10, pay: 22, every: 4 },
  eyes:    { from: 4, need: 'eyehouse', n: 'Eyes', needs: ['eye'], use: { med: 1 }, time: 6, pay: 13, every: 3 },
  surgery: { from: 5, n: 'Operations', needs: ['deep'], use: { kit: 1 }, time: 9, pay: 27, every: 4 },
  mind:    { from: 5, need: 'mindhouse', n: 'Calm', needs: ['mind'], use: {}, time: 9, pay: 15, every: 3 },
  rescue:  { from: 6, n: 'Rescue', needs: ['wound'], use: { med: 1 }, time: 8, pay: 24, every: 3.5 },
  scan:    { from: 7, n: 'Scans', needs: ['scan'], use: {}, time: 7, pay: 30, every: 3 }
};
/* goods: where they come from. herb -> med at the heart. linen and kit (clean tools) at the wash place */
const FROM = { herb: 'garden', med: 'heart', linen: 'wash', kit: 'wash' };
const GOODS = { herb: { n: 'Herbs' }, med: { n: 'Medicine' }, linen: { n: 'Clean linen' }, kit: { n: 'Clean tools' } };

/* ---------- hired people. role: what they do. of: station they stand at, or the kind of walk ---------- */
const HIRES = {
  carer:    { n: 'Nurse', role: 'ward', most: 7 }, gatherer: { n: 'Herb gatherer', role: 'gather', most: 2 }, porter: { n: 'Carrier', role: 'carry', most: 4 }, keeper: { n: 'Coin keeper', role: 'coins', most: 1 },
  bonesetter: { n: 'Bone-setter', of: 'bones' }, toothhealer: { n: 'Tooth healer', of: 'teeth' }, washer: { n: 'Washer', of: 'wash' }, midwife: { n: 'Midwife', of: 'birth' }, eyehealer: { n: 'Eye healer', of: 'eyes' },
  surgeon: { n: 'Surgeon', of: 'surgery' }, musician: { n: 'Musician', of: 'mind' }, bearers: { n: 'Rescue team', of: 'rescue' }, radiographer: { n: 'Radiographer', of: 'scan' }
};
const DOES = Object.fromEntries(Object.entries(HIRES).filter(h => h[1].of).map(([k, h]) => [h.of, k]));   // station -> who takes it over

/* ---------- the purchases, in the order they are offered. -------------------------------------------------
   [id, stage, kind, what, pad, label, see]
   kind: gear (what = station, one generation up)  hire (what = who)  beds (what = how many)  hands (bigger stack)  house  tubes  build
   see:  exactly what changes on screen.   The first three that are not bought are shown, and always the next building. */
/* the prices are set with  node bot.mjs tune  so that the pace is right. By hand is fine too */
const PRICE = {/*PRICE*/
  mat2: 5, carer1: 17, mortar: 16, gather1: 22, mat3: 20, hut: 36,
  bonesetter: 39, bed_1: 122, lamps: 122, porter1: 122, shelf: 143, herbs1: 148, bed4: 153, basket1: 148, carer2: 143, house: 210,
  toothhealer: 422, bed_2: 391, drill: 402, recipes: 412, gather2: 422, bed5: 577, frame: 587, herbs2: 597, bench1: 608, porter2: 618, basket2: 618, hall: 958,
  washer: 824, lantern: 2500, keeper: 2200, still: 2700, bed_3: 2200, soap: 2900, bed7: 2900, carer3: 3100, tools: 3200, herbs3: 3300, porter3: 3400, cloister: 4500,
  midwife: 1600, eyehouse: 3300, chair: 4100, eyehealer: 9400, bed_4: 10000, tub: 17000, glasses: 17000, jars: 19000, bed8: 19000, cart: 19000, carer4: 19000, infirmary: 30000,
  surgeon: 3800, mindhouse: 3400, gas: 22000, ether: 23000, musician: 22000, handwash: 43000, bed_5: 45000, press: 55000, plaster: 70000, carer5: 70000, bed10: 70000, chart: 70000, birthbed: 65000, porter4: 70000, hospital: 110000,
  bearers: 43000, steam: 120000, birthroom: 110000, spray: 110000, xray: 140000, bed_6: 210000, tubes: 250000, motor: 300000, pedal: 320000, couch: 330000, bed14: 330000, carer6: 330000, slit: 330000, seats: 330000, modern: 530000,
  radiographer: 130000, keyhole: 530000, tanks: 540000, bed_7: 590000, airdrill: 540000, incubator: 1000000, bed18: 1300000, carer7: 1400000, group: 1700000, laser: 2200000, mri: 2200000, heli: 1900000, robotstore: 2300000, magnet: 2200000, robot: 2300000
/*END*/};
const BUYS = [
  ['mat2',      0, 'beds',  1,          'ward',     'Second mat',      'a second mat is rolled out, and the next person lies down on it'],
  ['carer1',    0, 'hire',  'carer',    'staff',    'Nurse',           'a first helper in an apron walks in and kneels by the mats'],
  ['mortar',    0, 'gear',  'medicine', 'heart',    'Mortar',          'a stone mortar on a log beside the fire; steam from the pot gets thicker'],
  ['gather1',   0, 'hire',  'gatherer', 'garden',   'Herb gatherer',   'a person with a basket walks between the herbs and the pot'],
  ['mat3',      0, 'beds',  1,          'ward',     'Third mat',       'a third mat is rolled out'],
  ['hut',       0, 'build', 1,          'build',    'Hut',             'BUILDING: clay walls and a thatched roof rise around the fire. The bone bench stands beside it'],

  ['bonesetter',1, 'hire',  'bonesetter','bonesB',  'Bone-setter',     'a strong man stands at the bone bench and works by himself'],
  ['bed_1',     1, 'gear',  'ward',     'ward',     'Reed beds',       'every mat pops into a raised reed bed'],
  ['lamps',     1, 'gear',  'light',    'hall',     'Oil lamps',       'small flames light up inside the hut'],
  ['porter1',   1, 'hire',  'porter',   'carry',    'Carrier',         'a young carrier with a stack of cups runs from pot to beds'],
  ['shelf',     1, 'gear',  'medicine', 'heart',    'Herb shelf',      'the mortar is swapped for a table with jars and hanging herbs'],
  ['herbs1',    1, 'gear',  'garden',   'garden',   'Herb bed',        'the wild patch becomes a tidy green bed'],
  ['bed4',      1, 'beds',  1,          'ward',     'Fourth bed',      'a fourth bed fills the last corner of the hut'],
  ['basket1',   1, 'hands', 1,          'carry',    'Bigger basket',   'a big basket on your back and on every carrier: the stack gets taller'],
  ['carer2',    1, 'hire',  'carer',    'staff',    'Second nurse',    'a second nurse goes from bed to bed'],
  ['house',     1, 'build', 2,          'build',    'House',           'BUILDING: the hut falls, a mud-brick house rises with an oven, and a first separate room for teeth'],

  ['toothhealer',2,'hire',  'toothhealer','teethB', 'Tooth healer',    'a tooth healer sits down in the new room'],
  ['bed_2',     2, 'gear',  'ward',     'ward',     'Beds with linen', 'every bed gets white linen and a blue blanket'],
  ['drill',     2, 'gear',  'teeth',    'teethA',   'Bow drill',       'the stool becomes a high chair with a bow drill'],
  ['recipes',   2, 'gear',  'store',    'staff',    'Recipe shelf',    'a shelf with clay tablets and jars replaces the basket'],
  ['gather2',   2, 'hire',  'gatherer', 'garden',   'Second gatherer', 'a second person walks to the herbs'],
  ['bed5',      2, 'beds',  1,          'ward',     'Fifth bed',       'a bed under the back wall'],
  ['frame',     2, 'gear',  'bones',    'bonesA',   'Pulling frame',   'the bone bench becomes a wooden frame with rope and wheel'],
  ['herbs2',    2, 'gear',  'garden',   'garden',   'Two herb beds',   'the garden doubles, with a second row of herbs'],
  ['bench1',    2, 'gear',  'bench',    'hall',     'Waiting bench',   'a bench by the door, and people sit on it'],
  ['porter2',   2, 'hire',  'porter',   'carry',    'Second carrier',  'a second carrier joins'],
  ['basket2',   2, 'hands', 1,          'carry',    'Shoulder pole',   'two baskets on a pole: the stack doubles'],
  ['hall',      2, 'build', 3,          'build',    'Long hall',       'BUILDING: a long hall of timber and stone, a big fireplace, a corner for washing'],

  ['washer',    3, 'hire',  'washer',   'wash',     'Washer',          'a washer scrubs linen in the corner, and it hangs up to dry'],
  ['lantern',   3, 'gear',  'light',    'hall',     'Hanging lanterns','big lanterns light the hall'],
  ['keeper',    3, 'hire',  'keeper',   'hall',     'Coin keeper',     'a desk by the door, and a keeper who walks round and gathers the piles'],
  ['still',     3, 'gear',  'medicine', 'heart',    'Copper still',    'the herb table is swapped for a shining copper still that drips'],
  ['bed_3',     3, 'gear',  'ward',     'ward',     'Wooden beds',     'every bed gets a high wooden end and a red blanket'],
  ['soap',      3, 'gear',  'wash',     'wash2',    'Soap basins',     'the jug becomes a table with two blue basins and foam'],
  ['bed7',      3, 'beds',  2,          'ward',     'Two more beds',   'two beds fill the row'],
  ['carer3',    3, 'hire',  'carer',    'staff',    'Third nurse',     'a third nurse joins'],
  ['tools',     3, 'gear',  'teeth',    'teethA',   'Fine steel tools','a rack of bright steel tools on the wall by the chair'],
  ['herbs3',    3, 'gear',  'garden',   'garden',   'Full herb garden','the garden is full of flowers and hedges'],
  ['porter3',   3, 'hire',  'porter',   'carry',    'Third carrier',   'a third carrier joins'],
  ['cloister',  3, 'build', 4,          'build',    'Side houses',     'BUILDING: stone arches, a bigger hall, and the first house of its own beside it, for births'],

  ['midwife',   4, 'hire',  'midwife',  'birthB',   'Midwife',         'a midwife moves into the birth house'],
  ['eyehouse',  4, 'house', 'eyes',     'house',    'Eye house',       'a new house rises on the right, with an eye over the door'],
  ['chair',     4, 'gear',  'birth',    'birthA',   'Birthing chair',  'the mat becomes a birthing chair with a cradle that rocks'],
  ['eyehealer', 4, 'hire',  'eyehealer','eyesB',    'Eye healer',      'an eye healer moves into the eye house'],
  ['bed_4',     4, 'gear',  'ward',     'ward',     'Warm wool beds',  'every bed gets a rounded frame and thick green wool'],
  ['tub',       4, 'gear',  'wash',     'wash2',    'Great wash tub',  'a huge steaming wooden tub replaces the basins'],
  ['glasses',   4, 'gear',  'eyes',     'eyesA',    'Reading glasses', 'a table of lenses, and people walk out wearing glasses'],
  ['jars',      4, 'gear',  'store',    'staff',    'Jar cabinet',     'a tall cabinet of painted jars replaces the shelf'],
  ['bed8',      4, 'beds',  1,          'ward',     'Eighth bed',      'one more bed in the row'],
  ['cart',      4, 'hands', 1,          'carry',    'Hand cart',       'you and the carriers push small carts with a tall load'],
  ['carer4',    4, 'hire',  'carer',    'staff',    'Fourth nurse',    'a fourth nurse joins'],
  ['infirmary', 4, 'build', 5,          'build',    'Infirmary',       'BUILDING: brick, tall windows, an iron stove, and a house for operations on the right'],

  ['surgeon',   5, 'hire',  'surgeon',  'surgeryB', 'Surgeon',         'a surgeon in an apron takes over the table'],
  ['mindhouse', 5, 'house', 'mind',     'house',    'Music house',     'a new house rises on the left, and music comes out of it'],
  ['gas',       5, 'gear',  'light',    'hall',     'Gas lamps',       'bright gas lamps replace the lanterns'],
  ['ether',     5, 'gear',  'surgery',  'surgeryA', 'Sleeping gas',    'a padded table, candles and a glass flask: the patient sleeps'],
  ['musician',  5, 'hire',  'musician', 'mindB',    'Musician',        'a musician sits down and plays'],
  ['handwash',  5, 'gear',  'wash',     'wash2',    'Hand-wash wall',  'a tiled wall with running water replaces the tub'],
  ['bed_5',     5, 'gear',  'ward',     'ward',     'Iron beds',       'every bed becomes a white iron bed'],
  ['press',     5, 'gear',  'medicine', 'heart',    'Pill press',      'the still is swapped for a cabinet and a press that stamps pills'],
  ['plaster',   5, 'gear',  'bones',    'bonesA',   'Plaster table',   'the wooden frame becomes a plaster table; people leave with white legs'],
  ['carer5',    5, 'hire',  'carer',    'staff',    'Fifth nurse',     'a fifth nurse joins, with a lamp in her hand'],
  ['bed10',     5, 'beds',  2,          'ward',     'Two more beds',   'two more beds by the tall windows'],
  ['chart',     5, 'gear',  'eyes',     'eyesA',    'Eye chart',       'a big letter chart on a stand'],
  ['birthbed',  5, 'gear',  'birth',    'birthA',   'Birth bed',       'the chair becomes a bed with a cradle beside it'],
  ['porter4',   5, 'hire',  'porter',   'carry',    'Fourth carrier',  'a fourth carrier joins'],
  ['hospital',  5, 'build', 6,          'build',    'Hospital',        'BUILDING: all the houses become ONE hospital with floors above, a sign and a horse ambulance'],

  ['bearers',   6, 'hire',  'bearers',  'rescueB',  'Rescue team',     'two people with a stretcher take over at the ambulance'],
  ['steam',     6, 'gear',  'wash',     'wash2',    'Steam steriliser','a round steel steam machine replaces the basins'],
  ['birthroom', 6, 'gear',  'birth',    'birthA',   'Birth room',      'curtains, an iron bed and a white cradle'],
  ['spray',     6, 'gear',  'surgery',  'surgeryA', 'Clean-air spray', 'a steel table, and a machine that puffs fine mist'],
  ['xray',      6, 'gear',  'bones',    'bonesA',   'X-ray room',      'an X-ray machine swings over the table, and a bone glows on the plate'],
  ['bed_6',     6, 'gear',  'ward',     'ward',     'Beds on wheels',  'every bed becomes a rolling bed with a coral blanket'],
  ['tubes',     6, 'tubes', 1,          'heart',    'Air tubes',       'brass tubes along the ceiling: capsules shoot from the boiler to the rooms'],   // pneumatic_tubes 1893
  ['motor',     6, 'gear',  'rescue',   'rescueA',  'Motor ambulance', 'the horse wagon drives off and a motor ambulance rolls in'],
  ['pedal',     6, 'gear',  'teeth',    'teethA',   'Foot-pedal drill','an iron chair and a drill with a spinning wheel'],
  ['couch',     6, 'gear',  'mind',     'mindA',    'Talking couch',   'a soft couch and an armchair'],
  ['bed14',     6, 'beds',  4,          'ward',     'Four more beds',  'four beds: a whole new row'],
  ['carer6',    6, 'hire',  'carer',    'staff',    'Sixth nurse',     'a sixth nurse joins'],
  ['slit',      6, 'gear',  'eyes',     'eyesA',    'Slit lamp',       'a lamp and a microscope for eyes on a white table'],
  ['seats',     6, 'gear',  'bench',    'hall',     'Waiting seats',   'a row of painted seats replaces the bench'],
  ['modern',    6, 'build', 7,          'build',    'Big hospital',    'BUILDING: glass and white walls, many floors, a lift, electric light, a scanner room'],

  ['radiographer',7,'hire', 'radiographer','scanB', 'Radiographer',    'a person in blue works the scanner'],
  ['keyhole',   7, 'gear',  'surgery',  'surgeryA', 'Keyhole tower',   'big round lamps and a tower of screens'],
  ['tanks',     7, 'gear',  'medicine', 'heart',    'Medicine tanks',  'the press is swapped for steel tanks that bubble'],
  ['bed_7',     7, 'gear',  'ward',     'ward',     'Beds with monitors','a green line starts to beat beside every bed'],
  ['airdrill',  7, 'gear',  'teeth',    'teethA',   'Air drill',       'a reclining chair with lamp and air drill'],
  ['incubator', 7, 'gear',  'birth',    'birthA',   'Newborn room',    'a glass incubator with a sleeping baby, and a monitor'],
  ['bed18',     7, 'beds',  4,          'ward',     'Four more beds',  'four beds: another row'],
  ['carer7',    7, 'hire',  'carer',    'staff',    'Seventh nurse',   'a seventh nurse joins'],
  ['group',     7, 'gear',  'mind',     'mindA',    'Music group',     'a circle of chairs, and people play together'],
  ['laser',     7, 'gear',  'eyes',     'eyesA',    'Eye laser',       'a white machine with a thin beam of light'],
  ['mri',       7, 'gear',  'scan',     'scanA',    'MRI scanner',     'the scanner is swapped for a bigger ring with coral light'],
  ['heli',      7, 'gear',  'rescue',   'rescueA',  'Rescue helicopter','a helicopter lands on the roof'],
  ['robotstore',7, 'gear',  'store',    'staff',    'Dispensing robot','a glass cabinet where an arm picks the medicine'],
  ['magnet',    7, 'gear',  'mind',     'mindA',    'Brain magnet',    'a coil on an arm and soft floating lights'],
  ['robot',     7, 'gear',  'surgery',  'surgeryA', 'Surgery robot',   'a robot with thin arms joins the surgeon']
].map(b => ({ id: b[0], st: b[1], kind: b[2], what: b[3], pad: b[4], cost: PRICE[b[0]], n: b[5], see: b[6] }));
const BUY = Object.fromEntries(BUYS.map(b => [b.id, b]));

/* ---------- production switches: secondary, can be changed at any time ---------- */
const ROUTES = {
  medicine: { n: 'Medicine', need: 'still', o: [['tea', 'Herb tea', 'Quick. Enough for everyone.'], ['drops', 'Strong drops', 'Fewer doses. People pay more.']] },
  ward:     { n: 'Beds', need: 'bed_5', o: [['short', 'Short stay', 'Many people. Uses much medicine.'], ['rest', 'Long rest', 'Fewer people. They pay more.']] },
  wash:     { n: 'Washing', need: 'handwash', o: [['both', 'Linen and tools', 'A bit of each.'], ['linen', 'Linen first', 'Good for beds and births.'], ['kit', 'Tools first', 'Good for operations.']] },
  mind:     { n: 'Music house', need: 'couch', o: [['music', 'Music for all', 'Everyone in the house feels better and pays more.'], ['talk', 'Talking', 'Fewer listen. Each pays much more.']] }
};

/* ---------- numbers of the rules ---------- */
const RULE = {
  mul: [1, 1.76, 3.06, 8.3, 25.2, 62.5, 170, 640],               // what everything pays, by stage: bigger place, harder work
  gearPay: .3, gearFast: .14, warmPay: .1,                // one generation up: pays more, works faster. Lamps, benches, shelf: everything pays more
  wardTime: [1, 1.2, 1.35, 1.6, 1.9, 2.2, 2.6, 2.9], wardGear: .16,
  walk: [5, 5.4, 5.8, 6.2, 7.2, 8.2, 8.8, 9.2], people: 3.4, worker: [3, 3.1, 3.3, 3.6, 4.1, 4.6, 5.2, 6],
  hands: [4, 7, 11, 16], load: [4, 7, 12, 18],             // you, and a carrier
  gate: [1, 2, 2, 2, 2, 2, 2],                            // the next building can be paid when no more than this many things of the stage are left. Its pad is there from the start and shows how many
  awayBuys: 3,                                             // away income is never more than the price of this many next things, or one minute of work when that is more, or a stage would be skipped
  padWait: .25, padPay: .7, swWait: .35, near: 2, sweep: 2.4, alone: 1.35, help: 1.5, carerBeds: 2.75,
  brew: 9.2, brewGear: .35, brewMakes: 2, herb: .142, herbGear: .35, grow: [1, 1.2, 2.6, 2.7, 2.9, 3, 3.6, 4],     // grow: pot and garden get this much better with each building
  wash: 3, washGear: .5, washHelp: 1.6, tube: .6, extraPay: 1.35,
  stock: { herb: [10, 3], med: [9, 4], linen: [8, 2], kit: [6, 1] },     // room for goods: at the start, more per stage
  gift: [12, 22, 600, .45],                                // a thankful person pays the rest: seconds without a purchase (early, later), early ends at, share you must have yourself
  self: .3, selfEvery: 7,                                  // at the fire, before there is a nurse: people get well slowly by themselves
  scene: 4.6, show: 3, endAfter: 8, awayAfter: 60, awayShare: .5, awayCap: 7200, start: 0
};

/* ---------- how every thing is used: the contract between the drawing and the rules ----------
   EQUSE[station][generation] = {
     units   [[dx, dy]...]   metres from spots[station]: a whole set of the thing stands at each. As many places as units
     patient { dx, dy, pose, lift, f, face, tool }   metres from the unit's middle. lift: PIXELS up from there to what they sit or lie on.
             face: 'ah' open mouth, 'sleep' closed eyes, 'patch' ... (o.face of drawPerson). An array: one for each unit
     staff   { dx, dy, pose, tool, f, lift }          the same for the one who treats. dy < 0: stands behind, drawn before the thing
             stool: 1 a stool, 2 an armchair: drawPerson draws it below them (o.stool, with o.drop = lift). back: 1 seen from behind
     hands   how many of the staff work here (nothing: one for each unit)
     front   1: drawEquip(..., 'front') has something that lies over the patient: blanket, chair arm, ring of the machine
     walk    [dx, dy]  where the patient gets on and off (nothing: just in front)
   }
   Station 'rescue' is the table in the rescue room: draw it as 'stretcher'. 'rescue' for drawEquip is the vehicle at spots.vehicle.
   Order on screen: staff with dy < 0, back, patient, front, staff with dy >= 0. All sizes are right as they are: never scale a unit.      */
const PAIR = [[-1.4, 0], [1.4, 0]], NEST = [[-1.6, 0], [1.2, 0]], ONE = [[0, 0]];
const EQUSE = (() => {
  const u = (units, patient, staff, front = 0, o = {}) => ({ units, patient, staff, front, ...o });
  const lie = (lift, o = {}) => ({ dx: 0, dy: 0, pose: 'lie', lift, f: 1, ...o }), rec = (dx, lift, o = {}) => ({ dx, dy: 0, pose: 'recline', lift, f: 1, ...o }), sit = (dx, lift, o = {}) => ({ dx, dy: 0, pose: 'chair', lift, f: 1, ...o });
  const st = (dx, dy, pose, tool, f = 1, o = {}) => ({ dx, dy, pose, tool, f, ...o });
  const bed = (g, lift) => u(ONE, lie(lift), g ? st(-1.32, .32, 'tend', g > 4 ? 'spoon' : 'cup') : st(-1.2, .15, 'kneel', 'cup'), g ? 1 : 0, { walk: [.2, .95] });
  return {
    ward: [bed(0, -3), bed(1, -2), bed(2, 0), bed(3, 0), bed(4, 1), bed(5, 2), bed(6, 3), bed(7, 5)],
    bones: [
      u(ONE, sit(-.3, 22), st(.75, .06, 'tend', 'splint', -1)),
      u(ONE, lie(38), st(1.3, .1, 'crank', 0, -1), 1),
      u(PAIR, lie(36), st(.12, -.42, 'tend', 'plaster', 1)),
      u(PAIR, lie(36), st(-.35, -.42, 'tend', 'plate', 1), 0)],
    teeth: [
      u(ONE, sit(-.2, 20, { face: 'ah' }), st(.6, .05, 'reach', 'pick', -1)),
      u(ONE, rec(-.05, 30, { face: 'ah' }), st(.14, -.42, 'tend', 'bow', -1), 1),
      u([[-1.2, 0], [1.2, 0]], rec(-.05, 30, { face: 'ah' }), st(.14, -.42, 'tend', 'pick', -1), 1),
      u(PAIR, rec(-.05, 32, { face: 'ah' }), st(.16, -.42, 'tend', 'drill', -1), 1),
      u(PAIR, rec(-.05, 34, { face: 'ah' }), st(.16, -.42, 'tend', 'drill', -1), 1)],
    birth: [
      u(ONE, rec(-.1, 8), st(1.05, .08, 'kneel', 'cloth', -1), 1),
      u(ONE, { dx: -.25, dy: 0, pose: 'leanback', lift: 24, f: 1 }, st(.85, .1, 'kneel', 'cloth', -1), 1),
      u(NEST, rec(-.35, 30), st(0, -.42, 'tend', 'cloth', -1), 1),
      u(NEST, rec(-.35, 32), st(0, -.42, 'tend', 'cloth', -1), 1),
      u(NEST, rec(-.35, 34), st(0, -.42, 'tend', 'cloth', -1), 1)],
    eyes: [
      u(ONE, rec(-.1, 26), st(.3, -.42, 'tend', 'jug', -1), 1),
      u(ONE, sit(-.55, 22), st(.95, .04, 'tend', 'glasses', -1)),
      u(PAIR, sit(-.6, 24), st(.16, .06, 'point', 'pointer', 1)),
      u(PAIR, sit(-.6, 24), st(.95, .04, 'lookin', 0, -1), 1),
      u(PAIR, lie(36), st(.6, -.42, 'press', 0, -1), 1)],
    mind: [
      u(PAIR, sit(0, 20), st(1.4, .4, 'play', 'lute', -1, { lift: 18, stool: 1 }), 0, { hands: 1 }),
      u(PAIR, rec(-.25, 26), st(.95, .5, 'write', 'pad', -1, { lift: 20, stool: 2 }), 0),
      u([[-1.75, 0], [0, -.15], [1.75, 0]], [sit(0, 24, { pose: 'play', tool: 'shaker' }), sit(0, 24, { pose: 'play', tool: 'drum' }), sit(0, 24, { pose: 'play', tool: 'shaker', f: -1 })], st(.88, .6, 'play', 'lute', 1, { lift: 18, stool: 1 }), 0, { hands: 1 }),
      u([[-1.95, 0], [0, 0], [1.95, 0]], sit(-.1, 26), st(.5, -.42, 'press', 0, -1), 1, { hands: 1 })],
    surgery: [
      u(ONE, lie(36), st(.15, -.42, 'tend', 'needle', 1), 1),
      u(ONE, lie(36, { face: 'sleep' }), st(-.1, -.42, 'tend', 'mask', -1), 1),
      u(PAIR, lie(38, { face: 'sleep' }), st(.1, -.42, 'tend', 'needle', 1), 1),
      u(PAIR, lie(38, { face: 'sleep' }), st(.1, -.42, 'tend', 'scope', 1), 1),
      u(PAIR, lie(38, { face: 'sleep' }), st(1.5, .1, 'press', 0, -1), 1)],
    rescue: [u(ONE, lie(30), st(-.1, -.42, 'tend', 'bandage', 1), 1), u(ONE, lie(34), st(-.1, -.42, 'tend', 'bandage', 1), 1), u(PAIR, lie(34), st(-.1, -.42, 'tend', 'bandage', 1), 1)],
    scan: [u(ONE, lie(36), st(1.7, .3, 'press', 0, -1), 1), u(ONE, lie(36), st(1.7, .3, 'press', 0, -1), 1)],
    wash: [0, 1, 2, 3, 4].map(g => u(ONE, null, g === 3 ? st(0, .42, 'scrub', 0, 1, { back: 1 }) : g === 4 ? st(.72, .25, 'press', 0, -1) : st([-.75, -.95, -1.22][g], .12, g ? 'scrub' : 'kneel', 'cloth'))),
    bench: [u(ONE, [sit(-.45, 18), sit(.45, 18)], null), u(ONE, [sit(-.75, 20), sit(0, 20), sit(.75, 20)], null)]
  };
})();
/* one round of movement of drawEquip(station, generation), in seconds: at t and t + this it looks the same. When busy is 0 nothing moves at all,
   except 'heart': the fire in the middle never goes out */
const EQLOOP = { ward: [1, 1, 1, 1, 1, 1, 1, 2], bones: [1, 2, 1, 2], teeth: [1, 1, 1, 1, 1], birth: [1, 2, 2, 2, 2], eyes: [2, 1, 1, 2, 2], mind: [1, 1, 1, 2], surgery: [1, 2, 2, 2, 2], stretcher: [1, 2, 2], rescue: [1, 1, 1], scan: [4, 4], wash: [2, 2, 2, 1, 2], medicine: [1, 1, 2, 2, 2], store: [1, 1, 1, 8], garden: [2, 2, 2, 2], light: [1, 1, 1], bench: [1, 1], desk: [1], tubes: [2], heart: [2, 2, 2, 2, 2, 2, 2, 2] };
const useGen = (k, g) => EQUSE[k][clamp(g, 0, EQUSE[k].length - 1)];
