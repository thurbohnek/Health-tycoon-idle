/* ===== everything the place is made of. Only data: change numbers here, not in the rules. =====
   Metres. x goes right (0..26), y goes towards you (0..32). */
const WORLD = { w: 26, h: 32 };
const FIRE = [13, 14.4];
const RAW = ['herb', 'water', 'honey', 'wax', 'wood'];

/* ---------- places where goods are picked, made or used ----------
   src: good -> [seconds for one, most waiting]   stock: good -> most kept here   at: where people stand */
const NODES = {
  patch:  { at: [[8.3, 13], [6.4, 12.9], [9.3, 11.6]], src: { herb: [1.5, 12] } },
  spring: { at: [[19.6, 8.7]], at2: [[17, 13.3]], src: { water: [1, 20] } },
  hives:  { at: [[21.3, 15.1], [22.5, 15.1]], src: { honey: [12, 14], wax: [12, 6] }, need: 'hives' },
  grove:  { at: [[5.3, 20.9]], src: { wood: [4, 8] } },
  pot:    { at: [[11.6, 15.5], [14.5, 15.7]], stock: { herb: 10, water: 12, honey: 8 }, out: { tea: 12, salve: 8 } },
  mats:   { at: [[12.2, 17.9], [13.8, 17.9]], stock: { tea: 10, salve: 8, linen: 6, tablet: 4 } },
  stall:  { at: [[7.6, 23.9]], stock: { salve: 8, linen: 6, tablet: 6 }, need: 'stall' },
  hut:    { at: [[18.4, 20.9]], stock: { honey: 9, wood: 6, wax: 6 }, need: 'hut' },
  loom:   { at: [[8, 17]], src: { linen: [4, 8] }, need: 'loom' },
  bath:   { at: [[19.2, 8.9]], stock: { herb: 8 }, need: 'bath' },
  house:  { at: [[13, 9.2]], stock: { linen: 8, water: 8, herb: 8 }, need: 'house' },
  scribe: { at: [[18.2, 17.4]], src: { tablet: [6.5, 6] }, need: 'scribe' }
};

/* ---------- where people are looked after. q: the waiting line (first spot, step, most). road: where they come from and go to ---------- */
const CARE = {
  mats:  { places: [[10.4, 18.8], [15.6, 18.8], [10.4, 21.5], [15.6, 21.5]], q: [13, 20.7, 0, .98, 7], in: [13, 34], out: [[-2, 28.6], [28, 28.6]] },
  hut:   { places: [[19.4, 22.2], [22.2, 22.2]], q: [20.8, 24, 0, .95, 4], in: [28, 27.6], out: [[28, 24]] },
  house: { places: [[10.6, 8.6], [15.4, 8.6], [17.9, 9]], q: [9.2, 9.7, -.98, 0, 5], in: [-2, 9.7], out: [[-2, 8.2]] },
  bath:  { places: [[20.5, 7], [22.4, 7], [21.4, 7.6], [20.1, 7.6], [22.9, 7.6], [21.5, 6.6]], q: [20.7, 10.3, .92, .14, 5], in: [28, 12], out: [[28, 9]] }
};
const SHOP = { q: [5.6, 26.1, .95, .12, 5], in: [-2, 27.4], out: [-2, 24.4], time: 2.4 };

/* ---------- what is wrong, and what helps. use: goods for one person. every: seconds between new people ---------- */
const TREAT = {
  tea:    { st: 'mats', needs: ['belly', 'fever'], use: { tea: 1 }, time: 4.2, pay: 6, every: 1.9 },
  rest:   { st: 'mats', needs: ['belly', 'fever'], use: {}, time: 11, pay: 2, every: 2.6 },     // a place to lie down and some water, when the pot makes nothing for the mats
  salve:  { st: 'mats', needs: ['wound'], use: { salve: 1 }, time: 7, pay: 13, every: 2.6 },
  dress:  { st: 'mats', needs: ['wound'], use: { salve: 1, linen: 1 }, time: 7, pay: 28, every: 2.6 },
  wounds: { st: 'hut', needs: ['deep'], use: { honey: 3 }, time: 7, pay: 66, every: 5 },
  bones:  { st: 'hut', needs: ['bone'], use: { wood: 2 }, time: 13, pay: 44, every: 5 },
  teeth:  { st: 'hut', needs: ['tooth'], use: { wax: 1 }, time: 5, pay: 24, every: 3.2 },
  birth:  { st: 'house', needs: ['birth'], use: { linen: 1, water: 1 }, time: 15, pay: 185, every: 5 },
  eyes:   { st: 'house', needs: ['eye'], use: { herb: 1, water: 1 }, time: 6, pay: 54, every: 3 },
  soak:   { st: 'bath', needs: ['tired'], use: {}, time: 7, pay: 16, every: 1.3, dirt: 3 },
  steep:  { st: 'bath', needs: ['sore'], use: { herb: 1 }, time: 14, pay: 33, every: 2.6, dirt: 1 }
};
const BREW = { tea: { from: { herb: 1, water: 1 }, time: 4, makes: 2 }, salve: { from: { herb: 1, honey: 2 }, time: 10, makes: 2 }, wash: 4 };
const PRICE = { salve: 12, linen: 18, tablet: 11 };      // at the stall
const DIRT = { full: 26, slow: .25, seep: .3 };         // used bath water, until there is a drain

/* ---------- the routes: what the player chooses. The first option is the one it starts with ---------- */
const ROUTES = {
  brew:   { t: 'Brew', need: 'hives', at: [10.2, 14.3], o: [
    ['tea', 'Herb tea', 'Quick and cheap. For bellies and fever.'],
    ['salve', 'Honey salve', 'Slow and needs honey. For wounds. Pays more.'],
    ['both', 'Both', 'Helps everyone. One pot must be washed in between.']] },
  salve:  { t: 'Salve', need: 'stall', at: [8.7, 25.4], o: [
    ['use', 'Use in care', 'For wounds on the mats. Worth more, takes a mat.'],
    ['sell', 'Sell', 'Sold at the stall. Less each, but keeps mats free.']] },
  craft:  { t: 'Healer\'s craft', need: 'hut', at: [17.3, 22.6], o: [
    ['teeth', 'Teeth', 'Beeswax fills a sore tooth. Quick.'],
    ['bones', 'Bones', 'Splints of wood. Slow, needs much wood. Pays well.'],
    ['wounds', 'Wounds', 'Deep wounds. Shares the honey with the pot.']] },
  linen:  { t: 'Linen', need: 'loom', at: [8.9, 15.6], o: [
    ['use', 'Honey dressing', 'Salve under clean linen. Wounds pay double.'],
    ['sell', 'Sell cloth', 'Sold at the stall, right away.']] },
  bath:   { t: 'Bath house', need: 'bath', at: [18.6, 10.2], o: [
    ['soak', 'Open bath', 'Many at once. Leaves dirty water.'],
    ['steep', 'Herb bath', 'Fewer people, more herbs. Cleaner. Pays more each.']] },
  house:  { t: 'Healing house', need: 'house', at: [11.4, 10.6], o: [
    ['eyes', 'Eye care', 'Washed with herbs and clean water. Quick.'],
    ['birth', 'Birth care', 'Linen and clean water. Takes time. Pays most.']] },
  tablet: { t: 'Tablets', need: 'scribe', at: [16.9, 17.5], o: [
    ['keep', 'Keep recipes', 'Helpers look them up and work faster.'],
    ['sell', 'Sell copies', 'Sold at the stall.']] }
};

/* ---------- upgrades. cost: one number per level. need: what must be bought first ---------- */
const UPS = [
  { id: 'helper', n: ['Hire a helper'], at: [10.1, 16], cost: [15] },
  { id: 'gather', n: ['Herb gatherer', 'Second gatherer', 'Third gatherer'], at: [10.1, 12.4], cost: [25, 90, 900], need: ['helper', 'stall', 'bath'] },
  { id: 'mat', n: ['Second mat', 'Third mat', 'Fourth mat'], at: [15.9, 16.2], cost: [45, 135, 260], need: ['gather', 'pot2', 'train'] },
  { id: 'hives', n: ['Honey hives', 'More hives', 'Hive wall'], at: [20, 15.9], cost: [65, 80, 1000], need: ['mat', 'stall', 'loom'] },
  { id: 'runner', n: ['Runner', 'Second runner'], at: [8.1, 18.4], cost: [70, 700], need: ['hives', 'loom'] },
  { id: 'stall', n: ['Stall'], at: [5.8, 23.2], cost: [90], need: ['runner'] },
  { id: 'pot2', n: ['Second pot'], at: [17.2, 13.8], cost: [110], need: ['stall'] },
  { id: 'hut', n: ['Healer\'s hut', 'Second bed'], at: [20.6, 17.8], cost: [175, 280], need: ['pot2', 'wood'] },
  { id: 'wood', n: ['Woodcutter'], at: [6.9, 20.3], cost: [200], need: ['hut'] },
  { id: 'train', n: ['Train helpers'], at: [17.9, 18.4], cost: [220], need: ['hut'] },
  { id: 'era', n: ['NEW ERA'], at: [13, 10.9], cost: [550], need: ['mat:4'] },
  { id: 'loom', n: ['Loom'], at: [7, 15.4], cost: [400], era: 1 },
  { id: 'bath', n: ['Bath house', 'More pools'], at: [17.6, 8.4], cost: [600, 1400], era: 1, need: ['loom', 'house'] },
  { id: 'drain', n: ['Stone drain'], at: [24.2, 10.4], cost: [800], era: 1, need: ['bath'] },
  { id: 'house', n: ['Healing rooms', 'Third room'], at: [13, 10.9], cost: [1100, 2100], era: 1, need: ['drain', 'midwife'] },
  { id: 'scribe', n: ['Scribe'], at: [18.2, 15.4], cost: [1300], era: 1, need: ['house'] },
  { id: 'midwife', n: ['Train midwives'], at: [15.4, 10.9], cost: [1500], era: 1, need: ['house'] },
  { id: 'basket', n: ['Bigger baskets'], at: [7.8, 14.4], cost: [1400], era: 1, need: ['scribe'] }
];
const UP = Object.fromEntries(UPS.map(u => [u.id, u]));

/* who comes just now: some days bring more of one need */
const WAVES = [
  { n: '', w: {} }, { n: 'Many fevers', i: 'fever', w: { tea: 2, salve: .6, dress: .6 } },
  { n: '', w: {} }, { n: 'Many wounds', i: 'wound', w: { salve: 1.8, dress: 1.8, wounds: 1.6, tea: .55 } }
];
const RULE = {
  walk: 3.9, padWait: .3, padPay: 1.2, swWait: .35, carry: 4, pick: .16, coinWait: 3, settle: .5, assist: 1.6, townPay: 1.7,
  waveEvery: 55, awayAfter: 60, awayShare: .5, awayCap: 7200, turn: 6.5, trained: 1.45, recipes: 1.5, recipeTime: 16, endAfter: 14
};

/* ---------- what can never be walked through. [kind, x, y, w or r, h] ---------- */
const SOLID = {
  all: [['c', 13, 14.35, 1.05], ['r', 12.1, 18.45, 1.8, .7], ['r', 19.3, 3.2, 4.4, 1.8], ['c', 3.9, 23, .4], ['c', 1.4, 5.6, .5], ['c', 24.7, 20, .45]],
  first: [['c', 2.6, 19.4, .45], ['r', 9.6, 2, 6.8, 3.4], ['e', 21.4, 6.9, 2.5, 1.35], ['c', 24.2, 16.9, .4]],
  town: [['r', 6.8, 2, 11.8, 5.3], ['r', 19, 5.7, 5, 2.5], ['c', 17.6, 12.3, .75]],
  pot2: [['c', 15.4, 14.3, .75]], hives: [['r', 20.8, 13.3, 2.9, 1.1]], stall: [['r', 4.2, 24.2, 2.9, 1]], hut: [['r', 18.9, 18.9, 3.9, 1.7]],
  loom: [['r', 5, 16.1, 2.4, .8]], scribe: [['r', 17.2, 16, 2.1, .7]], house: []
};
