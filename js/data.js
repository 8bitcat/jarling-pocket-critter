// Kitebell Tower – världarna, drakdelarna, invånarna, gåvorna, uppdragen och «Fler spel».
// All text är par [engelska, svenska].

// Var tionde våning är en ny värld (våning 1–9, 10–19, 20–29, 30–39, 40–49), sedan börjar varvet om med starkare vind.
// Lyktloftet (världen högst upp) kom i 1.1.
export const WORLDS = [
  { id: 'ivy', name: ['Ivy Halls', 'Murgrönssalarna'], sky: ['#f2b88a', '#f2dca0', '#fff4dc'], wall: '#b0a898', about: ['Sleepy stone halls wrapped in ivy. The sun is just rising.', 'Sömniga stensalar inlindade i murgröna. Solen har precis gått upp.'] },
  { id: 'cloud', name: ['Cloud Garden', 'Molnträdgården'], sky: ['#6cc4e4', '#a8e4f0', '#fff4dc'], wall: '#d8c8ac', about: ['Flower pots on the window sills and warm updrafts between the clouds.', 'Blomkrukor i fönstren och varma uppvindar mellan molnen.'] },
  { id: 'clock', name: ['The Clockwork', 'Urverket'], sky: ['#e8a868', '#f2c27e', '#f2dca0'], wall: '#c8503e', about: ['Brass cogs that never stopped turning, even when the wind slept.', 'Kugghjul i mässing som aldrig slutade snurra, inte ens när vinden sov.'] },
  { id: 'storm', name: ['Storm Roof', 'Stormtaket'], sky: ['#4e3a5c', '#6a5a7c', '#8a7c94'], wall: '#6a8ea4', about: ['Slate tiles, lightning and the crows\' own nests. Hold on to your kite!', 'Skifferplattor, blixtar och kråkornas egna bon. Håll i draken!'] },
  { id: 'lantern', name: ['Lantern Loft', 'Lyktloftet'], sky: ['#2a1c3e', '#46305e', '#6a4a7c'], wall: '#6c5278', ny: '1.1', about: ['Paper lanterns, sleepy bats and the moths who light the way. Find all ten lanterns!', 'Papperslyktor, sömniga fladdermöss och malarna som lyser upp vägen. Hitta alla tio lyktor!'] },
];
export const FLOOR_H = 480;        // en våning i pixlar (8 px = 1 meter, alltså 60 m per våning)
export const PX_PER_M = 8;
export const worldOf = (floor1) => WORLDS[Math.floor(floor1 / 10) % WORLDS.length];
export const worldIdx = (floor1) => Math.floor(floor1 / 10) % WORLDS.length;
export const lapOf = (floor1) => Math.floor(floor1 / (10 * WORLDS.length));
export const NY = '1.1';          // versionen med det senaste nya innehållet («Nytt»-märket)
export const LANTERNS = 10;       // lyktorna i Lyktloftet (en per våning)

// invånarna som vaknar när klockan ringer (en per värld) och deras hälsningar
export const FOLK = {
  ivy: { name: 'Pim', who: ['the bell mouse', 'klockmusen'], spr: 'pim' },
  cloud: { name: 'Nimbus', who: ['the cloud sheep', 'molnfåret'], spr: 'nimbus' },
  clock: { name: 'Kuggis', who: ['the clock beetle', 'urverksbaggen'], spr: 'kuggis' },
  storm: { name: 'Tova', who: ['the storm owl', 'stormugglan'], spr: 'tova' },
  lantern: { name: 'Lumi', who: ['the lantern moth', 'lyktmalen'], spr: 'lumi' },
};
export const HELLO = [
  ['Thank you, Wren!', 'Tack, Wren!'], ['The bell! I heard the bell!', 'Klockan! Jag hörde klockan!'], ['Our floor is awake again!', 'Vår våning är vaken igen!'],
  ['The wind is back!', 'Vinden är tillbaka!'], ['Look at the colours!', 'Titta på färgerna!'], ['A hundred years of quiet …', 'Hundra år av tystnad …'],
  ['Mind the crows up there.', 'Akta kråkorna där uppe.'], ['What a kite!', 'Vilken drake!'],
];

// drakdelarna i ateljén: kostnad i fjädrar per nivå
export const PARTS = [
  { id: 'glid', icon: 'kite', name: ['Longer wings', 'Längre vingar'], about: ['The kite glides longer before it tires.', 'Draken glider längre innan den tröttnar.'], cost: [60, 150, 300, 500, 800] },
  { id: 'dubbel', icon: 'wind', name: ['Double jump', 'Dubbelhopp'], about: ['Tap again in the air for a second jump.', 'Tryck igen i luften för ett andra hopp.'], cost: [400] },
  { id: 'magnet', icon: 'feather', name: ['Wind magnet', 'Vindmagnet'], about: ['A little breeze pulls feathers to you.', 'En liten bris drar fjädrarna till dig.'], cost: [200, 450, 900] },
];
// drakens utseende (svansen och duken). lapp = start, sol = sviten dag 7, regnbage = Silkesdraken
export const LOOKS = {
  lapp: { name: ['Patched kite', 'Lappad drake'], short: ['Patched', 'Lappad'], a: '#e8604c', b: '#fff4dc', tail: ['#e8604c', '#fff4dc'] },
  sol: { name: ['Sunrise kite', 'Soluppgångsdraken'], short: ['Sunrise', 'Solgång'], a: '#f6d050', b: '#ff9a84', tail: ['#f6d050', '#ff9a84', '#fff4dc'] },
  regnbage: { name: ['Silk kite', 'Silkesdraken'], short: ['Silk', 'Silke'], a: '#a874d0', b: '#fff4dc', tail: ['#e8604c', '#f6d050', '#86c04a', '#5a90dc', '#a874d0'] },
  // 1.1: nattdraken köps för fjädrar, lyktdraken ger lyktsamlingen, norrskensdraken finns i Norrskenspaketet
  natt: { name: ['Night kite', 'Nattdraken'], short: ['Night', 'Natt'], a: '#3d6cb8', b: '#f6d050', tail: ['#3d6cb8', '#f6d050', '#284a88'], cost: 600 },
  lykta: { name: ['Lantern kite', 'Lyktdraken'], short: ['Lantern', 'Lykta'], a: '#e87a3c', b: '#fff0a0', tail: ['#e87a3c', '#fff0a0', '#c23e3a'] },
  norrsken: { name: ['Aurora kite', 'Norrskensdraken'], short: ['Aurora', 'Norrsken'], a: '#3cb88a', b: '#a8e4f0', tail: ['#3cb88a', '#86d6b0', '#a8e4f0', '#a874d0', '#e8604c'] },
};

// 1.1: följeslagarna som flyger bredvid Wren (bara utseende, de ändrar inte klättringen)
export const PETS = {
  sparv: { name: ['Sparrow', 'Sparven'], how: ['Wake the Lantern Loft (floor 40).', 'Väck Lyktloftet (våning 40).'] },
  mal: { name: ['Little moth', 'Lilla malen'], how: ['Find all ten lanterns.', 'Hitta alla tio lyktor.'] },
  uggla: { name: ['Owlet', 'Ugglungen'], how: ['In the Aurora Pack.', 'I Norrskenspaketet.'] },
};

// dagens gåva: sju kort, ett per dag man kommer. Dag 7 = en drakdel (gratis nivå) och första gången solskinnsdraken
export const GIFTS = [{ f: 30 }, { f: 40 }, { f: 50 }, { f: 60 }, { box: 1 }, { f: 80 }, { part: 1, f: 100 }];

// invånarnas små uppdrag (tre om dagen, fröet är datumet)
export const QUESTS = [
  { id: 'klockor', n: 3, f: 40, t: ['Ring {0} bells', 'Ring i {0} klockor'] },
  { id: 'klockor2', n: 5, f: 70, t: ['Ring {0} bells', 'Ring i {0} klockor'], key: 'klockor' },
  { id: 'fjadrar', n: 60, f: 40, t: ['Collect {0} feathers', 'Samla {0} fjädrar'] },
  { id: 'fjadrar2', n: 120, f: 70, t: ['Collect {0} feathers', 'Samla {0} fjädrar'], key: 'fjadrar' },
  { id: 'glid', n: 20, f: 50, t: ['Glide for {0} seconds', 'Glid i {0} sekunder'] },
  { id: 'vind', n: 4, f: 40, t: ['Ride {0} updrafts', 'Åk med {0} uppvindar'] },
  { id: 'dagens', n: 1, f: 50, t: ["Climb today's tower", 'Klättra i dagens torn'] },
  { id: 'hojd', n: 300, f: 60, t: ["Reach {0} m in today's tower", 'Nå {0} m i dagens torn'] },
  // 1.1
  { id: 'glid2', n: 40, f: 80, t: ['Glide for {0} seconds', 'Glid i {0} sekunder'], key: 'glid' },
  { id: 'vind2', n: 8, f: 70, t: ['Ride {0} updrafts', 'Åk med {0} uppvindar'], key: 'vind' },
  { id: 'hojd2', n: 500, f: 90, t: ["Reach {0} m in today's tower", 'Nå {0} m i dagens torn'], key: 'hojd' },
];

// 1.1: prestationerna (samma id i Game Center: kb_<id>). p = poäng i Game Center
export const ACH = [
  { id: 'forsta', p: 10, icon: 'bell', name: ['First bell', 'Första klockan'], how: ['Ring your first bell.', 'Ring i din första klocka.'] },
  { id: 'v10', p: 20, icon: 'tower', name: ['Ivy Halls awake', 'Murgrönssalarna vaknar'], how: ['Wake floor 10.', 'Väck våning 10.'] },
  { id: 'v20', p: 30, icon: 'tower', name: ['Cloud Garden awake', 'Molnträdgården vaknar'], how: ['Wake floor 20.', 'Väck våning 20.'] },
  { id: 'v30', p: 40, icon: 'tower', name: ['Clockwork awake', 'Urverket vaknar'], how: ['Wake floor 30.', 'Väck våning 30.'] },
  { id: 'v40', p: 60, icon: 'tower', name: ['Storm Roof awake', 'Stormtaket vaknar'], how: ['Wake floor 40.', 'Väck våning 40.'] },
  { id: 'v50', p: 100, icon: 'lantern', name: ['Top of the tower', 'Tornets topp'], how: ['Wake all of the Lantern Loft (floor 50).', 'Väck hela Lyktloftet (våning 50).'] },
  { id: 'lyktor', p: 80, icon: 'lantern', name: ['Lantern collector', 'Lyktsamlaren'], how: ['Find all ten lanterns.', 'Hitta alla tio lyktor.'] },
  { id: 'glid300', p: 30, icon: 'kite', name: ['Sky dancer', 'Himlens dansare'], how: ['Glide for 5 minutes in total.', 'Glid i sammanlagt 5 minuter.'] },
  { id: 'svit7', p: 40, icon: 'streak', name: ['A week of bells', 'En vecka med klockor'], how: ['Keep a 7-day streak.', 'Håll sviten i 7 dagar.'] },
  { id: 'dagens3', p: 50, icon: 'daily', name: ['Three stars', 'Tre stjärnor'], how: ["Get three stars in today's tower.", 'Få tre stjärnor i dagens torn.'] },
  { id: 'drake', p: 30, icon: 'atelier', name: ['Master kite maker', 'Mästerlig drakbyggare'], how: ['Fill one kite part in the workshop.', 'Fyll en drakdel i ateljén.'] },
];
// topplistorna i Game Center
export const BOARDS = { vaningar: 'kb_vaningar', dagens: 'kb_dagens' };

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Windy', 'Brave', 'Lucky', 'Swift', 'Sunny', 'Brassy', 'Tiny', 'Misty', 'Merry', 'Quiet', 'Bouncy', 'Cozy', 'Jolly', 'Wise', 'Breezy', 'Mossy'];
export const NICK_B = ['Wren', 'Kite', 'Bell', 'Feather', 'Gust', 'Ringer', 'Climber', 'Owl', 'Mouse', 'Cog', 'Cloud', 'Sparrow', 'Ribbon', 'Tower', 'Lantern', 'Swallow'];

// «Fler spel från 8bitcat» (ikonerna i img/more/<id>.jpg). Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
