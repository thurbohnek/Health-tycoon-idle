/* ===== hold a finger on anything to learn what it is ==========================================
   Three parts:  1 INFO, the words, only data, by id   2 what lies under the finger   3 the bubble and the finger itself
   A new stage only needs new words here: node src/check-info.mjs tells what is missing, and whether a text gives away something that comes later.
   Every text is one to three short sentences. Years only when docs/atlas or docs/research has them. No advice about health.
   A new kind of thing in the picture: one more line in infScene (stands still) or infLive (moves).
================================================================================================= */
const INFO = {
  /* equipment, station by station, one text for each generation in GENS. The name comes from GENS. At most two sentences: a pad adds one */
  gear: {
    ward: [
      'A woven mat to lie down on. People rest here until they feel better.',
      'Reeds keep people off the cold floor. They rest better, so they are up again sooner.',
      'Clean cloth and a blue blanket on every bed.',
      'A real wooden bed with a warm blanket. Around the year 860, a monastery in Sri Lanka had 31 rooms for people who were ill.',
      'Thick wool keeps the cold out on long nights.',
      'A strong iron bed. From 1854 Florence Nightingale used clean rooms and careful counting to make places like this better.',
      'This bed rolls to where it is needed. In 1909 a bed in three parts that could bend was made in the USA.',
      'The screen keeps watch day and night. One of the first wards that watched people this closely opened in Copenhagen in 1953.'],
    medicine: [
      'Crushes herbs to powder, so each batch is ready sooner. People have used mortars since about 35,000 BC, and still do.',
      'Herbs and jars, sorted and close at hand. Nobody has to search.',
      'Heats the herbs and catches the drops that come out. Around the year 900 this was used to make purer medicine.',
      'Presses powder into pills that are all the same size. William Brockedon got a patent for it in England in 1843.',
      'Mould grows in these tanks and makes penicillin. From 1941 big tanks made enough for very many people.'],
    store: [
      'Medicine for the beds waits here. Keep it filled, and nobody has to wait.',
      'Recipes written on clay, so nobody has to guess. One old tablet from Nippur, from about 2400 BC, holds 15 of them.',
      'Painted jars with a narrow waist, easy to grab from a full shelf. Jars like these were used around the Mediterranean in the 1300s.',
      'An arm behind the glass picks out the right medicine. Cabinets that hand out medicine became common from the 1980s.'],
    garden: [
      'Herbs that grow here all by themselves. They become medicine.',
      'A tidy bed where herbs grow faster than in the wild.',
      'Twice the green, and twice the bees.',
      'Every herb has its own row. In the Middle Ages, monks grew herbs for their own pharmacies.'],
    wash: [
      'Water to wash linen in. Clean linen makes people feel at home.',
      'Two basins and a lot of foam. Something like soap was made in Babylon as early as 2800 BC.',
      'Big enough for the linen of a whole day.',
      'Running water for everybody. In 1847 Ignaz Semmelweis showed in Vienna that clean hands kept new mothers well.',
      'Hot steam under pressure makes tools truly clean. Charles Chamberland made one in France in 1879.'],
    bones: [
      'Straight sticks and soft cloth hold a hurt arm still. People all over the world have done this for a very long time.',
      'Rope and a wheel pull a bone gently back into line. In Greece they used a bench like this about 400 BC.',
      'A wet bandage that turns hard as stone. Antonius Mathijsen used it in the Netherlands from 1851.',
      'Shows the bone without a single cut. The rays were found in Germany in 1895.'],
    teeth: [
      'Soft beeswax for a hole in a tooth. A tooth from about 4500 BC, found in Slovenia, had beeswax on it.',
      'A bow turns the drill. People drilled teeth with stone points as early as 7000 BC.',
      'Small bright tools, each made for one job. Around the year 1000 Al-Zahrawi in Cordoba drew more than 200 of them.',
      'The foot turns the wheel, and the wheel turns the drill. It came in 1871.',
      'Air spins this drill, and that is much faster than a foot. It came in 1957.'],
    birth: [
      'A soft mat and warm cloths, ready for somebody new.',
      'A chair to sit up in while the baby comes. Chairs like this are known from Egypt, from about 1450 BC.',
      'A proper bed, with a cradle beside it. In France, Angelique du Coudray went from village to village and taught midwives with a cloth doll.',
      'Curtains, clean sheets and a white cradle. From 1902 midwives in England had to be trained and registered.',
      'A glass box that keeps a very small baby warm. Stephane Tarnier used one in Paris in 1880.'],
    eyes: [
      'Clean water and salve for sore eyes. An English eye salve from about the year 900 still works against germs when it is tested today.',
      'Two lenses in a frame. Glasses were made in Italy around 1290 and gave older craftsmen their reading sight back.',
      'Big letters on top, small ones below. Herman Snellen made a chart like this in 1862, so that sight could be measured.',
      'A thin line of light shows the inside of the eye. Allvar Gullstrand showed a lamp like this in Sweden in 1911.',
      'A thin beam of light gives the front of the eye a new shape. This began in the 1980s.'],
    mind: [
      'Somebody plays, and thoughts slow down. In Edirne, a house from 1488 used music, scents and the sound of water.',
      'You talk, and somebody listens. In 1880 Bertha Pappenheim called this the talking cure.',
      'A circle of chairs where everybody plays along. Music became a job of its own in places like this in the 1900s.',
      'A coil that reaches the brain from the outside, without a cut. It was first used in Sheffield in 1985.'],
    surgery: [
      'A steady table in good light. The work here is quick and careful.',
      'With ether people sleep through it all. It was shown in Boston in 1846, and the news went round the world.',
      'The machine puffs a fine mist against germs. That was the idea of Joseph Lister, in 1871.',
      'A small camera shows the way, so a few small holes are enough. Kurt Semm did this in Germany in 1980.',
      'The surgeon sits at a desk and steers the thin arms. Robots like this have been in use since 2000.'],
    rescue: [
      'Fetches people who cannot walk here. In France, light wagons like this took those who needed it most first, from 1792.',
      'The same job, without the horse. The first ones drove in 1899.',
      'Lands on the roof when the road is too slow. Helicopters began to fetch people around 1950.'],
    scan: [
      'Takes many X-ray pictures and puts them together as thin slices. The first one was used in England in 1971.',
      'Uses a strong magnet to look inside, with no cut at all. The first scan of a whole body, in 1977, took almost five hours.'],
    light: [
      'Small flames along the wall. Everybody works better when they can see.',
      'Big lanterns that light the whole hall.',
      'Bright and even light, all evening long.'],
    bench: ['A place to sit while you wait. That makes the waiting shorter.', 'A row of painted seats. Nobody has to stand.'],
    desk: ['All coins are counted here. Nothing gets lost.']
  },
  /* what stands in the middle, stage by stage: [name, text] */
  heart: [
    ['The fire', 'The first fire. It keeps people warm, and it turns herbs into tea. People learned to control fire about 400,000 years ago.'],
    ['The fire', 'The same fire as before, now with two pots over it. Herbs go in, medicine comes out.'],
    ['Clay oven', 'The fire lives in an oven of clay now. Herbs go in, medicine comes out.'],
    ['Stone hearth', 'Three pots over one big hearth. It is still the fire from the first night.'],
    ['Brick stove', 'Pots on one side, copper on the other. The same fire keeps both of them hot.'],
    ['Iron stove', 'Black iron, and three doors with fire behind them. It boils all day.'],
    ['Boiler', 'A great green boiler. Look through the round window: the fire is still in there.'],
    ['The heart', 'Quiet and white. But look into the window in the middle: this is still the first fire.']],
  hire: {
    carer: 'Goes from bed to bed and helps people get well. More beds need more nurses.',
    gatherer: 'Walks between the garden and the pot, all day long, and knows every herb by its smell.',
    porter: 'Carries medicine and clean things to where they run out.',
    keeper: 'Walks round, picks up the coins and counts them twice.',
    bonesetter: 'Strong hands that know how a bone should lie.',
    toothhealer: 'Steady hands and a kind voice. Both are needed.',
    washer: 'Keeps the linen white. Without clean linen everything slows down.',
    midwife: 'Has welcomed more babies than anybody can count.',
    eyehealer: 'Looks very closely, and takes the time it needs.',
    surgeon: 'Calm, careful and always washed up to the elbows.',
    musician: 'Knows a song for almost every kind of day.',
    bearers: 'Two people and one stretcher. They are always on their way.',
    radiographer: 'Works the machine from the side, and tells people when to lie quite still.'
  },
  /* why somebody came: [name, is, was, what helps] */
  need: {
    belly: ['Sore tummy', 'has a sore tummy', 'had a sore tummy', 'Something warm to drink and a rest will do good.'],
    fever: ['Hot and tired', 'feels hot and tired', 'felt hot and tired', 'A bed and a cup of medicine are what is needed now.'],
    bone: ['Hurt arm', 'has hurt an arm', 'had hurt an arm', 'It has to be held still while it heals.'],
    tooth: ['Toothache', 'has a toothache', 'had a toothache', 'It hurts most when it is quiet.'],
    birth: ['A baby on the way', 'is going to have a baby', 'came here to have a baby', 'It can be any time now.'],
    eye: ['Blurry eyes', 'does not see well', 'did not see well', 'Everything looks like mist.'],
    deep: ['Something deep inside', 'needs an operation', 'needed an operation', 'It is good to have somebody near who is calm.'],
    mind: ['Heavy thoughts', 'has heavy thoughts', 'had heavy thoughts', 'It helps that somebody listens.'],
    wound: ['Hurt on the road', 'was hurt on the way', 'was hurt on the way', 'Somebody has to look at it soon.'],
    scan: ['A look inside', 'needs a picture of the inside', 'needed a picture of the inside', 'You only have to lie still.']
  },
  goods: {
    herb: 'Fresh herbs from the garden. Bring them to the {heart}, and they become medicine.',
    med: 'Made from the herbs. Carry it to where people wait for it.',
    linen: 'Washed, dried and folded. People pay more for a clean bed.',
    kit: 'Clean tools for the operations. Every operation needs a new set.'
  },
  /* rooms and houses: what goes on in there */
  room: {
    bones: ['bones', 'Arms and legs that were hurt are put right in here.'], teeth: ['teeth', 'Nobody looks forward to it. Everybody is glad afterwards.'], birth: ['births', 'People come in as two and go home as three.'],
    eyes: ['eyes', 'People come in with blurry eyes and see the leaves on the trees when they go.'], mind: ['calm', 'Soft light, soft chairs and no hurry.'], surgery: ['operations', 'Here it is quiet, clean and very bright.'],
    rescue: ['rescue', 'Those who come by ambulance are helped here first.'], scan: ['pictures', 'One big machine and a thick door.'], wash: ['washing', 'Linen comes in grey and goes out white.'], store: ['herbs', 'A garden inside the house, with light all day.']
  },
  /* what lies on the floor or is built in one go. id from BUYS -> text on its pad */
  buy: {
    mat2: 'A second mat, so that two people can rest at the same time.', mat3: 'One more mat. Three people can rest at the same time.', bed4: 'One more place to rest.', bed5: 'One more bed, under the back wall.', bed7: 'Two more people can stay.', bed8: 'One more bed in the row.', bed10: 'Two more beds by the windows.', bed14: 'A whole new row: four more people can stay.', bed18: 'Four more beds. The ward is full of them now.',
    basket1: 'A basket on your back and on every carrier. Everybody carries more on each trip.', basket2: 'Two baskets on a pole across the shoulders. Everybody carries much more.', cart: 'A small cart to push. Everybody carries a tall load on each trip.',
    eyehouse: 'A house of its own for people who do not see well.', mindhouse: 'A house for people with heavy thoughts. There will be music in it.',
    tubes: 'Brass tubes that blow medicine through the house, so nobody has to carry it all.',
    hut: 'Clay walls and a roof of straw, right around the fire.', house: 'Thick walls of mud brick, an oven, and a room for teeth.', hall: 'Timber and stone, a great hearth, rows of beds and a corner for washing.', cloister: 'Stone arches, a bigger hall, and a small house beside it for births.', infirmary: 'Brick walls, tall windows, and a house for operations.', hospital: 'All the small houses become one, with floors above and a sign over the door.', modern: 'Glass and white walls, many floors, and a machine that can look inside people.'
  },
  route: { medicine: 'Here you choose how the medicine is made.', ward: 'Here you choose how long people stay in bed.', wash: 'Here you choose what is washed first.', mind: 'Here you choose what the music house is for.' },
  /* the building itself, stage by stage. hall: the floor you walk on, wall: the wall at the back, up: what is above it, front: the low wall towards you */
  place: [
    { hall: ['By the fire', 'Bare earth, warm from the fire. This is where it all begins.'], out: ['Open land', 'Grass, stones and a lot of sky.'] },
    { hall: ['The hut', 'A floor of earth and a roof over the fire. The rain stays outside.'], wall: ['Clay wall', 'Clay and straw. It keeps the wind out and the warmth in.'], up: ['Straw roof', 'Thick straw with a hole in the middle. That is the way out for the smoke.'], front: ['Low clay wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the hut', 'Grass, stones and a path that more and more people find.'] },
    { hall: ['The house', 'Clay tiles on the floor, cool in summer and warm near the oven.'], wall: ['Mud-brick wall', 'Bricks of mud and straw, dried in the sun. Herbs hang here to dry.'], up: ['Flat roof', 'A roof you can stand on, with a round top over the oven.'], front: ['Low brick wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the house', 'Grass, a fence and a well-used path.'] },
    { hall: ['The long hall', 'Wooden planks, a high ceiling and beds along the walls.'], wall: ['Stone wall', 'Heavy stones below and dark timber above. The hall stays warm.'], up: ['Upper floor', 'Timber, small windows and a steep roof. The healers sleep up there.'], front: ['Low stone wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the hall', 'Grass and a road with room for a wagon.'] },
    { hall: ['The great hall', 'Big stones, worn smooth by many feet.'], wall: ['Wall with shelves', 'White stone, arches and shelves full of jars.'], up: ['Gallery and roof', 'A long gallery with arches, under a roof of red tiles.'], front: ['Low stone wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the hall', 'Stone paving, grass and lamps along the road.'] },
    { hall: ['The ward', 'Red tiles that are washed every single morning.'], wall: ['Tiled wall', 'Tiles are quick to wipe clean. The old fireplace is still there.'], up: ['Upper floors', 'Brick, white stone and tall windows. Up there people work, eat and sleep.'], front: ['Low brick wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the infirmary', 'Paving, hedges and benches in the sun.'] },
    { hall: ['The big ward', 'Light tiles, high windows and room for everybody.'], wall: ['White wall', 'Tiles below and big windows above. The old fireplace is still there.'], up: ['Upper floors', 'More wards, kitchens and quiet rooms. A light is always on.'], front: ['Low wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the hospital', 'Paving, flowers and a place for the ambulance.'] },
    { hall: ['The great ward', 'A shining floor, so clean that the lamps are mirrored in it.'], wall: ['Glass wall', 'Glass and white panels let the daylight in.'], up: ['Upper floors', 'Floor above floor, with glass from top to bottom. Hundreds of people work up there.'], front: ['Low wall', 'You can look in over it. In truth it goes all the way up.'], out: ['Outside the hospital', 'Hedges, benches and a busy street.'] }],
  /* everything else in the picture: [name, text] */
  thing: {
    tree: ['Tree', 'It was here before you came. There is good shade under it.'], bushes: ['Bushes', 'Something small lives in there. You only hear it.'], rock: ['Rock', 'Heavy, old and in no hurry.'], plant: ['Wild flowers', 'Nobody planted them. They came back this year too.'], grass: ['Tall grass', 'It moves with the wind.'], reed: ['Reeds', 'They grow where the ground is wet. Good for mats.'],
    wood: ['Firewood', 'Dry logs for the fire. Somebody always brings more.'], rack: ['Drying rack', 'Herbs hang here until they are dry.'], log: ['A log', 'Just right to sit on.'], bowls: ['Bowls', 'Washed and set out to dry.'],
    fence: ['Fence', 'It keeps the goats out of the herbs. Most of the time.'], hedge: ['Hedge', 'Cut straight every spring.'], flowers: ['Flower bed', 'People stop here on their way in. It cheers them up.'], lamp: ['Street lamp', 'Shows the way in after dark.'], seat: ['Bench outside', 'For fresh air, and for those who wait for somebody.'],
    metro: ['Underground', 'A train stops down there. People come up these stairs all day.'], wagon: ['Farm wagon', 'On its way to the market with a full load.'], cover: ['Covered wagon', 'It brings people and good news from far away.'], horse: ['Horse', 'Knows the road by heart.'], ambulance: ['Ambulance', 'It drives past with the lights on. Other cars let it through.'], car: ['Car', 'Somebody on the way to work, or on the way home.'],
    stream: ['The stream', 'Clear, cold water from the hills.'], road: ['The road', 'It gets busier the better this place gets.'], path: ['The path', 'Made by the feet of everybody who came here.'], crossing: ['Crossing', 'Cars stop here for people on their way in.'], hills: ['The land beyond', 'Fields, trees and hills. People come here from far away.'], sky: ['The sky', 'It has looked like this all along.'],
    plot: ['Marked ground', 'Rope and pegs show how big the next building will be.'], window: ['Window', 'Somebody up there is looking out at you.'], hole: ['Window', 'It lets the light in and the warm air out.'], arch: ['Arch in the gallery', 'A dry place to walk when it rains.'], sign: ['The sign', 'So that everybody can find the way.'], clock: ['The clock', 'It is always right, twice a day at least.'], bell: ['The bell', 'It rings when help is needed.'], flag: ['Flag', 'You can see it from far down the road.'], chimney: ['Smoke', 'Somebody keeps the fire going.'],
    lift: ['The lift', 'Up and down all day, and all night.'], heli: ['Rescue helicopter', 'It lands up here when the road is too slow.'], deck: ['Round roof', 'Wide, flat and strong. You can see the whole town from up here.'], dish: ['Radio dish', 'It talks with the ambulances.'], flame: ['The flame on the roof', 'A sign of light. It stands for the first fire.'], wall_lamp: ['Lamp on the wall', 'It burns when the rest of the house sleeps.'], inner: ['Inner wall', 'It keeps the rooms quiet. It is drawn low, so that you can look in.'], badge: ['Sign at the door', 'The picture tells what the room is for.'], door: ['The door', 'It is never locked.'], roof: ['Roof', 'It keeps the rain out.'], awning: ['Cloth roof', 'Shade in summer and a dry spot when it rains.'],
    table: ['Rescue table', 'People from the ambulance are looked at here first.'], tubes: ['Air tubes', 'Capsules shoot through the brass tubes and bring medicine to where it runs out.'], tray: ['Empty spot', 'Goods are put down here.'], sitter: ['Taking a rest', 'Only sitting down for a bit. It is nice here.'], gift: ['From your friends', 'People were glad about the new building and left this for you.'], coins: ['Coins', 'People leave what they can when they are well again. Walk past to pick them up.'],
    neck: ['The red sign', 'This holds everything up right now. Fix it, and it all goes faster.'], you: ['You', 'This is you. You lit the fire, and you help wherever you are needed.'], portrait: ['This is you too', 'You are outside the picture right now. A tap here brings you back.'], arrow: ['The arrow', 'It points to the next good thing to do.'], lit: ['The way you walk', 'You are on your way there.']
  },
  /* cards and buttons */
  hud: {
    coin: ['Your coins', 'People leave them when they are well again. You spend them on the round stones.'], goal: ['What to do now', 'One good next step. A tap shows you where it is.'], next: ['The next building', 'This is what you work towards. The bar shows how far you are.'], mapO: ['Map', 'Shows the road you have walked, and what is true about it.'], menuO: ['Menu', 'Choices about the work, and the settings.'], skip: ['Skip ahead', 'Only for this test: puts up the next building at once.'], toast: ['A short message', 'It goes away by itself.'], speed: ['Speed sign', 'Only for this test: shows how fast the game runs on your phone.'],
    tCare: ['Work', 'Choices about how the work is done.'], tSet: ['Settings', 'Sound, zoom and starting over.'], close: ['Close', 'Back to the game.'], show: ['Show me', 'Takes you to the green stone where this is changed.'], snd: ['Sound', 'Turns the sound on or off.'], zoom: ['Normal zoom', 'Back to the size the game started with.'], spd: ['Show speed', 'Only for this test: shows how fast the game runs on your phone.'], nums: ['Jump to a building', 'Only for this test: goes straight to the start of that building.'], restart: ['Restart', 'Starts again from the fire. It asks you first.'], yes: ['Yes, restart', 'Everything starts again from the first fire.'], no: ['No, keep it', 'Nothing changes.'],
    mapB: ['Back', 'Back to the game.'], keep: ['Keep playing', 'Your place stays open.'], endR: ['Replay', 'Shows the whole story once more.'], endM: ['Map', 'Shows the road you have walked.'], again: ['Start over', 'Starts again from the first fire.'], card: ['Card', 'It tells what you see here.']
  },
  map: { road: ['Your road', 'Every stop is something you have done yourself.'], land: ['The land', 'You have walked through all of this.'], mist: ['Mist', 'Nobody has walked there yet.'], card: ['Card', 'It tells about the place you tapped.'] }
};
/* the words on a pad: for things that are already described, the same words */
const infoBuy = b => INFO.buy[b.id] || (b.kind === 'gear' ? (INFO.gear[b.what] || [])[infoGen(b)] : b.kind === 'hire' ? INFO.hire[b.what] : null);
const infoGen = b => (FROM_NONE.includes(b.what) ? -1 : 0) + BUYS.filter(q => q.kind === 'gear' && q.what === b.what).indexOf(b) + 1;
/* what people can pay with in stage n (the readers can be bought late), the words for a garden, and rooms that have a name of their own */
const infKinds = n => n > 9 ? ['thread'] : n > 8 ? ['door'] : n > 7 ? ['cash', 'card', 'tap'] : n > 6 ? ['cash', 'card'] : [['gifts', 'gifts', 'silver', 'coins', 'coins', 'coins', 'cash'][n]], infDecor = d => INFO.decor[d.id] || INFO.decor[d.kind];
const ROOMT = { home: 'Home for old people', school: 'The school', pool: 'The pool', sunward: 'Sun ward', sunward2: 'Sun ward', kids: "Children's house", vaccine: 'Vaccine hall', lab: 'The lab', rounds: 'Clinics on the road', limbs: 'Workshop for limbs', organs: 'New organs', vats: 'Organ garden', sleep: 'House of sleep', micro: 'Micro medics', town: 'Town care', memory: 'Room for memories' };
/* for check-info.mjs: a list of everything that has no words */
function infoMissing() {
  const no = [], two = v => Array.isArray(v) && v[0] && v[1], need = (ok, s) => { if (!ok) no.push(s); };
  for (let n = 0; n <= LAST; n++) for (const k of infKinds(n)) { const P_ = INFO.pay[k] || {}; need(two(P_.sum), 'money ' + k); if (n < 7 || k === 'cash') need(two(P_.lie), 'money on the floor ' + k); } for (const k of ['card', 'tap', 'cash', 'silver']) need(two(INFO.pay[k].stand), 'counter ' + k); need(two(INFO.pay.thanks.lie), 'thank-you');
  for (const b of BUYS) if (b.kind === 'head') need(two(INFO.head[b.what]), 'head ' + b.what); RIDES.forEach(r => r && need(two(INFO.ride[r.kind]), 'ride ' + r.kind)); STAGES.forEach((s, n) => { for (const d of s.decor || []) need(infDecor(d), 'garden ' + d.id + ' in stage ' + n); for (const k in s.heads || {}) need(two(INFO.head[k]), 'head ' + k); }); for (const k in INFO.part) need(two(INFO.part[k]), 'part ' + k); for (const r in ROOMT) need(INFO.room[r], 'room name ' + r);
  for (const k in GENS) GENS[k].forEach((g, i) => need((INFO.gear[k] || [])[i], 'equipment ' + k + ' ' + i + ' (' + g.n + ')')); for (const b of BUYS) need(infoBuy(b), 'purchase ' + b.id); for (const k in HIRES) need(INFO.hire[k], 'staff ' + k); for (const k in GOODS) need(INFO.goods[k], 'goods ' + k); for (const r in ROUTES) need(INFO.route[r], 'route ' + r);
  for (const k in CARE) for (const n of CARE[k].needs) need((INFO.need[n] || []).length === 4, 'need ' + n); STAGES.forEach((s, n) => { need(two(INFO.heart[n]), 'heart ' + n); for (const q of ['hall', 'out', ...(s.w ? ['wall', 'up', 'front'] : [])]) need(two((INFO.place[n] || {})[q]), 'place ' + n + ' ' + q); for (const r of s.rooms.concat(s.houses)) need(two(INFO.room[r.id]), 'room ' + r.id + ' in stage ' + n); });
  for (const p of PLACES) need(p.t && p.w && p.s, 'map place ' + p.k); for (const g of ['thing', 'hud', 'map']) for (const k in INFO[g]) need(two(INFO[g][k]), g + ' ' + k); return no;
}
/* every text with the stage where it can first be seen, and the names it may use itself */
function infoAll() {
  const o = [], add = (id, st, ...s) => o.push({ id, st, s: s.filter(Boolean).join(' ') }), first = (k, i) => { const b = BUYS.filter(b => b.kind === 'gear' && b.what === k)[FROM_NONE.includes(k) ? i : i - 1]; return b ? b.st : k in CARE ? CARE[k].from : k === 'wash' ? 3 : 0; }, room = k => STAGES.findIndex(s => s.rooms.concat(s.houses).some(r => r.id === k));
  for (const k in INFO.gear) INFO.gear[k].forEach((t, i) => add('gear ' + k + ' ' + i, first(k, i), GENS[k][i].n, t)); for (const b of BUYS) add('buy ' + b.id, b.st, b.n, infoBuy(b)); INFO.heart.forEach((t, n) => add('heart ' + n, n, ...t)); INFO.place.forEach((p, n) => { for (const k in p) add('place ' + n + ' ' + k, n, ...p[k]); }); for (const k in INFO.room) add('room ' + k, room(k), ...INFO.room[k]);
  for (const k in CARE) for (const n of CARE[k].needs) add('need ' + n, CARE[k].from, ...INFO.need[n]); for (const k in INFO.hire) add('hire ' + k, (BUYS.find(b => b.kind === 'hire' && b.what === k) || { st: 0 }).st, HIRES[k].n, INFO.hire[k]); for (const g in INFO.goods) add('goods ' + g, { herb: 0, med: 0, linen: 3, kit: 5, vac: 9, organ: 10 }[g], GOODS[g].n, INFO.goods[g]); const PS = { gifts: 0, silver: 2, coins: 3, cash: 6, card: 7, tap: 8, door: 9, thread: 10, thanks: 7 }; for (const k in INFO.pay) for (const q in INFO.pay[k]) add('pay ' + k + ' ' + q, PS[k], ...INFO.pay[k][q]); for (const k in INFO.part) add('part ' + k, { ring: 9, kids: 9, hill: 9, white: 10, base: 10, towerW: 10, towerE: 10, ways: 10, sky: 11 }[k] || 8, ...INFO.part[k]); const dec = {}; STAGES.forEach((s, n) => (s.decor || []).forEach(d => { if (!dec[d.id]) { dec[d.id] = 1; add('garden ' + d.id, n, d.name || d.n, infDecor(d)); } })); for (const k in INFO.head) add('head ' + k, BUYS.find(b => b.kind === 'head' && b.what === k).st, ...INFO.head[k]); for (const k in INFO.ride) add('ride ' + k, k === 'floor' ? 8 : 10, ...INFO.ride[k]);
  for (const r in INFO.route) add('route ' + r, BUY[ROUTES[r].need].st, ROUTES[r].n, INFO.route[r]);
  const from = { lamp: 4, seat: 4, hedge: 5, flowers: 5, metro: 7, wagon: 3, horse: 3, cover: 6, ambulance: 7, car: 7, crossing: 7, window: 3, arch: 4, sign: 5, clock: 5, bell: 4, flag: 4, lift: 7, heli: 7, deck: 7, dish: 7, flame: 7, wall_lamp: 1, fence: 2, table: 6, tubes: 6, gift: 1, keep: 8, guest: 8, glasslift: 8, stop: 8, bus: 8, tram: 9, bike: 9, boat: 9, home_: 8, wharf: 9, fall: 11, tower: 8, lighttower: 9, drone: 9, bot: 10, cls: 8, heli2: 9, river: 9, water: 8, door: 1, inner: 2, badge: 1, roof: 1, awning: 1, hole: 2, chimney: 1 }; for (const k in INFO.thing) add('thing ' + k, from[k] || 0, ...INFO.thing[k]); for (const k in INFO.hud) add('hud ' + k, 0, ...INFO.hud[k]); for (const k in INFO.map) add('map ' + k, 0, ...INFO.map[k]); return o;
}

/* =====================================================================================================
   2  what lies under the finger. Everything is a box where it is really drawn; the smallest box wins.
   To know where the ready-made pictures lie, the same drawing code is run once with a pen that only writes down boxes.
===================================================================================================== */
function infPen() {
  let a = [1, 0, 0, 1, 0, 0]; const st = [], out = [], mul = (A, B, C, D, E, F) => { const [p, q, r, s, e, f] = a; a = [p * A + r * B, q * A + s * B, p * C + r * D, q * C + s * D, p * E + r * F + e, q * E + s * F + f]; }, no = () => ({ addColorStop() { } });
  const pen = { gl: 1, ga: 1, globalAlpha: 1, save() { st.push(a); }, restore() { a = st.pop() || a; }, translate(x, y) { mul(1, 0, 0, 1, x, y); }, scale(x, y) { mul(x, 0, 0, y, 0, 0); }, rotate(r) { const s = sin(r), k = cos(r); mul(k, s, -s, k, 0, 0); }, transform: mul, echo: (k, h, f) => f(),
    pic(e, x = 0, y = 0) { if (!e || !e.k) return; const L = []; let B = [1e9, 1e9, -1e9, -1e9]; for (const q of e.s.concat(e.r ? e.r[0] : [])) { if (!q) continue; const b = [1e9, 1e9, -1e9, -1e9]; for (const [X, Y] of [[q.x, q.y], [q.x1, q.y], [q.x, q.y1], [q.x1, q.y1]]) { const u = a[0] * (X + x) + a[2] * (Y + y) + a[4], v = a[1] * (X + x) + a[3] * (Y + y) + a[5]; b[0] = min(b[0], u); b[1] = min(b[1], v); b[2] = max(b[2], u); b[3] = max(b[3], v); } L.push(b); B = [min(B[0], b[0]), min(B[1], b[1]), max(B[2], b[2]), max(B[3], b[3])]; } if (L.length) out.push({ k: e.k, b: B, L }); } };
  return { out, c: new Proxy(pen, { get: (t, k) => k in t ? t[k] : no, set: (t, k, v) => { t[k] = v; return true; } }) };
}
const infDraw = f => { const p = infPen(); try { f(p.c); } catch (_) { } return p.out; }, infUnion = L => L.reduce((a, q) => [min(a[0], q.b[0]), min(a[1], q.b[1]), max(a[2], q.b[2]), max(a[3], q.b[3])], [1e9, 1e9, -1e9, -1e9]);
const INFP = [[/^b3tree|^tree|^palm/, 'tree', 1], [/^b3copse/, 'bushes', 1], [/^rock/, 'rock', 1], [/^plant\d/, 'plant'], [/^grass/, 'grass'], [/^reed/, 'reed'], [/^b3campw/, 'wood'], [/^b3campr/, 'rack'], [/^b3campl/, 'log'], [/^b3campb/, 'bowls'], [/^b3fence/, 'fence'], [/^b3hedge/, 'hedge'], [/^b3bed|^planter/, 'flowers'], [/^b3lamp|^lamppost/, 'lamp'], [/^bench|^seat/, 'seat'], [/^b3metro/, 'metro'], [/^b3horse/, 'horse'], [/^b3wag0/, 'wagon'], [/^b3wag/, 'cover'], [/^b3car1/, 'ambulance'], [/^b3car/, 'car'], [/^hillsH/, 'home_'], [/^hillsW/, 'wharf'], [/^hillsB/, 'boat'], [/^mgstop/, 'stop'], [/^mgbus/, 'bus'], [/^mgtram/, 'tram'], [/^mgcyc|^mgbikes/, 'bike']];
/* a list by stage: later stages use the last one until they get their own */
const infBy = (L, n) => L[min(n, L.length - 1)], infKind = k => INFP.find(q => q[0].test(k));
/* what stands still, once for each building and each set of side houses. b: box in world px, y: how far in front, L: the pieces of something that hides what is behind it, over: hangs in front of windows */
const INFS = { key: '', L: [] };
function infScene() {
  const n = S.stage, s = ST_(), hs = HOUSES(n), key = n + hs.map(h => h.id).join() + PIC.ver + S.c.tubes + GEN_(); if (INFS.key === key) return INFS.L; const L = [], add = (id, b, y, o) => { if (b && b[0] < 1e8) L.push({ id, b, y, ...o }); };
  for (const q of propsOf(n, hs)) for (const o of infDraw(c => q.draw(c, 0))) { const k = infKind(o.k); if (k) add('thing:' + k[1], o.b, q.y, { oval: k[2] }); }
  const O = { view: [-1e5, -1e5, 1e5, 1e5], light: gen('light'), heli: 0 }, big = (id, L_, y, o) => { for (const q of L_) add(id, q.b, y, { L: q.L, big: 1, ...o }); };
  if (n >= BIG) return infLate(n, s, L, add, key, O);
  for (const q of itemsOf(n, hs)) { const D = infDraw(c => q.draw(c, 0, O)); for (const o of D) { const k = o.k; if (k.startsWith('big|')) { const h = /^big\|h([a-z]+)\d/.exec(k), id = h ? 'house:' + h[1] : 'place:'; if (k.endsWith('wall')) big(h ? id : 'place:up', [o], q.y); else if (k.endsWith('roof')) big(h ? 'thing:roof' : 'place:up', [o], q.y); else if (k.endsWith('front')) { /* the posts at the door make its box too high: what hides things is only the low wall */ const t = q.y * MY - (Build.ST[n].hf || 24); big(h ? id : 'place:front', [{ b: [o.b[0], t, o.b[2], o.b[3]], L: o.L.map(b => [b[0], max(b[1], t), b[2], b[3]]).filter(b => b[3] > b[1]) }], q.y); } } else if (k.startsWith('b3wl')) { add('light', [o.b[0] - 6, o.b[1] - 6, o.b[2] + 6, o.b[3] + 14], q.y); } else if (k.startsWith('b3outbones') || k.startsWith('b3outrescue')) add('thing:awning', [o.b[0], o.b[1], o.b[2], o.b[1] + 90], q.y + 6); else if (k.startsWith('b3w')) add(abs(o.b[2] - o.b[0] - 42) < 3 && o.b[3] - o.b[1] < 45 ? 'thing:badge' : 'thing:inner', o.b, q.y); } }
  /* windows, bells and so on come with the building */
  const live = (k, cx, cy, y, yN) => { for (const p of ['wall', 'roof']) { const v = window.LIVE_ && LIVE_[k + p]; if (!v) continue; const at = (id, x0, y0, x1, y1, o) => add('thing:' + id, [cx + x0, cy + y0, cx + x1, cy + y1], y, { up: 1, ...o }); for (const w of v.win || []) at(w[4] ? 'arch' : n < 3 ? 'hole' : 'window', w[0], w[1], w[0] + w[2], w[1] + w[3]); for (const w of v.smoke || []) at('chimney', w[0] - 22, w[1] - 60, w[0] + 26, w[1] + 34); for (const w of v.flag || []) at('flag', w[0] - 6, w[1] - 14, w[0] + 52, w[1] + 40); for (const w of v.clock || []) at('clock', w[0] - w[2], w[1] - w[2], w[0] + w[2], w[1] + w[2]); for (const w of v.bell || []) at('bell', w[0] - 20, w[1] - 26, w[0] + 20, w[1] + 22); for (const w of v.lift || []) at('lift', w[0] - 20, min(w[1], w[2]), w[0] + 20, max(w[1], w[2]), { over: 1 }); for (const w of v.heli || []) { at('deck', w[0] - 190, w[1] - 31, w[0] + 190, w[1] + 40); if (gen('rescue') > 1) at('heli', w[0] - 138, w[1] - 108, w[0] + 138, w[1] + 24); } for (const w of v.spin || []) at('dish', w[0] - 40, w[1] - 46, w[0] + 40, w[1] + 24); if (n > 6) for (const w of v.lamp || []) if (w[2] > 80) at('flame', w[0] - 92, w[1] - 36, w[0] + 92, w[1] + 34, { over: 1 }); } };
  const B = Build.ST[n]; if (s.w) { const cx = 30 * M, cy = 22 * MY, yN = (22 - s.d / 2) * MY, X0 = (30 - s.w / 2) * M, X1 = (30 + s.w / 2) * M; live('m' + n, cx, cy, 22 - s.d / 2); add('place:wall', [X0, yN - B.H, X1, yN], 22 - s.d / 2, { big: 1 });
    if (n > 4) { const w = n < 6 ? 125 : n < 7 ? 165 : 210, t = yN - B.H, y0 = n < 6 ? t - 14 : n < 7 ? t - 2 : t - 96, h = infBy([32, 44, 54], n - 5); add('thing:sign', [cx - w, y0, cx + w, y0 + h], 22 - s.d / 2, { over: 1 }); } /* the outer walls at the sides */ for (const [a, b] of [[X0 - B.side * .8, X0], [X1, X1 + B.side * .8]]) add('place:wall', [a, yN - B.H, b, (22 + s.d / 2) * MY], -50);
    for (const [x, y, w] of [s.door, ...(s.gates || [])]) for (const q of [-1, 1]) add('thing:door', [(x + q * w / 2) * M - 20, y * MY - infBy([0, 62, 66, 84, 84, 84, 92, 78], n), (x + q * w / 2) * M + 20, y * MY + 12], y + .1); add('thing:door', [(s.door[0] - s.door[2] / 2) * M, s.door[1] * MY - 22, (s.door[0] + s.door[2] / 2) * M, s.door[1] * MY + 12], s.door[1] - 9);
    if (gen('light') >= 0) { const W_ = X1 - X0, m = max(2, Math.round(W_ / 260)); for (let i = 0; i < m; i++) { const x = lerp(X0, X1, (i + .5) / m) + (m % 2 && i === m >> 1 ? 60 : 0), y = yN - B.H + 58; add('light', [x - 18, y - 30, x + 18, y + 22], 22 - s.d / 2); } } }
  for (const h of hs) { live('h' + h.id + n, h.x * M, h.y * MY, h.y - h.d / 2); add('house:' + h.id, [(h.x - h.w / 2) * M, (h.y - h.d / 2) * MY - 120, (h.x + h.w / 2) * M, (h.y + h.d / 2) * MY], -50, { room: h.id }); add('thing:door', [(h.door[0] - 1) * M, h.door[1] * MY - 60, (h.door[0] + 1) * M, h.door[1] * MY + 14], h.door[1] - 9); }
  for (const r of s.rooms) add('room:' + r.id, [r.x * M, r.y * MY - (r.out ? 0 : 60), (r.x + r.w) * M, (r.y + r.d) * MY], -50, { room: r.id }); if (s.w) add('place:hall', [(30 - s.w / 2) * M, (22 - s.d / 2) * MY, (30 + s.w / 2) * M, (22 + s.d / 2) * MY], -60); else add('place:hall', [23 * M, 17.6 * MY, 37 * M, 27 * MY], -60);
  add('heart', infUnion(infDraw(c => Build.heart(c, n, 1, 1))), 22.3); INFS.key = key; return INFS.L = L;
}
/* the large house of stages 8 to 11: its pieces tell by their names what they are (33-mega.js) */
function infLate(n, s, L, add, key, O) {
  for (const q of itemsOf(n, HOUSES(n))) for (const o of infDraw(c => q.draw(c, 0, O))) { const k = o.k, m = /^big\|m\d+(ride\d|s-[a-zA-Z]+|sky|back|side|front|w\d|d-[a-zA-Z]+\d?)/.exec(k), big = (id, y = q.y, x) => add(id, o.b, y, { L: o.L, big: 1, ...x });
    if (m) { const t = m[1]; if (t.startsWith('ride')) big('ride', -45); else if (t.startsWith('s-')) big('part:' + t.slice(2)); else if (t === 'sky') big('part:sky'); else if (t === 'back' || t === 'side') big('place:wall', t === 'side' ? -50 : q.y); else if (t === 'front') big('place:front'); else if (t[0] === 'w') add('thing:inner', o.b, q.y); else { const d = s.decor.find(d => k.includes('d-' + d.id + '#') || k.includes('d-' + d.id) && !s.decor.some(e => e.id.length > d.id.length && k.includes('d-' + e.id))); if (d) add('decor:' + d.id, o.b, -46, { L: o.L, big: 1, up: 1 }); } }
    else { const id = k === 'mgarrow' ? 'ride' : k === 'mglamp' ? 'light' : k.startsWith('mgbadge') ? 'thing:badge' : k.startsWith('mgside') ? 'thing:inner' : k.startsWith('mglift') ? 'thing:glasslift' : k === 'mgpkkeep' ? 'thing:keep' : k.startsWith('mgp') ? 'thing:guest' : k.startsWith('mgfall') ? 'thing:fall' : /^b3wp|^mghalf/.test(k) ? 'thing:window' : ''; if (id) add(id, o.b, id === 'ride' ? -45 : q.y, id === 'thing:guest' || id === 'thing:keep' ? { man: 1 } : id === 'thing:window' ? { over: 1 } : 0); } }
  const b = s.bounds; for (const d of s.decor || []) add('decor:' + d.id, [d.x * M, d.y * MY - 20, (d.x + d.w) * M, (d.y + d.d) * MY], -46);
  for (const r of s.rooms) add('room:' + r.id, [r.x * M, r.y * MY - (r.open ? 0 : 60), (r.x + r.w) * M, (r.y + r.d) * MY], -50, { room: r.id }); add('place:hall', [b[0] * M, NORTH * MY, b[2] * M, b[3] * MY], -60);
  add('heart', infUnion(infDraw(c => Build.heart(c, n, 1, 1))), 22.3); INFS.key = key; return INFS.L = L;
}
const GEN_ = () => S.c.great + '.' + S.c.ride + '.' + gen('light') + '.' + (gen('rescue') > 1 ? 1 : 0);
/* the box of a piece of equipment, measured once */
const INFE = {}, infGear = (id, g) => INFE[id + g + S.stage + PIC.ver] || (INFE[id + g + S.stage + PIC.ver] = infUnion(infDraw(c => { for (const p of partsOf(id, g)) gear(c, id, g, p, 0, 0); })));
/* a person: where are the head and the feet just now? */
const infMan = (x, y, l, pose, lift = 0, cut = 0) => { const Q = POSES[pose] || {}, s = l.s; x *= M; y = y * MY - lift; return Q.lie ? [x - 46 * s, y - 24 * s, x + 46 * s, y + 6] : Q.seat ? [x - 19 * s, y - 62 * s, x + 19 * s, y + 20] : [x - 16 * s, y - 90 * s, x + 16 * s, y + 3 - cut]; };
/* everything that moves or changes: { id, b, y, ref, at() }. at() gives the box again later, or null when it is gone */
function infLive() {
  const L = [], s = ST_(), add = (id, y, at, ref, o) => { const b = at(); if (b && b[0] < 1e8) L.push({ id, b, y, at, ref, ...o }); };
  /* patients */
  for (const q of S.people) { if (s.metro && doorway(q) < .4) continue; add('patient', q.y, () => { if (q.gone || !S.people.includes(q)) return null; if ((q.st === 'sit' || q.st === 'treat') && q.i !== undefined && q.t1 > .2) { const u = useOf(q.k, q.i).patient; if (u) return infMan(u.x, u.y, lookOf(q), u.pose, u.lift); } return infMan(q.x, q.y, lookOf(q), 'idle'); }, q, { man: 1 }); }
  /* people who work here */
  for (const id in V.crew) { const a = V.crew[id]; add('staff', a.y, () => { if (V.crew[id] !== a) return null; const u = !a.moving && a.use; return infMan(a.x, a.y, dress(a.who, a.i), u && u.stool ? 'chair' : 'idle', u ? u.lift || 0 : 0, u && u.dy < 0 && !u.stool ? 34 : 0); }, a, { man: 1 }); }
  for (const w of S.workers) add(S.c.bots && w.role === 'carry' ? 'bot' : 'worker', w.y, () => { if (!S.workers.includes(w)) return null; const b = infMan(w.x, w.y, dress(w.role === 'gather' ? 'gatherer' : w.role === 'carry' ? 'porter' : 'keeper', w.i), 'idle'), h = w.good ? S.c.hands : 0; if (h === 2) { b[0] -= 34; b[2] += 34; } if (h > 2) w.f < 0 ? b[0] -= 66 : b[2] += 66; return b; }, w, { man: 1 });
  add('me', S.p.y, () => { const o = V.hw, p = S.p; if (o && o.a > .5 && o.k) { const u = useOf(o.k, o.k === 'wash' ? 0 : min(o.i, (useGen(o.k, gen(o.k)).hands || 99) - 1)).staff; if (u) return infMan(u.x, u.y, wear('me'), u.stool ? 'chair' : 'idle', u.lift, u.dy < 0 && !u.stool ? 34 : 0); } const b = infMan(p.x, p.y, wear('me'), 'idle'); if (p.good && S.c.hands === 2) { b[0] -= 34; b[2] += 34; } if (p.good && S.c.hands > 2) p.f < 0 ? b[0] -= 66 : b[2] += 66; return b; }, S.p, { man: 1 });
  if (gen('bench') >= 0) for (let i = 0; i < (gen('bench') ? 3 : 2); i++) { const u = useOf('bench', i, s.spots.bench).patient; add('thing:sitter', u.y, () => infMan(u.x, u.y, patient(5 + i * 3), u.pose, u.lift), null, { man: 1 }); }
  /* what only comes from stage 8 on: heads at their desks, the tower, the class, drones, train cars */
  if (S.stage >= BIG) {
    for (const k in s.heads || {}) if (S.c.head[k]) { const [x, y] = s.heads[k]; add('head', y, () => [x * M - 50, y * MY - 118, x * M + 50, y * MY + 12], k); }
    if (s.tower && Object.keys(S.c.head).length) { const [x, y] = s.tower; add('thing:' + (S.stage > 8 ? 'lighttower' : 'tower'), y, () => [x * M - 30, y * MY - 156, x * M + 30, y * MY + 12]); }
    if (S.cls && s.spots.school) CLASS_AT.forEach(([dx, dy], i) => { const x = s.spots.school[0] + dx, y = s.spots.school[1] + dy; add('thing:cls', y, () => S.cls ? infMan(x, y, dress(S.cls.who, i), 'chair', 18) : null, null, { man: 1 }); });
    for (const d of V.dr) add('thing:drone', 200, () => { if (!V.dr.includes(d)) return null; const u = clamp(d.t / d.T), k = ease(u), x = lerp(d.a[0], d.b[0], k) * M, y = lerp(d.a[1], d.b[1], k) * MY - 34 - 96 * sin(u * PI) ** .5; return [x - 34, y - 30, x + 34, y + 30]; }, d);
  }
  /* what stands there for the money */
  { const kd = payKind(); if (kd === 'silver') add('stand', SCALE_AT[1], () => [SCALE_AT[0] * M - 30, SCALE_AT[1] * MY - 68, SCALE_AT[0] * M + 30, SCALE_AT[1] * MY + 4], 'silver'); if (kd === 'cash' && s.spots.desk) add('stand', s.spots.desk[1] + .1, () => { const x = (s.spots.desk[0] + TILL_DX) * M, y = s.spots.desk[1] * MY; return [x - 22, y - 76, x + 30, y - 32]; }, 'cash'); if (kd === 'card' || kd === 'tap') for (const k in s.coins) if (isOpen(k)) for (const a of s.coins[k]) add('stand', a[1], () => payKind() === kd ? [a[0] * M - 18, a[1] * MY - 74, a[0] * M + 18, a[1] * MY + 6] : null, kd); }
  /* money, pads and switches */
  for (const p of S.piles) if (p.v > 0) add('coins', p.y, () => S.piles.includes(p) ? [p.x * M - 26, p.y * MY - 26, p.x * M + 26, p.y * MY + 10] : null, p);
  if (!S.hint) for (const d of S.pads) add('pad', d.y - .6, () => S.pads.includes(d) ? d.big ? [d.x * M - 80, d.y * MY - 54, d.x * M + 80, d.y * MY + 54] : [d.x * M - 47, d.y * MY - 31, d.x * M + 47, d.y * MY + 31] : null, d);
  for (const r in ROUTES) { const a = s.sw[r]; if (routeOpen(r) && a) add('switch', a[1] - .6, () => [a[0] * M - 38, a[1] * MY - 26, a[0] * M + 38, a[1] * MY + 26], r); }
  /* goods that lie ready */
  for (const k in s.drop) { if (k in CARE && !isOpen(k)) continue; const G = (k === 'garden' ? ['herb'] : k === 'heart' ? ['herb', 'med'] : k === 'wash' ? ['linen', ...(isOpen('surgery') ? ['kit'] : [])] : k in MAKE ? S.stage < MAKE[k].from ? [] : [MAKE[k].good] : Object.keys(CARE[k].use).concat(CARE[k].extra && here(k, 'linen') >= 1 && S.stage >= 3 ? ['linen'] : [])), [x, y] = s.drop[k]; G.forEach((g, i) => { const X = x * M + (i - (G.length - 1) / 2) * 38, Y = (y - .32) * MY; add('goods', y - .32, () => [X - 20, Y - 26, X + 20, Y + 9], { k, g }); }); }
  /* equipment: every unit, and every bed */
  const e = (id, x, y, art, g, ref) => { const b = infGear(art, g); add(id, y, () => [b[0] + x * M, b[1] + y * MY, b[2] + x * M, b[3] + y * MY], ref); };
  for (const k in s.spots) { if (k === 'heart' || k === 'ward' || k === 'light' || V.house && V.house.id === k) continue; const src = k === 'vehicle' ? 'rescue' : k, [x, y] = s.spots[k]; if (src in CARE && !isOpen(src)) continue; if (k === 'tubes') { if (S.c.tubes) e('thing:tubes', x, y, S.stage >= BIG ? 'tubes8' : 'tubes', 0); continue; } if (k in MAKE && S.stage < MAKE[k].from) continue; const g = gen(src); if (g < 0) continue; if (k === 'rounds') { const P_ = S.dept.rounds ? S.dept.rounds.pl : []; for (let i = 0; i < placesOf(k); i++) { const a = unitAt(k, i), m = P_[i]; if (m && m.go && m.go !== 'load') add('thing:heli2', a[1], () => [a[0] * M - 90, a[1] * MY - 70, a[0] * M + 90, a[1] * MY + 16], m); else e('gear', a[0], a[1], !g && i % 2 ? 'bus1' : 'rounds', g, { k, g, i }); } } else if (k in CARE || k in MAKE) for (let i = 0; i < placesOf(k); i++) { const a = unitAt(k, i); e(k === 'rescue' ? 'thing:table' : 'gear', a[0], a[1], k === 'rescue' ? 'stretcher' : k, g, { k, g, i }); } else if (k === 'vehicle' ? g !== 2 : 1) e('gear', x, y, k === 'vehicle' ? 'rescue' : k === 'desk' && S.stage >= BIG ? 'desk8' : k, g, { k: src, g }); }
  for (let i = 0; i < S.c.beds; i++) e('gear', ...s.beds[i], 'ward', gen('ward'), { k: 'ward', g: gen('ward'), i });
  /* the road */
  Ground.movers(S.stage, T).forEach((q, i) => { const D = infDraw(c => q.draw(c, T)); for (const o of D) { const k = infKind(o.k); if (k) { const dx = o.b[0] - q.x * M, w = o.b[2] - o.b[0]; add('thing:' + k[1], q.y, () => { const m = Ground.movers(S.stage, T)[i]; return m && [m.x * M + dx, o.b[1], m.x * M + dx + w, o.b[3]]; }, null, { car: 1 }); } } }); return L;
}
const infRect = b => [(b[0] - VX) * Z + W / 2, (b[1] - VY) * Z + H / 2, (b[2] - VX) * Z + W / 2, (b[3] - VY) * Z + H / 2];
const infSeg = (x, y, L) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, ay] = L[i], [bx, by] = L[i + 1], u = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); d = min(d, hypot(x - lerp(ax, bx, u), y - lerp(ay, by, u))); } return d; };
const INFW = [[70, 5.3], [65.5, 6.3], [61, 6.3], [57.2, 5.1], [54.5, 3], [52.8, .2], [51.8, -4]];   // the stream of 32-ground.js
/* what is under this point of the picture? -> { id, ref, at() on the screen } */
function infPick(px, py) {
  const [x, y] = unproject(px, py), wx = x * M, wy = y * MY, n = S.stage, s = ST_(), inside = (b, p = 0) => wx > b[0] - p && wx < b[2] + p && wy > b[1] - p && wy < b[3] + p, screen = q => ({ ...q, at: q.at ? () => { const b = q.at(); return b && infRect(b); } : () => infRect(q.b) }), tagged = (id, b, ref) => ({ id, ref, at: () => b, still: 1 });
  /* signs that lie on top of the picture */
  if (HB.on && hypot(px - HB.x, py - HB.y) < 40) return { id: 'thing:portrait', at: () => HB.on ? [HB.x - 34, HB.y - 34, HB.x + 34, HB.y + 34] : null }; if (EDGE && hypot(px - EDGE[0], py - EDGE[1]) < 30) return { id: 'thing:arrow', at: () => EDGE && [EDGE[0] - 22, EDGE[1] - 22, EDGE[0] + 22, EDGE[1] + 22] };
  for (const h of HITS) if (px > h[3] && px < h[3] + h[5] && py > h[4] && py < h[4] + h[6]) { const d = h[2] === 1 && S.pads.find(q => q.x === h[0] && q.y === h[1]), r = h[2] === 2 && Object.keys(ROUTES).find(r => s.sw[r] && s.sw[r][0] === h[0] && s.sw[r][1] === h[1]), X = h[0] * M, Y = h[1] * MY, a = d && d.big ? 54 : 30; if (d || r) return screen({ id: d ? 'pad' : 'switch', ref: d || r, at: () => d && !S.pads.includes(d) ? null : [X - 44, Y - a, X + 44, Y + a + 26 / Z] }); }
  if (NTAG && NTAG[2] && px > NTAG[0] && px < NTAG[0] + NTAG[2] && py > NTAG[1] && py < NTAG[1] + NTAG[3]) return { id: 'thing:neck', at: () => NTAG && [NTAG[0], NTAG[1], NTAG[0] + NTAG[2], NTAG[1] + NTAG[3]] };
  /* the thought beside a waiting head belongs to that person */
  if (Z > .3) for (const k in S.dept) { let b = null; S.dept[k].q.slice(0, k === 'ward' ? 3 : 1).forEach((q, i) => { if (q.moving && i) return; if (hypot(px - sx(q.x) - 25 * Z * (i % 2 ? -1 : 1) * 1.1, py - sy(q.y) - headY(patient(q.look)) * 1.1) < 17 * clamp(Z * 1.15, .55, .9) + 3) b = q; }); if (b) { const l = infLive().find(q => q.ref === b); if (l) return screen(l); } }
  const all = infScene().concat(infLive()); let hide = -99; for (const q of all) if (q.L && q.y > hide && inside(q.b) && q.L.some(b => inside(b, -4))) hide = q.y;
  let best = null, bs = 1e18; for (const q of all) {
    if (q.y < hide && q.y > -40 && !(q.big && q.y === hide)) continue; const b = q.b, w = (b[2] - b[0]) * Z, h = (b[3] - b[1]) * Z, slop = q.big || q.y < -40 ? 0 : clamp((44 - min(w, h)) / 2, 0, 13) / Z; if (!inside(b, slop)) continue; if (q.big && q.L && !q.L.some(b => inside(b))) continue; if (q.oval && hypot((wx - (b[0] + b[2]) / 2) / (b[2] - b[0]) * 2, (wy - (b[1] + b[3]) / 2) / (b[3] - b[1]) * 2) > 1.08) continue;
    const d = hypot(max(0, b[0] - wx, wx - b[2]), max(0, b[1] - wy, wy - b[3])) * Z; let a = max(w * h, 420) * (1 + d * .4) * (q.oval ? .8 : 1) * (q.man ? .75 - q.y * .001 + (d ? 0 : abs(wx - (b[0] + b[2]) / 2) / (b[2] - b[0]) * .3) : 1); if (q.over) a *= .1; if (a < bs) { bs = a; best = q; }
  }
  if (best && best.y > -40) return screen(best);
  /* the ground: smallest first */
  const spot = (id, o) => ({ id, ...o, big: 1 }); if (best && best.id !== 'place:hall') return spot(best.id, { room: best.room });
  if (n >= BIG) return infOut(n, x, y, best, spot);
  const plot = S.pads.find(d => d.big), N = STAGES[n + 1]; if (plot && !plot.wait && N) { const X0 = 30 - N.w / 2, X1 = 30 + N.w / 2, Y0 = 22 - N.d / 2, Y1 = 22 + N.d / 2, e = .35 / Z; if (x > X0 - e && x < X1 + e && y > Y0 - e && y < Y1 + e && !(x > X0 + e && x < X1 - e && y > Y0 + e && y < Y1 - e)) return spot('thing:plot'); }
  if (best) return spot(best.id); if (n < 6 && infSeg(x, y, INFW) < 1.1) return spot('thing:stream'); const F = Ground.box; if (y < F[1]) return spot(y < F[1] - 3 ? 'thing:sky' : 'thing:hills');
  if (n > 6 && y > 38.4 && y < 43 && abs(x - 30) < 1.7) return spot('thing:crossing'); if (abs(y - (Ground.ROADY || 40.6)) < infBy([0, 1.1, 1.1, 1.3, 1.5, 1.7, 1.9, 2.1], n)) return spot(n ? 'thing:road' : 'place:out'); if (abs(x - 30) < infBy([.9, 1, 1.2, 1.5, 1.7, 1.9, 2.1, 2.3], n) && y > (s.door ? s.door[1] : 25)) return spot('thing:path'); return spot('place:out');
}
/* outside the large house: road, river, town */
function infOut(n, x, y, best, spot) { const R = STAGES[n].road; if (best) return spot(best.id); const N = STAGES[n + 1], d = S.pads.find(q => q.big); if (N && d && !d.wait && abs(max(abs(x - 30) - N.w / 2, abs(y - 22) - N.d / 2)) < .4 / Z) return spot('thing:plot'); if (y < STAGES[n].bounds[1]) return spot(y < STAGES[n].bounds[1] - 3 ? 'thing:sky' : 'thing:hills'); if (y > R[0] && y < R[1]) return spot(abs(x - 30) < 2.4 ? 'thing:crossing' : 'thing:road'); if (n > 8 && y > R[1] + 12.6 && y < R[1] + 12.6 + [11, 17, 24][n - 9]) return spot('thing:river'); if (n === 8 && hypot((x - 14) / 18, (y - R[1] - 19) / 7.4) < 1) return spot('thing:water'); return spot('place:out'); }
/* on the map: only what is lit has a name */
function infMap(x, y) {
  let b = null, bd = 46; for (const p of litPlaces()) { const d = min(hypot(mx_(p) - x, my_(p) - y), hypot((mx_(p) - x) * .6, my_(p) + 30 - y)); if (d < bd) { bd = d; b = p; } } if (b) return { id: 'mapplace', ref: b, at: () => [mx_(b) - 26, my_(b) - 24, mx_(b) + 26, my_(b) + 46] };
  const at = () => [x - 8, y - 8, x + 8, y + 8]; if (y < mistNow() * MAP.h) return { id: 'map:mist', at }; return { id: infSeg(x, y, roadPts()) < 18 ? 'map:road' : 'map:land', at };
}
/* cards and buttons: the page knows where they are */
const infEl = (id, e, ref) => { const r = e.getBoundingClientRect(), b = [r.left, r.top, r.right, r.bottom]; return { id, ref, at: () => b, still: 1 }; };
function infPage(t, x, y) {
  if (t && t.closest) {
    const m = t.closest('#menu,#end,#map,#hud'); if (m && m.id !== 'hud') { const b = t.closest('button'); if (m.id === 'map') { if (b) return infEl('hud:mapB', b); return infMap(x, y); } if (!b) { const r = t.closest('.rc'); return r ? infEl('switch', r, r.dataset.r) : null; }
      if (b.dataset.v) return infEl('option', b, [b.closest('.rc').dataset.r, b.dataset.v]); if (b.dataset.n) return infEl('hud:nums', b); const id = INFO.hud[b.id] ? b.id : b.textContent === 'Normal zoom' ? 'zoom' : b.closest('.rc') ? 'show' : ''; return id ? infEl('hud:' + id, b) : null; }
    if (m) { const b = t.closest('button'); return b && INFO.hud[b.id] ? infEl('hud:' + b.id, b) : null; }
    if (t.id === 'shade') return null; }
  for (const id of ['coin', 'goal', 'next', 'toast', 'speed']) { const e = $(id); if (id !== 'coin' && !e.classList.contains('on')) continue; const r = e.getBoundingClientRect(); if (x > r.left && x < r.right && y > r.top && y < r.bottom) return infEl('hud:' + id, e); } return null;
}

/* =====================================================================================================
   words for what was found: { t name, s text, n() the line with numbers that keeps changing }
===================================================================================================== */
const infN = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's'), infG = g => GOODS[g].n.toLowerCase(), infAt = (k, g) => fmt(floor(here(k, g)));
const infStation = k => { const D = S.dept[k]; if (!D) return ''; if (CARE[k].away) return 'Out helping right now: ' + D.pl.filter(m => m.go === 'out').length + ' of ' + placesOf(k); const a = D.pl.filter(m => m.who).length, q = D.q.length; return k === 'ward' ? 'Beds in use: ' + a + ' of ' + S.c.beds + (q ? '. Waiting: ' + q : '') : 'In use: ' + a + ' of ' + placesOf(k) + (q ? '. Waiting: ' + q : ''); };
const infGearN = (k, i) => k in MAKE ? GOODS[MAKE[k].good].n + ' ready: ' + infAt(k, MAKE[k].good) : k === 'ward' || k in CARE ? infStation(k) : k === 'medicine' ? 'Herbs: ' + infAt('heart', 'herb') + '. Medicine: ' + infAt('heart', 'med') : k === 'store' ? 'Medicine here: ' + infAt('ward', 'med') + ' of ' + capOf({ to: 'ward', g: 'med' }) : k === 'garden' ? 'Herbs ready: ' + infAt('garden', 'herb') : k === 'wash' ? 'Clean linen: ' + infAt('wash', 'linen') + (isOpen('surgery') ? '. Clean tools: ' + infAt('wash', 'kit') : '') : k === 'desk' ? 'You have ' + fmt(S.coins) : '';
const infRoom = (k, house) => { const [a, s] = INFO.room[k]; return { t: ROOMT[k] ? ROOMT[k] : k === 'wash' ? 'Washing corner' : k === 'store' ? 'Room for herbs' : (house ? 'House for ' : S.stage === 1 ? 'Place for ' : 'Room for ') + a, s, n: () => k.startsWith('sunward') ? infStation('ward') : k in CARE ? isOpen(k) ? infStation(k) : '' : infGearN(k === 'store' ? 'garden' : k) }; };
function infWords(q) {
  const [a, b] = q.id.split(':'), r = q.ref, two = v => ({ t: v[0], s: v[1] }), P_ = INFO.place[S.stage];
  switch (a) {
    case 'patient': { const N = INFO.need[r.need], kid = lookOf(r).kid, who = 'This ' + (kid ? 'child ' : 'person '); return { t: r.well ? 'Well again' : N[0], key: () => r.well ? 1 : 0, s: r.well ? who + N[2] + '. ' + (r.baby ? 'Now they are going home as two.' : 'Now it is time to go home.') : who + N[1] + '. ' + N[3], n: () => { if (r.well) return 'On the way home'; if (r.st === 'treat') { const m = S.dept[r.k] && S.dept[r.k].pl[r.i]; return (r.k === 'scan' || r.k === 'birth' ? 'Done: ' : 'Getting better: ') + floor((m ? m.p : 1) * 100) + '%' + (m && !m.working ? ', but needs a helper' : ''); } if (r.st === 'sit') { const g = Object.keys(CARE[r.k].use).find(g => here(r.k, g) < 1); return g ? 'Waits for ' + infG(g) : 'Just sat down'; } if (r.st === 'go') return 'It is their turn now'; if (r.st === 'out') return 'On the way home'; const D = S.dept[r.k], i = D ? D.q.indexOf(r) : -1; return i < 0 ? 'It is their turn now' : r.k === 'ward' ? 'Waits for a bed. ' + (i ? infN(i, 'person', 'people') + ' before' : 'Next in line') : 'Waits outside. ' + (i ? infN(i, 'person', 'people') + ' before' : 'Next in line'); } }; }
    case 'staff': return { t: HIRES[r.who].n, s: INFO.hire[r.who], n: () => r.moving ? 'On the way' : r.on ? r.who === 'washer' ? 'Washing now' : DOES[r.k_ = Object.keys(DOES).find(k => DOES[k] === r.who)] && r.k_ in MAKE || CARE[r.k_] && CARE[r.k_].away ? 'Working now' : 'Helping somebody now' : 'Ready for the next one' };
    case 'worker': { const who = r.role === 'gather' ? 'gatherer' : r.role === 'carry' ? 'porter' : 'keeper'; return { t: HIRES[who].n, s: who === 'keeper' && selfPay() ? 'The money comes by itself now. So there is time to say hello to everybody.' : INFO.hire[who], n: () => r.role === 'coins' ? r.to ? 'On the way to pick something up' : selfPay() ? 'Says hello at the desk' : 'Everything is picked up' : r.good ? 'Carrying: ' + r.n + ' of ' + RULE.load[S.c.hands] + ' ' + infG(r.good) : r.job && r.st !== 'idle' ? 'Fetching ' + infG(r.job.g) : 'Looking for something to carry' }; }
    case 'me': return { ...two(INFO.thing.you), n: () => r.good ? 'Carrying: ' + r.n + ' of ' + RULE.hands[S.c.hands] + ' ' + infG(r.good) : 'Your hands are free. Room for ' + RULE.hands[S.c.hands] };
    case 'bot': return { ...two(INFO.thing.bot), n: () => r.good ? 'Carrying: ' + r.n + ' ' + infG(r.good) : r.job && r.st !== 'idle' ? 'Fetching ' + infG(r.job.g) : 'Looking for something to carry' };
    case 'head': return { ...two(INFO.head[r]), n: () => { const w = Object.keys(WINGOF).filter(k => WINGOF[k] === r && k in CARE && S.dept[k]), a = w.reduce((t, k) => t + (k === 'ward' ? S.dept[k].pl.filter(m => m.who).length : S.dept[k].pl.filter(m => m.who || m.full).length), 0); return 'People being helped there: ' + a; } };
    case 'stand': return two(INFO.pay[r].stand);
    case 'ride': return two(INFO.ride[S.c.ride ? RIDES[S.c.ride].kind : 'floor']);
    case 'part': return two(INFO.part[b] || INFO.place[S.stage].up);
    case 'decor': { const d = ST_().decor.find(d => d.id === b); return { t: d.name || d.n, s: infDecor(d) }; }
    case 'coins': return { ...two(r.k === 'thanks' || r.k === 'gift' && selfPay() ? INFO.pay.thanks.lie : r.k === 'gift' ? INFO.thing.gift : (INFO.pay[payKind()] || INFO.pay.coins).lie || INFO.pay.coins.lie), n: () => 'Worth ' + fmt(r.v) };
    case 'pad': { const B = BUY[r.id], big = r.big, go_ = big ? 'Stand on the planks to pay for it.' : 'Stand on the stone to pay for it.'; return { t: r.n, key: () => r.wait ? 1 : 0, s: infoBuy(B) + ' ' + (r.wait ? 'It can be built when more of the small things are done.' : go_), n: () => r.wait ? infN(r.wait, 'more thing') + ' first. Then it costs ' + fmt(r.cost) : r.paid ? 'Paid: ' + fmt(r.paid) + ' of ' + fmt(r.cost) : 'Costs ' + fmt(r.cost) + '. You have ' + fmt(S.coins) }; }
    case 'switch': { const o = () => ROUTES[r].o.find(o => o[0] === S.route[r]); return { t: ROUTES[r].n + ': your choice', s: INFO.route[r] + ' Stand on the green stone to change it.', n: () => 'Now: ' + o()[1] + '. ' + o()[2] }; }
    case 'option': { const o = ROUTES[r[0]].o.find(o => o[0] === r[1]); return { t: o[1], s: o[2], n: () => S.route[r[0]] === r[1] ? 'This is how you work now' : 'Tap it to work like this' }; }
    case 'goods': return { t: GOODS[r.g].n, s: INFO.goods[r.g].replace('{heart}', INFO.heart[S.stage][0].replace(/^The /, '').toLowerCase()), n: () => { const h = S.hauls.find(h => h.to === r.k && h.g === r.g); return 'Lying here: ' + infAt(r.k, r.g) + (h ? ' of ' + capOf(h) : ''); } };
    case 'gear': { const G = GENS[r.k][r.g]; return { t: G.n, s: INFO.gear[r.k][r.g], n: () => infGearN(r.k, r.i) }; }
    case 'light': return gen('light') < 0 || S.stage > 6 ? two(INFO.thing.wall_lamp) : { t: GENS.light[gen('light')].n, s: INFO.gear.light[gen('light')] };
    case 'heart': return { ...two(INFO.heart[S.stage]), n: () => infGearN('medicine') };
    case 'house': case 'room': return infRoom(b, a === 'house');
    case 'place': return { ...two(P_[b] || P_.out), n: () => b === 'hall' ? 'People helped here: ' + fmt(S.served) : '' };
    case 'mapplace': { const L = litPlaces(); return { t: r.t, s: r.w[0].toUpperCase() + r.w.slice(1) + '. ' + r.s, n: () => 'Stop ' + (L.indexOf(r) + 1) + ' on your road' }; }
    case 'map': return two(INFO.map[b]);
    case 'hud': { const v = two(b === 'coin' ? INFO.pay[payKind()].sum : INFO.hud[b]); if (b === 'coin') v.n = () => S.rate > 0 ? fmt(S.rate * 60) + ' a minute right now' : fmt(S.coins) + ' so far'; if (b === 'goal' && GOAL) { v.t = GOAL.s; v.n = () => { const g = GOAL, d = g && g.buy && S.pads.find(q => q.x === g.x && q.y === g.y); return d ? d.cost - d.paid > S.coins ? fmt(d.cost - d.paid - S.coins) + ' to go' : 'You have enough' : ''; }; } if (b === 'next') { const d = S.pads.find(q => q.big); if (d) { v.t = 'Next: ' + d.n; v.s = infoBuy(BUY[d.id]) + ' The bar shows how far you are.'; v.n = () => d.wait ? infN(d.wait, 'more thing') + ' first' : fmt(min(d.cost, d.paid + S.coins)) + ' of ' + fmt(d.cost); } } return v; }
    case 'thing': { const v = two(INFO.thing[b]); if (b === 'neck') v.n = () => S.neck ? neckText() : 'Solved'; if (b === 'table') v.n = () => infStation('rescue'); if (b === 'plot') { const d = S.pads.find(q => q.big); if (d) v.n = () => d.n; } return v; }
  } return null;
}

/* =====================================================================================================
   3  the finger and the bubble. A hold is a finger that is still for HOLD ms. It never walks, buys or presses anything
===================================================================================================== */
const INF = { hold: 450, slop: 10, id: null, x: 0, y: 0, tm: 0, hit: null, held: 0, eat: 0, on: 0, q: null, w: null, t: 0, life: 0, bw: 0, bh: 0, side: '', long: 0, fx: 0, fy: 0, raf: 0, now: () => INF.on ? { id: INF.q.id, ref: INF.q.ref, t: INF.w.t, s: INF.w.s, n: $('infoN').textContent, box: $('info').getBoundingClientRect().toJSON(), thing: INF.r, side: INF.side } : null };
const infMode = () => [MAP.on, UIS.menu, RP.on, UIS.title, S.stage, S.scene > 0, W, H].join();
function infClose() { if (!INF.on) return; INF.on = 0; cancelAnimationFrame(INF.raf); $('info').classList.remove('on'); }
function infStop() { clearTimeout(INF.tm); INF.tm = 0; INF.hit = null; }
function infOpen(q) {
  const w = infWords(q); if (!w || !w.t) return false; const e = $('info'); INF.q = q; INF.w = w; INF.on = 1; INF.side = ''; INF.long = 0; INF.mode = infMode(); INF.go = S.p.go; INF.t = performance.now(); INF.nt = 0; INF.key = w.key && w.key(); INF.life = clamp(3800 + (w.s || '').length * 42, 5000, 11000);
  const r = q.at && q.at(); INF.small = !q.big && r && r[2] - r[0] < 210 && r[3] - r[1] < 210; if (!INF.small) { const p = q.at ? r : null, u = unproject(INF.fx, INF.fy); INF.off = p ? null : u; INF.dx = p ? [INF.fx - p[0], INF.fy - p[1]] : null; }
  $('infoT').textContent = w.t; $('infoS').textContent = w.s || ''; infNums(1); e.classList.add('on'); INF.fr = INF.r = null; infFrame(); return true;
}
/* the only place where the page is measured: when the words are new, or the line with numbers got longer */
const infSize = () => { const e = $('info'); INF.bw = e.offsetWidth; INF.bh = e.offsetHeight; };
function infNums(first) { const w = INF.w, e = $('infoN'), v = (w.n && w.n()) || ''; if (first || e.textContent !== v) { e.textContent = v; if (first || v.length > INF.long) { INF.long = v.length; infSize(); } } }
/* where the thing is now, on the screen */
function infWhere() { const q = INF.q; if (INF.small) return q.at(); let x, y; if (INF.off) { x = sx(INF.off[0]); y = sy(INF.off[1]); } else { const r = q.at(); if (!r) return null; x = r[0] + INF.dx[0]; y = r[1] + INF.dx[1]; } return [x - 20, y - 20, x + 20, y + 20]; }
function infFrame() {
  if (!INF.on) return; INF.raf = requestAnimationFrame(infFrame); const now = performance.now(); if (INF.held) INF.t = now; if (INF.mode !== infMode() || INPUT.x || INPUT.y || S.p.go && S.p.go !== INF.go && !(INF.go && S.p.go.exact) || now - INF.t > INF.life) return infClose();
  if (now - INF.nt > 240) { INF.nt = now; if (INF.w.key && INF.w.key() !== INF.key) { const w = infWords(INF.q); INF.w = w; INF.key = w.key(); $('infoT').textContent = w.t; $('infoS').textContent = w.s; infNums(1); } else infNums(0); }
  const r = infWhere(); if (!r || r[2] < -30 || r[0] > W + 30 || r[3] < -30 || r[1] > H + 30) return infClose(); INF.r = r;
  /* beside the thing and beside the finger, whole on the screen. It stays on the side it came up on as long as there is room */
  const cs = INF.pad || (INF.pad = infPad()), L = cs[3], T_ = cs[0], R = W - cs[1], B = H - cs[2], bw = INF.bw, bh = INF.bh, cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2; if (!INF.fr) INF.fr = [INF.fx - cx, INF.fy - cy]; const fx = cx + INF.fr[0], fy = cy + INF.fr[1], a = [min(r[0], fx - 22), min(r[1], fy - 30), max(r[2], fx + 22), max(r[3], fy + 24)], g = 11;
  const at = k => k === 'up' ? [clamp(cx - bw / 2, L, R - bw), a[1] - g - bh] : k === 'down' ? [clamp(cx - bw / 2, L, R - bw), a[3] + g] : k === 'left' ? [a[0] - g - bw, clamp(cy - bh / 2, T_, B - bh)] : [a[2] + g, clamp(cy - bh / 2, T_, B - bh)], out = p => max(0, L - p[0]) + max(0, p[0] + bw - R) + max(0, T_ - p[1]) + max(0, p[1] + bh - B);
  let k = INF.side, p = k && at(k); if (!k || out(p) > 1) { let bs = 1e9; for (const q of ['up', 'right', 'left', 'down']) { const v = at(q), o = out(v) + (q === 'down' ? .5 : 0); if (o < bs - .01) { bs = o; k = q; p = v; } } INF.side = k; } p = [clamp(p[0], L, max(L, R - bw)), clamp(p[1], T_, max(T_, B - bh))];
  const e = $('info'), s = `translate(${Math.round(p[0])}px,${Math.round(p[1])}px)`; if (e._s !== s) e.style.transform = e._s = s; const v = k === 'up' || k === 'down', tx = v ? clamp(cx - p[0], 20, bw - 20) : k === 'left' ? bw - 1 : 1, ty = v ? k === 'up' ? bh - 1 : 1 : clamp(cy - p[1], 18, bh - 18), i = $('infoI'), q = `translate(${Math.round(tx - 7)}px,${Math.round(ty - 7)}px) rotate(45deg)`; if (i._s !== q) i.style.transform = i._s = q;
}
/* what a notch takes away at the edges: read when the screen has a new size */
const infPad = () => { const c = getComputedStyle($('hud')); return ['Top', 'Right', 'Bottom', 'Left'].map(k => max(8, parseFloat(c['padding' + k]) - 3 || 8)); };
function infFire() {
  INF.tm = 0; const h = INF.hit; INF.hit = null; if (!h || !(MAP.on || UIS.menu || $('end').classList.contains('on')) && (G1.mode !== 'press' || S.scene > 0)) return; INF.held = 1; INF.eat = 1e15; if (G1.mode === 'press') G1.mode = 'held'; /* from here on it is no tap any more */ INF.fx = INF.x; INF.fy = INF.y; if (MAP.on && MAP.sel) { MAP.sel = null; $('mapS').classList.remove('on'); }
  if (infOpen(h)) { try { navigator.vibrate && navigator.vibrate(12); } catch (_) { } tone(660, .07, .03, 'sine'); }
}
if (typeof document !== 'undefined' && !BAKING) {
  const on = (t, f) => addEventListener(t, f, true);
  on('pointerdown', e => { infClose(); infStop(); INF.held = 0; INF.eat = 0; if (!e.isPrimary || e.button > 0 || !S || UIS.title || RP.on || S.scene > 0) return; INF.id = e.pointerId; INF.ts = e.timeStamp; INF.x = e.clientX; INF.y = e.clientY; let h = infPage(e.target, INF.x, INF.y); if (!h && e.target === cv) h = infPick(INF.x, INF.y); if (!h) return; INF.hit = h; INF.tm = setTimeout(infFire, INF.hold); });
  on('pointermove', e => { if (e.pointerId !== INF.id) return; const d = hypot(e.clientX - INF.x, e.clientY - INF.y); if (INF.tm && d > INF.slop) infStop(); /* it was a hold, and now the finger pulls: then it is a swipe after all */ if (INF.held && d > 24) { INF.held = 0; infClose(); if (G1.mode === 'held') { const [x, y] = rel(e); Object.assign(G1, { mode: 'press', x, y, caught: 1, pin: 0, hist: [[e.timeStamp, x, y]] }); } } });
  for (const t of ['pointerup', 'pointercancel']) on(t, e => { if (e.pointerId !== INF.id) return; /* a phone that was too busy to notice: it was a hold all the same */ if (INF.tm && t === 'pointerup' && e.timeStamp - INF.ts >= INF.hold) { clearTimeout(INF.tm); infFire(); } infStop(); if (INF.held) { INF.held = 0; INF.t = performance.now(); INF.eat = performance.now() + 500; } INF.id = null; });
  on('click', e => { if (performance.now() < INF.eat) { INF.eat = 0; e.stopImmediatePropagation(); e.preventDefault(); } }); on('contextmenu', e => { if (S && !UIS.title) e.preventDefault(); }); on('scroll', () => { infStop(); infClose(); }); on('blur', () => { infStop(); INF.held = 0; }); on('resize', () => { INF.pad = null; infClose(); });
}
