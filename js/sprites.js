// Kitebell Towers handpixlade grafik i Drömgården-stilen (D:\GamesProjects\grafikstilar\dromgarden\README.md).
// Varje sprite = palett + ramar av teckenrader ('.' = genomskinligt). 'k' är konturen: gfx.js färgar den med
// sel-out (grannfärgen × 0,42 mot #2a1c1e) och lägger ljus kant uppe till vänster och skuggkant nere till höger.
// Drakens färger byts vid ritning: X = duken, O = lappen (se gfx.js spr(..., { swap })).
const C = {
  k: '#2a1c1e', w: '#fff8ec', n: '#fff4dc', N: '#e0c890',
  y: '#f6d050', Y: '#d8a030', u: '#fff0a0', z: '#a87020',
  o: '#e8b878', d: '#c98e52', D: '#a46a3a', e: '#7c4a2a', E: '#56321e',
  r: '#e8604c', R: '#c23e3a', q: '#ff9a84',
  b: '#3e2a26', B: '#6a5048', s: '#8cb0c0', S: '#6a8ea4', a: '#d8d0c0', A: '#b0a898',
  g: '#86c04a', G: '#4c8a36', l: '#a8d65a', M: '#386c2e', f: '#e8f0b0',
  j: '#6cc4e4', J: '#3d6cb8', p: '#f4c098', P: '#d8986e', h: '#96643c',
  c: '#a874d0', v: '#7a4ca8', V: '#52307c', t: '#c8a062', T: '#a07c48', x: '#f2dca0', m: '#8c2636',
  i: '#f0e4cc', X: '#e8604c', O: '#fff4dc',
};
const P = (extra = {}) => ({ ...C, ...extra });

// Wren (14×17, tittar åt höger, fötterna på nedersta raden): stort huvud med flygarmössa och glasögon i pannan,
// två ögon med vit glimt, rosa kinder, röd tunika med gräddvit lapp, blå byxor och bruna kängor.
const WREN_HEAD = ['....kkkkkk....', '...kyyyyyyk...', '..kuyyyyyyyk..', '..kuyyyyyyYk..', '.hkkjjkkjjkk..', 'hhhhppppppphk.', '.khpwbppwbpk..', '.khpbbppbbpk..', '..kqppppppqk..', '...kPppppPk...'];
const WREN_BODY = ['...kkrrrrkk...', '..krrrnnrrrk..', '.kprrrnnrrrpk.', '..kkRrrrrRkk..', '...kJJkkJJk...'];
const WREN_UP = (mouth) => ['....kkkkkk....', 'kk.kyyyyyyk.kk', 'kpkuyyyyyyykpk', 'kpkuyyyyyyYkpk', 'krkkjjkkjjkkrk', 'krhhppppppphrk', 'krhpwbppwbphrk', 'krhpbbppbbphrk', mouth ? 'krkqppRRppqkrk' : 'krkqppppppqkrk', 'krrkPppppPkrrk', '.kkkkrrrrkkkk.', '..krrrnnrrrk..', '..krrrnnrrrk..', '..kkRrrrrRkk..'];
const wrenRun1 = [...WREN_HEAD, ...WREN_BODY, '..kEEk..kEEk..', '..kkkk..kkkk..'];
const wrenRun2 = [...WREN_HEAD, ...WREN_BODY, '....kEEkEEk...', '....kkkkkkk...'];

export const SPR = {
  // ---------- Wren: spring 1, spring 2, hopp, glid (händerna i drakens linor), faller (upp och ned), jublar ----------
  wren: {
    p: P(),
    f: [
      wrenRun1,
      wrenRun2,
      [...WREN_UP(false), '...kJJJJJJk...', '...kEEkkEEk...', '...kkk..kkk...'],
      [...WREN_UP(false), '...kJJkkJJk...', '...kEEk.kEEk..', '...kkkk.kkkk..'],
      wrenRun1.slice().reverse(),
      [...WREN_UP(true), '...kJJkkJJk...', '..kEEk..kEEk..', '..kkkk..kkkk..'],
    ],
  },
  // draken öppen (13×13), duken X och lappen O byts efter utseende
  kite: { p: P(), f: [['......k......', '.....kXk.....', '....kXXXk....', '...kXXXOOk...', '..kXXXXOOOk..', '.kXXXXXkOOOk.', 'kkkkkkkkkkkkk', '.kOOOXXkXXXk.', '..kOOXXkXXk..', '...kOXXkXk...', '....kXXkk....', '.....kkk.....', '......k......']] },
  // draken hopvikt på ryggen (7×9)
  kitepack: { p: P(), f: [['...k...', '..kXk..', '.kXOXk.', 'kXXOOXk', 'kkkkkkk', '.kXOXk.', '..kXk..', '...k...', '...k...']] },
  // kråka med liten hjälm (12×10), vingarna upp och ned. Tittar åt höger.
  crow: {
    p: P(),
    f: [
      ['..kk....kk..', '.kbbk..kbbk.', '.kbBbkkbBbk.', '..kbkaakbk..', '...kaAAak...', '..kbbbbbbkk.', '.kbbbbbwbbyk', '..kbbbbbbkk.', '...kbbbbk...', '....k..k....'],
      ['............', '............', '....kkkk....', '...kaAAak...', '..kbaaaabkk.', '.kbbbbbwbbyk', 'kbBbbbbbbkk.', 'kbbk.kbBk...', '.kk...kk....', '....k..k....'],
    ],
  },
  // fjädern (7×9): vanlig och glänsande
  feather: {
    p: P(),
    f: [
      ['....kk.', '...kwnk', '..kwnk.', '.kwnNk.', '.knNk..', 'kwnk...', 'knk....', 'kk.....', 'k......'],
      ['....kk.', '...kuyk', '..kuyk.', '.kuyYk.', '.kyYk..', 'kuyk...', 'kyk....', 'kk.....', 'k......'],
    ],
  },
  // klockan (14×13): Y = metallen (mässing när den är vaken, grå när den sover)
  bell: {
    p: P(),
    f: [
      ['......kk......', '.....kYYk.....', '....kkkkkk....', '....kYYYYk....', '...kYuYYYYk...', '...kYuYYYYk...', '...kYuYYYYk...', '..kYYuYYYYYk..', '..kYYYYYYYYk..', '.kYYYYYYYYYYk.', 'kkkkkkkkkkkkkk', '......kzk.....', '.......k......'],
      ['.......kk.....', '......kYYk....', '.....kkkkkk...', '....kYYYYk....', '...kYuYYYYk...', '...kYuYYYYk...', '..kYuYYYYk....', '..kYuYYYYYk...', '.kYYYYYYYYk...', '.kYYYYYYYYYk..', 'kkkkkkkkkkkkk.', '.....kzk......', '......k.......'],
      ['.....kk.......', '....kYYk......', '...kkkkkk.....', '....kYYYYk....', '...kYuYYYYk...', '...kYuYYYYk...', '....kYuYYYYk..', '...kYuYYYYYk..', '...kYYYYYYYYk.', '..kYYYYYYYYYk.', '.kkkkkkkkkkkkk', '......kzk.....', '.......k......'],
    ],
  },
  // invånarna (12×12): klockmusen Pim, molnfåret Nimbus, urverksbaggen Kuggis, stormugglan Tova
  pim: { p: P(), f: [
    ['.kk.....kk..', 'kqqk...kqqk.', 'kqkkkkkkqk..', '.kkrrrrkk...', '.kaaaaaak...', 'kaabaabaak..', 'kaaaqqaaak..', '.kaaaaaak...', '..kyyyyk....', '.kaaaaaak..k', '.kaaaaaakkak', '..kk..kk.kk.'],
    ['.kk.....kk..', 'kqqk...kqqk.', 'kqkkkkkkqk..', '.kkrrrrkk...', '.kaaaaaak...', 'kaakaakaak..', 'kaaaqqaaak..', '.kaaaaaak...', '..kyyyyk....', '.kaaaaaak.k.', '.kaaaaaakak.', '..kk..kk.k..'],
  ] },
  nimbus: { p: P(), f: [
    ['..kk.kk.kk..', '.kwwkwwkwwk.', 'kwwwwwwwwwwk', 'kwwkbbbbkwwk', 'kwwkbwbwkwwk', 'kwwkbbbbkwwk', 'kwwwkbbkwwwk', '.kwwwwwwwwk.', '..kkwwwwkk..', '...kbk.kbk..', '...kbk.kbk..', '...kk...kk..'],
    ['..kk.kk.kk..', '.kwwkwwkwwk.', 'kwwwwwwwwwwk', 'kwwkbbbbkwwk', 'kwwkbbbbkwwk', 'kwwkbbbbkwwk', 'kwwwkbbkwwwk', '.kwwwwwwwwk.', '..kkwwwwkk..', '...kbk.kbk..', '...kbk.kbk..', '...kk...kk..'],
  ] },
  kuggis: { p: P(), f: [
    ['....k..k....', '.....kk.....', '...kkyykk...', '..kyuyyYyk..', '.kywykywyYk.', '.kyyyyyyyYk.', 'kkYkYYYYkYkk', 'k.kyyzzyyk.k', '..kYyzzyYk..', '..kYYYYYYk..', '.k.kkkkkk.k.', 'k..k....k..k'],
    ['...k....k...', '.....kk.....', '...kkyykk...', '..kyuyyYyk..', '.kykykykyYk.', '.kyyyyyyyYk.', 'kkYkYYYYkYkk', 'k.kyyzzyyk.k', '..kYyzzyYk..', '..kYYYYYYk..', '.k.kkkkkk.k.', '.k.k....k.k.'],
  ] },
  tova: { p: P(), f: [
    ['.k........k.', '.kk......kk.', '.kSkkkkkkSk.', 'kSSSSSSSSSSk', 'kSkkkSSkkkSk', 'kSkwbkkwbkSk', 'kSkkkyykkkSk', 'kSSSSyySSSSk', 'kSaaSSSSaaSk', '.kSaaaaaaSk.', '..kkyykyykk.', '....k..k....'],
    ['.k........k.', '.kk......kk.', '.kSkkkkkkSk.', 'kSSSSSSSSSSk', 'kSkkkSSkkkSk', 'kSkkkkkkkkSk', 'kSkkkyykkkSk', 'kSSSSyySSSSk', 'kSaaSSSSaaSk', '.kSaaaaaaSk.', '..kkyykyykk.', '....k..k....'],
  ] },
  // murgrönsblad (5×4) och blomkruka (8×8) som dekor
  ivy: { p: P(), f: [['.kk..', 'kglk.', 'kggk.', '.kk..']] },
  pot: { p: P(), f: [['..kk.kk.', '.kcck..k', '.kcpckgk', '..kkgk..', '.kkkkkkk', '.krrrrrk', '..krRrk.', '..kkkkk.']] },
  // ---------- 1.1: Lyktloftet ----------
  // fladdermusen (12×8), lyktan att samla (9×12), lyktmalen Lumi (12×12) och följeslagarna sparven, lilla malen och ugglungen
  bat: { p: P(), f: [['k..........k', 'kk........kk', 'kvk.k..k.kvk', 'kvvkVkkVkvvk', 'kvvvVVVVvvvk', '.kvvVyVyVvk.', '..kkVVVVkk..', '....kwwk....'], ['............', '....k..k....', '...kVkkVk...', '..kvVVVVvk..', '.kvvVyVyVvvk', 'kvvkVVVVkvvk', 'kvk.kwwk.kvk', 'kk...kk...kk']] },
  lykta: { p: P(), f: [['....k....', '...kzk...', '..kkkkk..', '.krrrrrk.', 'krruuurrk', 'kryuuuyrk', 'kryuuuyrk', 'krruuurrk', '.krrrrrk.', '..kkkkk..', '...kyk...', '....k....']] },
  lumi: { p: P(), f: [['..k......k..', '...k....k...', '.kk.kkkk.kk.', 'knnkhhhhknnk', 'knqkhbhbknqk', 'knnkhhhhknnk', 'knnnkhhknnnk', '.knqkhhkqnk.', '..kkkhhkkk..', '....khhk.kyk', '.....kk..kyk', '.........kk.'], ['..k......k..', '..k......k..', 'kkk.kkkk.kkk', 'knnkhhhhknnk', 'knqkhbhbknqk', 'knnkhhhhknnk', '.knnkhhknnk.', '..kqkhhkqk..', '...kkhhkk...', '....khhk.kyk', '.....kk..kyk', '.........kk.']] },
  sparv: { p: P(), f: [['....kkk..', '..kkhhhk.', '.kTThhbhk', 'kTTThhhhy', '.knnnhhk.', '..kknnk..', '....kk...'], ['.kk.kkk..', 'kTTkhhhk.', '.kTThhbhk', '..kThhhhy', '.knnnhhk.', '..kknnk..', '....kk...']] },
  mal: { p: P(), f: [['.k.....k.', '..k...k..', 'kk.khk.kk', 'knkhhhknk', 'kqnkhknqk', '.kk.k.kk.', '.........'], ['..k...k..', '..k...k..', '.kkkhkkk.', 'knnhhhnnk', '.kqkhkqk.', '..k.k.k..', '.........']] },
  uggla: { p: P(), f: [['.k.....k.', '.kSkkkSk.', 'kSSSSSSSk', 'kSwbSwbSk', 'kSSSySSSk', 'kSaaSaaSk', '.kSaaaSk.', '..kykyk..', '.........'], ['.k.....k.', '.kSkkkSk.', 'kSSSSSSSk', 'kSkkSkkSk', 'kSSSySSSk', 'kSaaSaaSk', '.kSaaaSk.', '..kykyk..', '.........']] },
  // ---------- ikoner 16×16 ----------
  i_play: { p: P(), f: [['................', '....kk..........', '....kgkk........', '....kgggkk......', '....kgggggkk....', '....kglggggkk...', '....kgggggggkk..', '....kglgggggggk.', '....kglgggggggk.', '....kgggggggkk..', '....kgggggGkk...', '....kgggGkk.....', '....kgGkk.......', '....kkk.........', '................', '................']] },
  i_gift: { p: P(), f: [['................', '....kk...kk.....', '...krrk.krrk....', '...kkrrkrrkk....', '.kkkkkkkkkkkkk..', '.kccccrrccccck..', '.kccccrrccccck..', '.kkkkkkkkkkkkk..', '..kccccrrcccck..', '..kcpccrrcccck..', '..kccccrrcccck..', '..kccccrrcccck..', '..kccccrrcccck..', '..kkkkkkkkkkkk..', '................', '................']] },
  i_shop: { p: P(), f: [['................', '..kkkkkkkkkkkk..', '.knrnrnrnrnrnrk.', 'krrnnrrnnrrnnrrk', 'kkkkkkkkkkkkkkkk', '.kddddddddddddk.', '.kdkkkkdddkkkdk.', '.kdkjjkdddkjkdk.', '.kdkjjkdddkkkdk.', '.kdkkkkdddddddk.', '.kddddkkkkddddk.', '.kddddkyykddddk.', '.kddddkyykddddk.', '.kkkkkkkkkkkkkk.', '................', '................']] },
  i_stone: { p: P(), f: [['................', '......kkkk......', '.....krrrrk.....', '.....kkkrrk.....', '...kkkkkkkkkk...', '..kaaaaaaaaaak..', '.kaannaaaaaaaak.', '.kanaaaaaaaaaAk.', '.kaaaaaaaaaaaAk.', '.kkkkkkkkkkkkkk.', '.kAaaaaaaaaaaAk.', '..kAAaaaaaaAAk..', '...kkkkkkkkkk...', '................', '................', '................']] },
  i_friends: { p: P(), f: [['................', '..kkkk....kkkk..', '.kyyyyk..kddddk.', '.kyppyk..kdppdk.', '.kpkpkk..kpkpkk.', '.kppppk..kppppk.', '..kppk....kppk..', '.krrrrk..kjjjjk.', 'krrrrrrkkjjjjjjk', 'krrrrrrkkjjjjjjk', 'kpkrrkpkkpkjjkpk', '.kkrrkk..kkjjkk.', '..kbbk....kbbk..', '..kbkbk..kbkbk..', '..kk.kk..kk.kk..', '................']] },
  i_settings: { p: P(), f: [['................', '.......kk.......', '...kk.kook.kk...', '...kokkookkok...', '....kooooook....', '..kkoookkoookk..', '.kooook..kooook.', '.kooook..kooook.', '..kkoookkoookk..', '....kooooook....', '...kokkookkok...', '...kk.kook.kk...', '.......kk.......', '................', '................', '................']] },
  i_more: { p: P(), f: [['................', '................', '.kkkkkk..kkkkkk.', '.krrrrk..kggggk.', '.krrrrk..kggggk.', '.krrrrk..kggggk.', '.kkkkkk..kkkkkk.', '................', '.kkkkkk..kkkkkk.', '.kjjjjk..kyyyyk.', '.kjjjjk..kyyyyk.', '.kjjjjk..kyyyyk.', '.kkkkkk..kkkkkk.', '................', '................', '................']] },
  i_lock: { p: P(), f: [['................', '......kkkk......', '.....kaaaak.....', '....kak..kak....', '....kak..kak....', '....kak..kak....', '...kkkkkkkkkk...', '...kyyyyyyyyk...', '...kyyykkyyyk...', '...kyyykkyyyk...', '...kyyyykyyyk...', '...kzzzzzzzzk...', '...kkkkkkkkkk...', '................', '................', '................']] },
  i_trophy: { p: P(), f: [['................', '..kkkkkkkkkkkk..', 'kkkuyyyyyyyyYkkk', 'kyk kuyyyyyyYkyk', 'kykkuyyyyyyyYkyk', '.kykuyyyyyyyYky.', '..kkuyyyyyyyYk..', '....kuyyyyyYk...', '.....kkyyYkk....', '.......kYk......', '......kyYzk.....', '.....kkkkkkk....', '.....kdoooek....', '.....kkkkkkk....', '................', '................']] },
  i_chest: { p: P(), f: [['................', '................', '..kkkkkkkkkkkk..', '.kdoooooooooodk.', '.kdDDDyyyDDDDdk.', 'kkkkkkkyykkkkkkk', 'kddddddkkddddddk', 'kdooooooooooodk.', 'kdooooooooooodk.', 'kdDDDDDDDDDDDdk.', 'kddddddddddddddk', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................']] },
  i_ticket: { p: P(), f: [['................', '................', '................', '.kkkkkkkkkkkkkk.', '.kqqqqqkqqqqqqk.', 'kqqrrqqkqqqqqqqk', '.kqrrrqqqqrqqqk.', '.kqqrqqkqqrrqqk.', 'kqqqqqqkqqqrqqqk', '.kqqqqqkqqqqqqk.', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................', '................']] },
  i_flame: { p: P(), f: [['................', '......kkkk......', '.....kBBBBk.....', '....kBBBBBBk....', '...kkkkkkkkkk...', '...kuyyyyyyuk...', '...kyyuyyuyyk...', '...kyyyuuyyyk...', '...kyuyyyyuyk...', '...kuyyyyyyuk...', '...kkkkkkkkkk...', '.....kkeekk.....', '......keek......', '......keek......', '....kkkkkkkk....', '................']] },
  i_check: { p: P(), f: [['................', '................', '...........kk...', '..........kgk...', '.........kggk...', '.kk.....kggk....', '.kgk...kggk.....', '.kggk.kggk......', '..kggkggk.......', '...kgggk........', '....kgk.........', '.....k..........', '................', '................', '................', '................']] },
  i_close: { p: P(), f: [['................', '................', '...kk......kk...', '..knnk....knnk..', '...knnk..knnk...', '....knnkknnk....', '.....knnnnk.....', '......knnk......', '.....knnnnk.....', '....knnkknnk....', '...knnk..knnk...', '..knnk....knnk..', '...kk......kk...', '................', '................', '................']] },
  i_pause: { p: P(), f: [['................', '................', '................', '....kkk..kkk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....knk..knk....', '....kkk..kkk....', '................', '................', '................', '................']] },
  i_music: { p: P(), f: [['................', '......kkkkkkk...', '......kyyyyyk...', '......kykkkyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '......kyk.kyk...', '...kkkkyk.kyk...', '..kyyyyyk.kyk...', '..kyyyyykkkyk...', '...kkkkkyyyyk...', '.......kyyyyk...', '........kkkk....', '................', '................']] },
  i_music_off: { p: P(), f: [['................', '.kk...kkkkkkk...', '.krk..kaaaaak...', '..krk.kakkkak...', '...krkkak.kak...', '......kak.kak...', '......krk.kak...', '.......krkkak...', '...kkkkakrkak...', '..kaaaaak.krk...', '..kaaaaakkkkrk..', '...kkkkkaaaakrk.', '.......kaaaak.kk', '........kkkk....', '................', '................']] },
  i_sound: { p: P(), f: [['................', '................', '.......kk.......', '......kyk...k...', '.....kyyk..kyk..', '.kkkkyyyk...kyk.', '.kyyyyyyk.k..ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.ky.ky.', '.kyyyyyyk.k..ky.', '.kkkkyyyk...kyk.', '.....kyyk..kyk..', '......kyk...k...', '.......kk.......', '................', '................']] },
  i_sound_off: { p: P(), f: [['................', '................', '.......kk.......', '......kak.......', '.....kaak.......', '.kkkkaaak.k...k.', '.kaaaaaak.kr.rk.', '.kaaaaaak..krk..', '.kaaaaaak..krk..', '.kaaaaaak.kr.rk.', '.kkkkaaak.k...k.', '.....kaak.......', '......kak.......', '.......kk.......', '................', '................']] },
  i_bell: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '.....kyyyyk.....', '....kyuyyyyk....', '....kyuyyyyk....', '....kyyyyyyk....', '...kyyuyyyyyk...', '...kyyyyyyyyk...', '..kyyyyyyyyyyk..', '..kkkkkkkkkkkk..', '.......kk.......', '......kzzk......', '.......kk.......', '................', '................']] },
  i_bell_off: { p: P(), f: [['................', '.kk....kk.......', '.krk..kaak......', '..krkkaaaak.....', '...krkaaaaak....', '....krkaaaak....', '....kakrkaak....', '...kaaaakrkak...', '...kaaaaakrkk...', '..kaaaaaaakrkk..', '..kkkkkkkkkkrk..', '.......kk...kk..', '......kAAk......', '.......kk.......', '................', '................']] },
  i_language: { p: P(), f: [['................', '.....kkkkkk.....', '...kkjjgggjkk...', '..kjjjjgggjjjk..', '.kjggjjjgjjjjjk.', '.kjgggjjjjjggjk.', 'kjjgggggjjggggjk', 'kjjjgggjjjjgggjk', 'kjjjjggjjjjjgjjk', 'kjjjjjgjjjjjjjjk', '.kjjjjggjjjjjjk.', '.kjjjjgjjjggjjk.', '..kjjjjjjjgjjk..', '...kkjjjjjjkk...', '.....kkkkkk.....', '................']] },
  i_info: { p: P(), f: [['................', '.....kkkkkk.....', '...kkjjjjjjkk...', '..kjjjjnnjjjjk..', '.kjjjjjnnjjjjjk.', '.kjjjjjjjjjjjjk.', 'kjjjjjnnnjjjjjjk', 'kjjjjjjnnjjjjjjk', 'kjjjjjjnnjjjjjjk', 'kjjjjjjnnjjjjjjk', '.kjjjjjnnjjjjjk.', '.kjjjjnnnnjjjjk.', '..kjjjjjjjjjjk..', '...kkjjjjjjkk...', '.....kkkkkk.....', '................']] },
  i_rate: { p: P(), f: [['................', '.......kk.......', '......kyyk......', '......kyyk......', '.....kyyyyk.....', 'kkkkkkyyyyykkkkk', 'kuyyyyyyyyyyyyyk', '.kyyyyyyyyyyyYk.', '..kyyyyyyyyyYk..', '...kyyyyyyyYk...', '...kyyyykyyYk...', '..kyyykk.kkyYk..', '..kyykk...kkYk..', '..kkk.......kk..', '................', '................']] },
  i_restore: { p: P(), f: [['................', '......kkkk......', '....kkjjjjkk....', '...kjjkkkkjjk...', '..kjjk....kjjk..', '..kjk......kk...', '.kjjk...........', '.kjk.....kkkkkk.', '.kjk......kjjjk.', '.kjjk.....kjjk..', '..kjk....kjjjk..', '..kjjk..kjjkjk..', '...kjjkkjjk.kk..', '....kkjjjkk.....', '......kkk.......', '................']] },
  i_share: { p: P(), f: [['................', '.......kk.......', '......kggk......', '.....kggggk.....', '....kkkggkkk....', '......kggk......', '......kggk......', '..kkkkkggkkkkk..', '..kik.kggk.kik..', '..kik.kkkk.kik..', '..kik......kik..', '..kik......kik..', '..kiiiiiiiiiik..', '..kkkkkkkkkkkk..', '................', '................']] },
  i_daily: { p: P(), f: [['.......kk.......', '.......ky.......', '..kk...ky...kk..', '..kyk..kk..kyk..', '...kk.kkkk.kk...', '.....kyyyyk.....', '....kyyuuyyk....', 'kkk.kyuuuyyk.kkk', 'kyykkyuuyyykkyyk', '....kyyyyyyk....', '.....kyyyyk.....', '...kk.kkkk.kk...', '..kyk..kk..kyk..', '..kk...ky...kk..', '.......ky.......', '.......kk.......']] },
  i_league: { p: P(), f: [['................', '..kk............', '..kdkkkkkkkk....', '..kdkrrrrrrrk...', '..kdkrrrrnnrrk..', '..kdkrrrnnnnrk..', '..kdkrrrrnnrrk..', '..kdkrrrrrrrk...', '..kdkkkkkkkk....', '..kdk...........', '..kdk...........', '..kdk...........', '..kdk...........', '.kkkkk..........', 'knnnnnk.........', '................']] },
  i_back: { p: P(), f: [['................', '................', '......kk........', '.....kgk........', '....kggkkkkkkk..', '...kgggggggggk..', '..kgglggggggGk..', '...kgggggggGGk..', '....kggkkkkkkk..', '.....kgk........', '......kk........', '................', '................', '................', '................', '................']] },
  i_broom: { p: P(), f: [['................', '.............kk.', '............kek.', '...........kek..', '..........kek...', '.........kek....', '....kkkkkek.....', '...kTTTTTkk.....', '..kTTxTTTTk.....', '.kTTTTTxTk......', 'kTxTTTTTk.......', 'kTTTTxTk........', '.kkTTTk.........', '...kkk..........', '................', '................']] },
  i_coin: { p: P(), f: [['................', '................', '.....kkkkkk.....', '...kkyyyyyykk...', '..kyyuuuuyyyyk..', '..kyuyyyyyyyzk..', '.kyuyyyzzyyyyzk.', '.kyuyyzyyzyyyzk.', '.kyuyyzyyzyyyzk.', '.kyyyyyzzyyyyzk.', '..kyyyyyyyyyzk..', '..kzyyyyyyyzzk..', '...kkzzzzzzkk...', '.....kkkkkk.....', '................', '................']] },
  // ---------- Kitebells egna ikoner 16×16 ----------
  i_feather: { p: P(), f: [['................', '...........kk...', '..........kwnk..', '.........kwnnk..', '........kwnnk...', '.......kwnNnk...', '......kwnNnk....', '.....kwnNnk.....', '....kwnNnk......', '....knNnk.......', '...kwnnk........', '...knk..........', '..kk............', '..k.............', '.k..............', '................']] },
  i_kite: { p: P(), f: [['.......k........', '......krk.......', '.....krrrk......', '....krrrnnk.....', '...krrrrnnnk....', '..kkkkkkkkkkk...', '...knnnrkrrk....', '....knnrkrk.....', '.....knrkk......', '......kkk.......', '.......k........', '........k.......', '.......krk......', '........k.......', '.........kyk....', '..........k.....']] },
  i_map: { p: P(), f: [['......kk........', '.....kyyk.......', '....kkkkkk......', '....ksssskk.....', '....ksjjsk......', '....kssssk......', '....kkkkkk......', '....ksjjsk......', '....ksssskk.....', '....kssssk......', '...kkkkkkkk.....', '...ksjjsssk.....', '...kssssssk.....', '..kkkkkkkkkk....', '..kSSSSSSSSk....', '..kkkkkkkkkk....']] },
  i_key: { p: P(), f: [['................', '................', '....kkkk........', '...kyyyyk.......', '..kyykkyyk......', '..kyk..kyk......', '..kyykkyyk......', '...kyyyyykkkkk..', '....kkkkyyyyyyk.', '........kkkyykk.', '..........kyk.k.', '..........kk....', '................', '................', '................', '................']] },
  i_basket: { p: P(), f: [['................', '......kk.kk.....', '.....kwnkwnk....', '....kwnkwnk.....', '...kkkkkkkkkk...', '..kdddddddddddk.', '..kdkdkdkdkdkdk.', '..kddddddddddk..', '...kdkdkdkdkdk..', '...kddddddddk...', '....kkkkkkkk....', '................', '................', '................', '................', '................']] },
  i_wind: { p: P(), f: [['................', '................', '.......kkkk.....', '......kjjjjk....', '...........jk...', '.kkkkkkkkkkjk...', '.kjjjjjjjjjk....', '................', '.kkkkkkkkkkk....', '.kjjjjjjjjjjk...', '...........kjk..', '......kjjjjjk...', '.......kkkk.....', '................', '................', '................']] },
  i_quest: { p: P(), f: [['................', '..kkkkkkkkkk....', '.knnnnnnnnnnk...', '.kNknnnnnnnnk...', '..knkkkkkknnk...', '..knnnnnnnnnk...', '..knkkkkknnnk...', '..knnnnnnnnnk...', '..knkkkkkkknk...', '..knnnnnnnnnk...', '..knkkkknnnnk...', '..knnnnnnnnnNk..', '...kkkkkkkkkkNk.', '...........kkk..', '................', '................']] },
  i_atelier: { p: P(), f: [['................', '...........kk...', '..........kaak..', '.........kaak...', '........kaak....', '.......kaak.....', '......kaak......', '.....kaak.......', '....kkak........', '...krkk.........', '..krrrk.........', '.krnrrk.........', '.krrrk..........', '..kkk...........', '................', '................']] },
  i_streak: { p: P(), f: [['................', '.......kk.......', '......krk.......', '.....krrk.......', '....krrqrk......', '....krqqrk..k...', '...krqyyqrkkrk..', '...krqyuyqrrrk..', '..krqyuuyqqrk...', '..krqyuuuyqrk...', '..krqyyuyyqrk...', '...krqyyyqrk....', '....krrqqrk.....', '.....kkkkk......', '................', '................']] },
  i_tower: { p: P(), f: [['.......kk.......', '......krrk......', '.....krrrrk.....', '....kkkkkkkk....', '....kssssssk....', '....kskkkssk....', '....kskyksSk....', '....ksssssSk....', '....kssssssk....', '....kssskssk....', '....kssskssk....', '...kkkkkkkkkk...', '...ksssssssSk...', '...ksskkkssSk...', '...ksskykssSk...', '...kkkkkkkkkk...']] },
  i_lantern: { p: P(), f: [['.......kk.......', '......kzzk......', '.....kkkkkk.....', '....krrrrrrk....', '...krruuuurrk...', '...kruuyyuurk...', '...kruyyyyurk...', '...kruyyyyurk...', '...kruuyyuurk...', '...krruuuurrk...', '....krrrrrrk....', '.....kkkkkk.....', '......kyyk......', '.......kk.......', '................', '................']] },
};
