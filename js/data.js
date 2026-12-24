// Jarling: Pocket Critter – formerna, maten, möblerna, burktemana, gåvorna, önskemålen och «Fler spel».
// All text är par [engelska, svenska]; övriga språk slås upp i js/i18n/<id>.js med engelskan som nyckel.

// ---------- formerna ----------
// Ett ägg kläcks till steg 1. Varje förvandling kommer efter ett antal omsorgsdagar (GROW) och väljer gren efter
// hur man har skött Jarlingen under steget som gick:
//   steg 1 → 2: mest lek (hopp), mest ljusbär (bar) eller mest mossa (moss)
//   steg 2 → 3: mest städning (glans), mest sömn (drom) eller flest besök och presenter (van)
//   steg 3 → 4: den vuxna formen för grenen, eller en sällsynt form om dess villkor är uppfyllt (rare)
// Utseendet byggs av delarna: kropp (färgramp + form), öron, horn, vingar, svans, mönster och något på huvudet.
// Färgramperna ligger nära Drömgårdens paletter (ljus → bas → skugga → mörk).
export const RAMP = {
  creme: ['#fff8ec', '#f6e2c8', '#e0c090', '#b08a5c'],
  persika: ['#ffd8b0', '#f4b07c', '#d8864e', '#a8603a'],
  rosa: ['#ffd0e0', '#ff9ec4', '#e070a0', '#a84a78'],
  bar: ['#f8b0d8', '#d870b0', '#a8488a', '#74305e'],
  moss: ['#d8f0a0', '#a8d65a', '#76ae44', '#4c8a36'],
  himmel: ['#d8ecff', '#a8ccf4', '#7aa4dc', '#4e74b0'],
  lila: ['#ecd4f8', '#c8a0e8', '#a074d0', '#6e4ca0'],
  sol: ['#fff4b8', '#f6d870', '#e0aa40', '#a87428'],
  mynta: ['#d8f8e8', '#9ce0c0', '#5cb894', '#38866c'],
  rost: ['#f8c8a0', '#e8905c', '#c0643a', '#8a4226'],
  natt: ['#c8c4f0', '#8c88d0', '#605ca8', '#403c7c'],
  plommon: ['#e8b8e0', '#b878b8', '#8a4c8c', '#5c3060'],
  korall: ['#ffd0c0', '#ff9a84', '#e8604c', '#a8403a'],
  guld: ['#fff8c8', '#ffe070', '#e8b840', '#b08020'],
  sno: ['#fff8ec', '#e4f0fa', '#b8d4ec', '#7c9cc8'],
};
// s = steg (1–4), fam = familj ('j' = Jarling, 's' = Skymning i Andra ägget), fran = formen den kommer ifrån,
// gren = vad som krävs, rare = sällsynt, kropp: ramp, form ('rund' | 'hog' | 'bred' | 'droppe'), storlek (bildpunkter)
// delar: ora ('runda' | 'spetsiga' | 'langa' | 'flikar'), horn ('sma' | 'gevir' | 'stjarna' | 'spiral'),
//        vinge ('blad' | 'fjaril' | 'mal' | 'drake'), svans ('kort' | 'krull' | 'fluff' | 'blad' | 'lykta'),
//        monster ('prickar' | 'rander' | 'mage' | 'stjarnor'), topp ('grodd' | 'bar' | 'mossa' | 'svamp' | 'antenn' | 'krona' | 'luva' | 'blomma'),
//        hjarta = hjärtats färg, glans = skimmer runt kroppen
export const FORMS = [
  { id: 'pip', s: 1, fam: 'j', name: ['Pip', 'Pip'], ramp: 'creme', form: 'rund', size: 14, hjarta: '#ff9ec4', hint: ['Hatches from the glowing egg.', 'Kläcks ur det lysande ägget.'] },
  // steg 2
  { id: 'hopp', s: 2, fam: 'j', fran: 'pip', gren: 'lek', name: ['Hopling', 'Hoppling'], ramp: 'persika', form: 'rund', size: 16, ora: 'langa', svans: 'kort', hjarta: '#ff9ec4', hint: ['Loves to play. Catch lots of fireflies together.', 'Älskar att leka. Fånga många eldflugor tillsammans.'] },
  { id: 'bar', s: 2, fam: 'j', fran: 'pip', gren: 'bar', name: ['Berrybud', 'Bärling'], ramp: 'rosa', form: 'droppe', size: 16, topp: 'bar', hjarta: '#fff0a0', hint: ['Grows from light-berries. Feed it more berries than moss.', 'Växer av ljusbär. Ge den fler bär än mossa.'] },
  { id: 'moss', s: 2, fam: 'j', fran: 'pip', gren: 'mossa', name: ['Mossling', 'Mossling'], ramp: 'moss', form: 'bred', size: 16, topp: 'mossa', svans: 'blad', hjarta: '#ff9ec4', hint: ['Grows calm on moss. Feed it mostly moss.', 'Blir lugn av mossa. Ge den mest mossa.'] },
  // steg 3
  { id: 'glanshopp', s: 3, fam: 'j', fran: 'hopp', gren: 'stad', name: ['Sparkhop', 'Glanshopp'], ramp: 'creme', form: 'rund', size: 18, ora: 'langa', svans: 'fluff', glans: 1, hjarta: '#ff9ec4', hint: ['A Hopling in a sparkling clean jar.', 'En Hoppling i en skinande ren burk.'] },
  { id: 'dromhopp', s: 3, fam: 'j', fran: 'hopp', gren: 'sov', name: ['Dozyhop', 'Drömhopp'], ramp: 'himmel', form: 'rund', size: 18, ora: 'langa', topp: 'luva', svans: 'kort', hjarta: '#fff0a0', hint: ['A Hopling that gets a good night\'s sleep.', 'En Hoppling som får sova gott om nätterna.'] },
  { id: 'vanhopp', s: 3, fam: 'j', fran: 'hopp', gren: 'besok', name: ['Buddyhop', 'Vänhopp'], ramp: 'korall', form: 'rund', size: 18, ora: 'langa', monster: 'prickar', svans: 'kort', hjarta: '#fff0a0', hint: ['A Hopling with many friends to visit.', 'En Hoppling med många vänner att hälsa på.'] },
  { id: 'glansbar', s: 3, fam: 'j', fran: 'bar', gren: 'stad', name: ['Glossberry', 'Glansbär'], ramp: 'rosa', form: 'droppe', size: 18, topp: 'blomma', glans: 1, hjarta: '#fff0a0', hint: ['A Berrybud in a sparkling clean jar.', 'En Bärling i en skinande ren burk.'] },
  { id: 'drombar', s: 3, fam: 'j', fran: 'bar', gren: 'sov', name: ['Dreamberry', 'Drömbär'], ramp: 'plommon', form: 'droppe', size: 18, topp: 'bar', monster: 'stjarnor', hjarta: '#fff0a0', hint: ['A Berrybud that sleeps sweetly.', 'En Bärling som sover sött.'] },
  { id: 'delbar', s: 3, fam: 'j', fran: 'bar', gren: 'besok', name: ['Shareberry', 'Delbär'], ramp: 'bar', form: 'droppe', size: 18, topp: 'bar', ora: 'flikar', hjarta: '#fff0a0', hint: ['A Berrybud that loves visits and presents.', 'En Bärling som älskar besök och presenter.'] },
  { id: 'daggmossa', s: 3, fam: 'j', fran: 'moss', gren: 'stad', name: ['Dewmoss', 'Daggmossa'], ramp: 'mynta', form: 'bred', size: 18, topp: 'mossa', svans: 'blad', glans: 1, hjarta: '#ff9ec4', hint: ['A Mossling in a sparkling clean jar.', 'En Mossling i en skinande ren burk.'] },
  { id: 'slummer', s: 3, fam: 'j', fran: 'moss', gren: 'sov', name: ['Snoozemoss', 'Slummermossa'], ramp: 'moss', form: 'bred', size: 19, topp: 'svamp', svans: 'blad', hjarta: '#fff0a0', hint: ['A Mossling that naps a lot.', 'En Mossling som sover mycket.'] },
  { id: 'vanmossa', s: 3, fam: 'j', fran: 'moss', gren: 'besok', name: ['Friendmoss', 'Vänmossa'], ramp: 'moss', form: 'bred', size: 18, topp: 'blomma', ora: 'runda', svans: 'blad', hjarta: '#ff9ec4', hint: ['A Mossling with many friends.', 'En Mossling med många vänner.'] },
  // steg 4: en vuxen form per gren
  { id: 'stjarnhopp', s: 4, fam: 'j', fran: 'glanshopp', name: ['Starhopper', 'Stjärnhoppare'], ramp: 'creme', form: 'hog', size: 20, ora: 'langa', svans: 'fluff', monster: 'stjarnor', glans: 1, hjarta: '#ff9ec4', hint: ['Grows up from a Sparkhop.', 'Växer upp ur en Glanshopp.'] },
  { id: 'manhare', s: 4, fam: 'j', fran: 'dromhopp', name: ['Moonhare', 'Månhare'], ramp: 'himmel', form: 'hog', size: 20, ora: 'langa', horn: 'sma', svans: 'fluff', hjarta: '#fff0a0', hint: ['Grows up from a Dozyhop.', 'Växer upp ur en Drömhopp.'] },
  { id: 'gladhopp', s: 4, fam: 'j', fran: 'vanhopp', name: ['Jollyhop', 'Gladhopp'], ramp: 'korall', form: 'hog', size: 20, ora: 'langa', monster: 'prickar', svans: 'krull', hjarta: '#fff0a0', hint: ['Grows up from a Buddyhop.', 'Växer upp ur en Vänhopp.'] },
  { id: 'rosenglans', s: 4, fam: 'j', fran: 'glansbar', name: ['Rosegleam', 'Rosenglans'], ramp: 'rosa', form: 'droppe', size: 20, topp: 'blomma', vinge: 'fjaril', glans: 1, hjarta: '#fff0a0', hint: ['Grows up from a Glossberry.', 'Växer upp ur ett Glansbär.'] },
  { id: 'plommondrom', s: 4, fam: 'j', fran: 'drombar', name: ['Plumdream', 'Plommondröm'], ramp: 'plommon', form: 'droppe', size: 20, topp: 'luva', monster: 'stjarnor', vinge: 'mal', hjarta: '#fff0a0', hint: ['Grows up from a Dreamberry.', 'Växer upp ur ett Drömbär.'] },
  { id: 'barklocka', s: 4, fam: 'j', fran: 'delbar', name: ['Berrybell', 'Bärklocka'], ramp: 'bar', form: 'droppe', size: 20, topp: 'bar', ora: 'flikar', svans: 'krull', hjarta: '#fff0a0', hint: ['Grows up from a Shareberry.', 'Växer upp ur ett Delbär.'] },
  { id: 'daggdrake', s: 4, fam: 'j', fran: 'daggmossa', name: ['Dewdrake', 'Daggdrake'], ramp: 'mynta', form: 'bred', size: 20, horn: 'sma', vinge: 'drake', svans: 'blad', glans: 1, hjarta: '#ff9ec4', hint: ['Grows up from a Dewmoss.', 'Växer upp ur en Daggmossa.'] },
  { id: 'mossbjorn', s: 4, fam: 'j', fran: 'slummer', name: ['Mossbear', 'Mossbjörn'], ramp: 'rost', form: 'bred', size: 22, ora: 'runda', topp: 'mossa', monster: 'mage', hjarta: '#ff9ec4', hint: ['Grows up from a Snoozemoss.', 'Växer upp ur en Slummermossa.'] },
  { id: 'ormbunksvan', s: 4, fam: 'j', fran: 'vanmossa', name: ['Fernfriend', 'Ormbunksvän'], ramp: 'moss', form: 'hog', size: 20, horn: 'gevir', topp: 'blomma', svans: 'blad', hjarta: '#ff9ec4', hint: ['Grows up from a Friendmoss.', 'Växer upp ur en Vänmossa.'] },
  // de sällsynta (steg 4, går före den vanliga vuxna formen)
  { id: 'stjarnjarling', s: 4, fam: 'j', rare: 'stjarna', name: ['Starjar', 'Stjärnjarling'], ramp: 'natt', form: 'rund', size: 21, horn: 'stjarna', vinge: 'fjaril', monster: 'stjarnor', glans: 1, hjarta: '#fff0a0',
    hint: ['Rare. Some say it appears when a Jarling has been truly happy for a long time.', 'Sällsynt. Det sägs att den visar sig när en Jarling har varit riktigt glad länge.'],
    exakt: ['Keep at least 4 hearts on every care day of the third form, and have a streak of 14 days when it transforms.', 'Håll minst 4 hjärtan varje omsorgsdag i den tredje formen, och ha en svit på 14 dagar när den förvandlas.'] },
  { id: 'lyktjarling', s: 4, fam: 'j', rare: 'lykta', name: ['Lanternling', 'Lyktjarling'], ramp: 'sol', form: 'rund', size: 21, topp: 'antenn', svans: 'lykta', vinge: 'mal', glans: 1, hjarta: '#ff9a84',
    hint: ['Rare. It is drawn to jars with many visitors.', 'Sällsynt. Den dras till burkar med många besökare.'],
    exakt: ['Receive at least 2 presents from friends during the third form.', 'Få minst 2 presenter från vänner under den tredje formen.'] },
  // s7: vinterformen – bara ur ett ägg som kläcktes i vinterveckan (19 dec–6 jan) och växte upp som Hoppling.
  // Räknas inte bland de 24 (vinter: 1) och står sist i Formbokens Jarling-flik med en snöflinga.
  { id: 'snohopp', s: 4, fam: 'j', rare: 'vinter', vinter: 1, name: ['Snowhop', 'Snöhopp'], ramp: 'sno', form: 'hog', size: 20, ora: 'langa', svans: 'fluff', monster: 'stjarnor', glans: 1, hjarta: '#a8e4f0',
    hint: ['Rare. Only an egg that hatched in the winter week (19 Dec–6 Jan) can grow into one.', 'Sällsynt. Bara ett ägg som kläckts i vinterveckan (19 dec–6 jan) kan växa upp till en.'],
    exakt: ['Hatch the egg between 19 Dec and 6 Jan and let it grow up as a Hopling.', 'Kläck ägget mellan 19 dec och 6 jan och låt den växa upp som en Hoppling.'] },
  // Andra ägget: Skymningsfamiljen, 8 egna former (steg 1–3)
  { id: 'skymmis', s: 1, fam: 's', name: ['Dusky', 'Skymmis'], ramp: 'natt', form: 'rund', size: 14, ora: 'spetsiga', hjarta: '#fff0a0', hint: ['Hatches from the twilight egg.', 'Kläcks ur skymningsägget.'] },
  { id: 'nattvinge', s: 2, fam: 's', fran: 'skymmis', gren: 'lek', name: ['Nightwing', 'Nattvinge'], ramp: 'natt', form: 'rund', size: 17, ora: 'spetsiga', vinge: 'mal', hjarta: '#fff0a0', hint: ['A Dusky that plays a lot.', 'En Skymmis som leker mycket.'] },
  { id: 'plommontuss', s: 2, fam: 's', fran: 'skymmis', gren: 'bar', name: ['Plumpuff', 'Plommontuss'], ramp: 'plommon', form: 'rund', size: 17, ora: 'spetsiga', svans: 'fluff', hjarta: '#fff0a0', hint: ['A Dusky fed on light-berries.', 'En Skymmis som äter ljusbär.'] },
  { id: 'skuggmossa', s: 2, fam: 's', fran: 'skymmis', gren: 'mossa', name: ['Shademoss', 'Skuggmossa'], ramp: 'mynta', form: 'bred', size: 17, ora: 'spetsiga', topp: 'mossa', hjarta: '#fff0a0', hint: ['A Dusky fed on moss.', 'En Skymmis som äter mossa.'] },
  { id: 'manmal', s: 3, fam: 's', fran: 'nattvinge', name: ['Moonmoth', 'Månmal'], ramp: 'himmel', form: 'hog', size: 20, topp: 'antenn', vinge: 'mal', monster: 'stjarnor', hjarta: '#fff0a0', hint: ['Grows up from a Nightwing.', 'Växer upp ur en Nattvinge.'] },
  { id: 'skymningsbar', s: 3, fam: 's', fran: 'plommontuss', name: ['Duskberry', 'Skymningsbär'], ramp: 'plommon', form: 'droppe', size: 20, topp: 'bar', ora: 'spetsiga', svans: 'krull', hjarta: '#fff0a0', hint: ['Grows up from a Plumpuff.', 'Växer upp ur en Plommontuss.'] },
  { id: 'lysormbunke', s: 3, fam: 's', fran: 'skuggmossa', name: ['Glowfern', 'Lysormbunke'], ramp: 'mynta', form: 'hog', size: 20, horn: 'gevir', svans: 'blad', glans: 1, hjarta: '#fff0a0', hint: ['Grows up from a Shademoss.', 'Växer upp ur en Skuggmossa.'] },
  { id: 'norrsken', s: 3, fam: 's', rare: 'norrsken', name: ['Aurora', 'Norrskensjarling'], ramp: 'lila', form: 'rund', size: 21, horn: 'spiral', vinge: 'fjaril', svans: 'fluff', glans: 1, hjarta: '#a8e4f0',
    hint: ['Rare. It only shows up for a Dusky with a perfect mood.', 'Sällsynt. Den visar sig bara för en Skymmis på strålande humör.'],
    exakt: ['Keep all 5 hearts on every care day of the second form, and have a streak of 10 days when it transforms.', 'Håll alla 5 hjärtan varje omsorgsdag i den andra formen, och ha en svit på 10 dagar när den förvandlas.'] },
];
export const formOf = (id) => FORMS.find((f) => f.id === id) || FORMS[0];
export const JARLING_FORMS = FORMS.filter((f) => f.fam === 'j' && !f.vinter);   // de 24
export const VINTER_FORMS = FORMS.filter((f) => f.vinter);   // s7: Snöhopp
export const SKYMNING_FORMS = FORMS.filter((f) => f.fam === 's');  // de 8 i Andra ägget
// omsorgsdagar som behövs för att lämna ett steg: första varvet, och senare varv (hyllans Jarlingar hjälper till)
export const GROW = { j: [0, 2, 3, 4], s: [0, 2, 3] };
export const GROW_LATER = { j: [0, 1, 2, 3], s: [0, 1, 2] };
export const ADULT_REST = 2;   // omsorgsdagar som vuxen innan ett nytt ägg lyser i burken
export const MAX_STAGE = { j: 4, s: 3 };

// ---------- maten ----------
export const FOOD = {
  mossa: { name: ['Moss', 'Mossa'], mat: 35, lek: 0, cost: 0, perDay: 4, about: ['Free, four servings a day.', 'Gratis, fyra portioner om dagen.'] },
  bar: { name: ['Light-berry', 'Ljusbär'], mat: 45, lek: 15, cost: 15, about: ['Sweet and glowing. Makes it happy.', 'Söta och lysande. Gör den glad.'] },
};

// ---------- möblerna (plats i burken: golvV, golvH, golvM, bak, hang, sang) ----------
export const FURN = [
  { id: 'matta', slot: 'golvM', cost: 40, name: ['Moss rug', 'Mossmatta'] },
  { id: 'boll', slot: 'golvV', cost: 50, name: ['Moss ball', 'Mossboll'] },
  { id: 'lykta', slot: 'hang', cost: 60, name: ['Little lantern', 'Liten lykta'] },
  { id: 'blomma', slot: 'golvH', cost: 80, name: ['Glow flower', 'Lysblomma'] },
  { id: 'sten', slot: 'golvV', cost: 100, name: ['Glitter stone', 'Glittersten'] },
  { id: 'svampsang', slot: 'sang', cost: 120, name: ['Mushroom bed', 'Svampsäng'], perk: ['+25 % glimmer while it sleeps', '+25 % glimmer när den sover'] },
  { id: 'svampbord', slot: 'golvH', cost: 140, name: ['Mushroom table', 'Svampbord'] },
  { id: 'gunga', slot: 'hang', cost: 160, name: ['Leaf swing', 'Lövgunga'] },
  { id: 'bokhylla', slot: 'bak', cost: 180, name: ['Bookshelf', 'Bokhylla'] },
  { id: 'stjarnmobil', slot: 'hang', cost: 220, name: ['Star mobile', 'Stjärnmobil'] },
  { id: 'tekopp', slot: 'golvH', cost: 260, name: ['Teacup bath', 'Tekoppsbad'] },
  { id: 'teleskop', slot: 'bak', cost: 320, name: ['Tiny telescope', 'Litet teleskop'] },
  { id: 'guldlykta', slot: 'hang', cost: 0, name: ['Golden lantern', 'Guldlykta'], only: 'startpaket' },
];
export const furnOf = (id) => FURN.find((f) => f.id === id);
// möbelnivåerna 1–20 (balansrundan 23 dec): små steg med glimmer på möbler man redan har. Nivå 4, 7 och 10 ger nytt utseende, 11–20 är för den som vill samla vidare
// (art.js: blad och blommor, guldkant, gnistor), och varje nivå på en möbel i burken gör att glädjen håller längre.
export const LV_MAX = 20;
export const lvCost = (f, n) => 5 * Math.round((20 + 0.12 * (f.cost || 200)) * (1 + 0.45 * (n - 2)) / 5);   // priset för att nå nivå n
export const lvStil = (lv) => (lv >= 10 ? 3 : lv >= 7 ? 2 : lv >= 4 ? 1 : 0);

// ---------- små mål i lekarna: ett per lek, nya varje morgon, mitt på dagen och på kvällen. Missade mål kostar inget ----------
export const STUND = { flugor: { n: 30, g: 15 }, bubbel: { n: 24, g: 15 }, par: { n: 6, g: 15 } };
export const SLOTS = ['golvV', 'golvM', 'golvH', 'bak', 'hang', 'sang'];

// ---------- burktemana (glasets ton, kanten, mossan) ----------
export const THEMES = {
  glas: { name: ['Clear glass', 'Klart glas'], cost: 0, glas: '#d8ecf0', kant: '#a8c8d0', lock: '#c98e52', moss: 'moss' },
  barnsten: { name: ['Amber', 'Bärnsten'], cost: 300, glas: '#f6d8a0', kant: '#d8a860', lock: '#a46a3a', moss: 'moss' },
  frost: { name: ['Frost', 'Frost'], cost: 300, glas: '#e8f4ff', kant: '#b8d0ec', lock: '#8cb0c0', moss: 'mynta' },
  rosa: { name: ['Rose glass', 'Rosenglas'], cost: 400, glas: '#ffe0ec', kant: '#f0b0c8', lock: '#c8503e', moss: 'moss' },
  havsglas: { name: ['Sea glass', 'Havsglas'], cost: 500, glas: '#c8f0e8', kant: '#7cc4bc', lock: '#3d6cb8', moss: 'mynta' },
  ormbunke: { name: ['Fern glass', 'Ormbunksglas'], cost: 700, glas: '#e0f0c0', kant: '#a0c878', lock: '#4c8a36', moss: 'moss' },
  barglas: { name: ['Berry glass', 'Bärglas'], cost: 900, glas: '#f4d0ec', kant: '#c888c0', lock: '#74305e', moss: 'moss' },
  // de tre sällsynta temana följer med Formlyktan
  stjarnnatt: { name: ['Starry night', 'Stjärnnatt'], rare: true, glas: '#c8c4f0', kant: '#8c88d0', lock: '#52307c', moss: 'mynta', stjarnor: true },
  korall: { name: ['Coral', 'Korall'], rare: true, glas: '#ffd8cc', kant: '#ff9a84', lock: '#a8403a', moss: 'moss' },
  guldglas: { name: ['Gold glass', 'Guldglas'], rare: true, glas: '#fff4c0', kant: '#e8c050', lock: '#a87020', moss: 'moss' },
  // vinterveckans tema: kommer med dagens gåva 19 dec–6 jan och finns kvar sedan
  snoglas: { name: ['Snow globe', 'Snöglas'], vinter: true, glas: '#f0f8ff', kant: '#c8dcf0', lock: '#c23e3a', moss: 'mynta', stjarnor: true },
};
export const THEME_ORDER = ['glas', 'barnsten', 'frost', 'rosa', 'havsglas', 'ormbunke', 'barglas', 'stjarnnatt', 'korall', 'guldglas', 'snoglas'];

// ---------- dagens önskemål (ett nytt varje morgon; blir det tomt i magen går maten före) ----------
export const WISHES = {
  bar: { t: ['a light-berry', 'ett ljusbär'], kort: ['BERRY', 'LJUSBÄR'], icon: 'berry' },
  mossa: { t: ['some moss', 'lite mossa'], kort: ['MOSS', 'MOSSA'], icon: 'moss' },
  leka: { t: ['a game', 'en lek'], kort: ['PLAY', 'LEKA'], icon: 'play' },
  stada: { t: ['a clean jar', 'en ren burk'], kort: ['CLEAN', 'STÄDA'], icon: 'broom' },
  mobel: { t: ['something new in the jar', 'något nytt i burken'], kort: ['NEW THING', 'NÅGOT NYTT'], icon: 'chair' },
  besok: { t: ['a visit to a friend', 'ett besök hos en vän'], kort: ['A VISIT', 'BESÖK'], icon: 'friends' },
  sova: { t: ['a nap', 'en tupplur'], kort: ['SLEEP', 'SOVA'], icon: 'moon' },
  // bara i vinterveckan: fånga en snöflinga i leken
  snoflinga: { t: ['a snowflake', 'en snöflinga'], kort: ['SNOW', 'SNÖ'], icon: 'star', vinter: true },
};
export const WISH_GLIMMER = 25;

// ---------- presenter till vänner ----------
export const PRESENTS = {
  eldfluga: { name: ['a firefly', 'en eldfluga'], icon: 'firefly', ger: 10 },
  bar: { name: ['a light-berry', 'ett ljusbär'], icon: 'berry' },
  glimmer: { name: ['a little glimmer', 'lite glimmer'], icon: 'glimmer', ger: 20 },
};

// dagens gåva: sju kort, ett per dag man kommer. Dag 5 = en överraskning, dag 7 = en möbel (stjärnmobilen första gången)
export const GIFTS = [{ g: 20 }, { g: 30 }, { g: 40 }, { g: 50 }, { box: 1 }, { g: 60 }, { mobel: 1, g: 80 }];

// Jarlingens namn (väljs ur listan, tärningen slår ett nytt – ingen textinmatning)
export const JNAMES = ['Pim', 'Lumi', 'Totte', 'Mio', 'Nell', 'Puff', 'Kiki', 'Bo', 'Ilse', 'Tuva', 'Nox', 'Fia', 'Ludde', 'Smilla', 'Rufus', 'Plupp', 'Vilda', 'Moss', 'Juni', 'Elvin', 'Tilde', 'Sigge', 'Bläck', 'Liv'];
// smeknamn till vänlistan (ingen textinmatning)
export const NICK_A = ['Mossy', 'Glowy', 'Sleepy', 'Berry', 'Cozy', 'Tiny', 'Misty', 'Merry', 'Quiet', 'Bouncy', 'Sunny', 'Jolly', 'Starry', 'Fuzzy', 'Lucky', 'Gentle'];
export const NICK_B = ['Jar', 'Moss', 'Firefly', 'Berry', 'Lantern', 'Pebble', 'Fern', 'Moth', 'Acorn', 'Petal', 'Dewdrop', 'Mushroom', 'Owl', 'Sprout', 'Star', 'Glimmer'];
// grannen: en burk som alltid går att hälsa på (för den som inte har vänner än)
export const NEIGHBOUR = { kod: 'granne', namn: ['Granny Tuva', 'Tant Tuva'] };

// «Fler spel från 8bitcat» – reserv utan nät (listan hämtas annars från appar.8bitcat.io). Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6846888788', sv: 'Kitebell Tower', en: 'Kitebell Tower' },
];

// ---------- garderoben: mössor och hattar som Jarlingen bär i burken och när vänner hälsar på ----------
export const HATTAR = [
  { id: 'julmossa', cost: 150, name: ['Santa hat', 'Julmössa'] },
  { id: 'blomkrans', cost: 200, name: ['Flower crown', 'Blomkrans'] },
  { id: 'rosett', cost: 250, name: ['Bow', 'Rosett'] },
  { id: 'lovhatt', cost: 300, name: ['Leaf hat', 'Lövhatt'] },
  { id: 'stjarna', cost: 400, name: ['Star clip', 'Stjärnspänne'] },
  { id: 'krona', cost: 600, name: ['Crown', 'Krona'] },
];

// ---------- milstolpar: tolv mål med glimmer (Formboken → Mål) ----------
// v = vilket tal som räknas (screens.js malVarde), n = målet, g = glimmer
export const MAL = [
  { id: 'f3', v: 'former', n: 3, g: 30, t: ['Find {0} forms', 'Hitta {0} former'] },
  { id: 'f5', v: 'former', n: 5, g: 60, t: ['Find {0} forms', 'Hitta {0} former'] },
  { id: 'f10', v: 'former', n: 10, g: 150, t: ['Find {0} forms', 'Hitta {0} former'] },
  { id: 's3', v: 'svit', n: 3, g: 30, t: ['Reach a streak of {0} days', 'Nå en svit på {0} dagar'] },
  { id: 's7', v: 'svit', n: 7, g: 80, t: ['Reach a streak of {0} days', 'Nå en svit på {0} dagar'] },
  { id: 's14', v: 'svit', n: 14, g: 150, t: ['Reach a streak of {0} days', 'Nå en svit på {0} dagar'] },
  { id: 'm3', v: 'mobler', n: 3, g: 40, t: ['Own {0} pieces of furniture', 'Ha {0} möbler'] },
  { id: 'm6', v: 'mobler', n: 6, g: 80, t: ['Own {0} pieces of furniture', 'Ha {0} möbler'] },
  { id: 'v1', v: 'vanner', n: 1, g: 40, t: ['Add {0} friend', 'Lägg till {0} vän'] },
  { id: 'v3', v: 'vanner', n: 3, g: 80, t: ['Add {0} friends', 'Lägg till {0} vänner'] },
  { id: 'e50', v: 'flugor', n: 50, g: 50, t: ['Catch {0} fireflies', 'Fånga {0} eldflugor'] },
  { id: 'agg', v: 'hylla', n: 1, g: 100, t: ['Wake a new egg', 'Väck ett nytt ägg'] },
];
