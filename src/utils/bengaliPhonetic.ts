/**
 * Client-side Avro-style English-to-Bengali phonetic transliteration engine
 * and smart English/Bengali word suggestion provider.
 */

const BENGALI_WORD_DICT: Record<string, string[]> = {
  a: ['আ', 'এ', 'অ'],
  ami: ['আমি', 'আমী'],
  amra: ['আমরা'],
  amar: ['আমার'],
  amake: ['আমাকে'],
  amader: ['আমাদের'],
  apni: ['আপনি'],
  apnar: ['আপনার'],
  apnake: ['আপনাকে'],
  apnara: ['আপনারা'],
  acho: ['আছো', 'আছ'],
  achho: ['আছো'],
  achen: ['আছেন'],
  ache: ['আছে'],
  achhi: ['আছি'],
  achi: ['আছি'],
  aj: ['আজ'],
  ajke: ['আজকে'],
  abar: ['আবার'],
  age: ['আগে'],
  ager: ['আগের'],
  alhamdulillah: ['আলহামদুলিল্লাহ'],
  allahu: ['আল্লাহ'],
  allah: ['আল্লাহ'],
  assalamualaikum: ['আসসালামু আলাইকুম'],
  ashbo: ['আসবো', 'আসব'],
  asche: ['আসছে'],
  asho: ['আসো'],
  ashte: ['আসতে'],
  aro: ['আরো', 'আরও'],
  ar: ['আর'],
  arekta: ['আরেকটা'],
  asole: ['আসলে'],
  anek: ['অনেক'],
  onek: ['অনেক'],
  b: ['ব'],
  baba: ['বাবা'],
  bari: ['বাড়ি'],
  barite: ['বাড়িতে'],
  bhalo: ['ভালো', 'ভাল'],
  valo: ['ভালো', 'ভাল'],
  bhalobashi: ['ভালোবাসি'],
  valobashi: ['ভালোবাসি'],
  bhalobasha: ['ভালোবাসা'],
  valobasha: ['ভালোবাসা'],
  bhai: ['ভাই'],
  bhaiya: ['ভাইয়া'],
  bon: ['বোন'],
  bondhu: ['বন্ধু'],
  bondhura: ['বন্ধুরা'],
  bangla: ['বাংলা'],
  bengali: ['বাংলা', 'বেঙ্গলি'],
  bangladesh: ['বাংলাদেশ'],
  bhat: ['ভাত'],
  bikal: ['বিকাল', 'বিকেল'],
  bikele: ['বিকেলে'],
  boro: ['বড়'],
  boi: ['বই'],
  bolo: ['বলো', 'বল'],
  bolchi: ['বলছি'],
  bolcho: ['বলছো'],
  bolbo: ['বলবো', 'বলব'],
  bolen: ['বলেন'],
  bujhlam: ['বুঝলাম'],
  bujhte: ['বুঝতে'],
  bujhi: ['বুঝি'],
  bujho: ['বুঝো'],
  beshi: ['বেশি'],
  bisti: ['বৃষ্টি'],
  brishti: ['বৃষ্টি'],
  bazar: ['বাজার'],
  bata: ['বানা'],
  banate: ['বানাতে'],
  banabo: ['বানাবো'],
  banano: ['বানানো'],
  ch: ['চ'],
  cha: ['চা'],
  chai: ['চাই'],
  chachi: ['চাচ্ছি'],
  charchi: ['চাচ্ছি', 'চার্চি'],
  chobi: ['ছবি'],
  choto: ['ছোট'],
  chole: ['চলে'],
  cholo: ['চলো'],
  cholche: ['চলছে'],
  chilo: ['ছিল'],
  chilam: ['ছিলাম'],
  chile: ['ছিলে'],
  chithi: ['চিঠি'],
  clipboard: ['ক্লিপবোর্ড'],
  copy: ['কপি'],
  custom: ['কাস্টম'],
  d: ['দ', 'ড'],
  dada: ['দাদা'],
  didi: ['দিদি'],
  din: ['দিন'],
  diner: ['দিনের'],
  dite: ['দিতে'],
  dao: ['দাও'],
  den: ['দেন'],
  debo: ['দেবো', 'দেব'],
  dekho: ['দেখো', 'দেখ'],
  dekhi: ['দেখি'],
  dekhe: ['দেখে'],
  dekhte: ['দেখতে'],
  dekhbo: ['দেখবো', 'দেখব'],
  dhaka: ['ঢাকা'],
  dhonnobad: ['ধন্যবাদ'],
  donnobad: ['ধন্যবাদ'],
  dorkar: ['দরকার'],
  dhoroner: ['ধরনের'],
  dupur: ['দুপুর'],
  dupure: ['দুপুরে'],
  duto: ['দুটো', 'দুইটা'],
  duita: ['দুইটা'],
  dui: ['দুই'],
  dokan: ['দোকান'],
  desh: ['দেশ'],
  duniya: ['দুনিয়া'],
  e: ['এ'],
  ek: ['এক'],
  ekta: ['একটা'],
  ekti: ['একটি'],
  ekhon: ['এখন'],
  ekhane: ['এখানে'],
  ekhoni: ['এখনি'],
  ebar: ['এবার'],
  ebong: ['এবং'],
  ei: ['এই'],
  eita: ['এইটা'],
  eta: ['এটা'],
  etai: ['এটাই'],
  er: ['এর'],
  emoji: ['ইমোজি'],
  english: ['ইংরেজি', 'ইংলিশ'],
  esho: ['এসো'],
  esechi: ['এসেছি'],
  eseche: ['এসেছে'],
  g: ['গ'],
  gaan: ['গান'],
  gan: ['গান'],
  gari: ['গাড়ি'],
  gelo: ['গেল', 'গেলো'],
  gechi: ['গেছি'],
  geche: ['গেছে'],
  ghor: ['ঘর'],
  ghore: ['ঘরে'],
  ghum: ['ঘুম'],
  ghumabo: ['ঘুমাবো'],
  ghumachi: ['ঘুমাচ্ছি'],
  golpo: ['গল্প'],
  gorom: ['গরম'],
  google: ['গুগল'],
  gulo: ['গুলো'],
  h: ['হ'],
  ha: ['হ্যাঁ', 'হা'],
  hya: ['হ্যাঁ'],
  hyan: ['হ্যাঁ'],
  haan: ['হ্যাঁ'],
  hat: ['হাত'],
  hasi: ['হাসি'],
  hashi: ['হাসি'],
  hello: ['হ্যালো'],
  hi: ['হাই'],
  history: ['হিস্ট্রি'],
  hobe: ['হবে'],
  hocche: ['হচ্ছে'],
  hoche: ['হচ্ছে'],
  hoy: ['হয়'],
  hoye: ['হয়ে'],
  hoyeche: ['হয়েছে'],
  hoiche: ['হয়েছে', 'হইছে'],
  hoyto: ['হয়তো'],
  holo: ['হলো'],
  i: ['ই', 'ঈ'],
  india: ['ইন্ডিয়া', 'ভারত'],
  j: ['জ', 'য'],
  ja: ['যা'],
  jabo: ['যাবো', 'যাব'],
  jachi: ['যাচ্ছি'],
  jacchi: ['যাচ্ছি'],
  jache: ['যাচ্ছে'],
  jani: ['জানি'],
  jano: ['জানো'],
  jante: ['জানতে'],
  jibon: ['জীবন'],
  jol: ['জল'],
  jonno: ['জন্য'],
  jore: ['জোরে'],
  jodi: ['যদি'],
  jokhon: ['যখন'],
  joto: ['যত'],
  k: ['ক'],
  kaaj: ['কাজ'],
  kaj: ['কাজ'],
  kaje: ['কাজে'],
  kal: ['কাল'],
  kalke: ['কালকে'],
  kanna: ['কান্না'],
  karon: ['কারণ'],
  kache: ['কাছে'],
  ke: ['কে'],
  keu: ['কেউ'],
  kemon: ['কেমন'],
  keno: ['কেন'],
  keyboard: ['কীবোর্ড'],
  keybord: ['কীবোর্ড'],
  khabar: ['খাবার'],
  khabo: ['খাবো', 'খাব'],
  khachi: ['খাচ্ছি'],
  khawa: ['খাওয়া'],
  khelo: ['খেলো'],
  khela: ['খেলা'],
  khub: ['খুব'],
  khushi: ['খুশি'],
  khuji: ['খুঁজি'],
  ki: ['কি', 'কী'],
  kichu: ['কিছু'],
  kintu: ['কিন্তু'],
  kobe: ['কবে'],
  kokhon: ['কখন'],
  kolkata: ['কলকাতা'],
  kom: ['কম'],
  kon: ['কোন'],
  kora: ['করা'],
  korbo: ['করবো', 'করব'],
  korchi: ['করছি'],
  korcho: ['করছো', 'করছ'],
  kore: ['করে'],
  korechi: ['করেছি'],
  korecho: ['করেছো'],
  koreche: ['করেছে'],
  korle: ['করলে'],
  koro: ['করো', 'কর'],
  korte: ['করতে'],
  korun: ['করুন'],
  kosto: ['কষ্ট'],
  kotha: ['কথা'],
  kothay: ['কোথায়'],
  kothai: ['কোথায়'],
  koto: ['কত'],
  l: ['ল'],
  lagbe: ['লাগবে'],
  lagche: ['লাগছে'],
  lage: ['লাগে'],
  laglo: ['লাগলো'],
  language: ['ভাষা', 'ল্যাঙ্গুয়েজ'],
  lekha: ['লেখা'],
  lekhbo: ['লিখবো'],
  likhi: ['লিখি'],
  likhe: ['লিখে'],
  likhle: ['লিখলে'],
  likh: ['লেখা'],
  m: ['ম'],
  ma: ['মা'],
  maa: ['মা'],
  manush: ['মানুষ'],
  mane: ['মানে'],
  matha: ['মাথা'],
  meye: ['মেয়ে'],
  mithya: ['মিথ্যা'],
  mobile: ['মোবাইল'],
  mon: ['মন'],
  mone: ['মনে'],
  moto: ['মতো', 'মত'],
  mukh: ['মুখ'],
  n: ['ন'],
  na: ['না'],
  nah: ['নাহ'],
  nai: ['নাই', 'নেই'],
  nei: ['নেই'],
  nam: ['নাম'],
  naam: ['নাম'],
  natok: ['নাটক'],
  niche: ['নিচে'],
  niye: ['নিয়ে'],
  nibo: ['নিবো', 'নিব'],
  nao: ['নাও'],
  nomoskar: ['নমস্কার'],
  note: ['নোট'],
  notepad: ['নোটপ্যাড'],
  notun: ['নতুন'],
  o: ['ও', 'অ'],
  oi: ['ওই'],
  ok: ['ওকে', 'ঠিক আছে'],
  okay: ['ওকে', 'ঠিক আছে'],
  option: ['অপশন'],
  ore: ['ওরে'],
  ora: ['ওরা'],
  oder: ['ওদের'],
  p: ['প'],
  pa: ['পা'],
  pani: ['পানি'],
  parbo: ['পারবো', 'পারব'],
  parchi: ['পারছি'],
  parcho: ['পারছো'],
  pare: ['পারে'],
  pari: ['পারি'],
  paro: ['পারো'],
  parmanent: ['পার্মানেন্ট'],
  permanent: ['পার্মানেন্ট', 'স্থায়ী'],
  pathao: ['পাঠাও'],
  pathabo: ['পাঠাবো'],
  pawa: ['পাওয়া'],
  pabo: ['পাবো'],
  pay: ['পায়'],
  peyechi: ['পেয়েছি'],
  phone: ['ফোন'],
  pora: ['পড়া'],
  porchi: ['পড়ছি'],
  pore: ['পরে'],
  porikkha: ['পরীক্ষা'],
  proshno: ['প্রশ্ন'],
  purono: ['পুরনো'],
  r: ['র'],
  raag: ['রাগ'],
  rakhte: ['রাখতে'],
  rakte: ['রাখতে'],
  rakho: ['রাখো'],
  rat: ['রাত'],
  rate: ['রাতে'],
  ratri: ['রাত্রি'],
  rokom: ['রকম'],
  rasta: ['রাস্তা'],
  s: ['স', 'শ'],
  sara: ['সারা'],
  sathe: ['সাথে'],
  shathe: ['সাথে'],
  save: ['সেভ'],
  sav: ['সেভ'],
  school: ['স্কুল'],
  se: ['সে'],
  she: ['সে'],
  sem: ['সেম', 'একই'],
  same: ['সেম', 'একই'],
  sesh: ['শেষ'],
  shesh: ['শেষ'],
  set: ['সেট'],
  shob: ['সব'],
  sob: ['সব'],
  shobai: ['সবাই'],
  sobai: ['সবাই'],
  shomoy: ['সময়'],
  somoy: ['সময়'],
  shondha: ['সন্ধ্যা'],
  sondha: ['সন্ধ্যা'],
  shotti: ['সত্যি'],
  sotti: ['সত্যি'],
  shuvo: ['শুভ'],
  shubho: ['শুভ'],
  shuno: ['শোনো', 'শোন'],
  shuncho: ['শুনছো'],
  shunte: ['শুনতে'],
  size: ['সাইজ'],
  sokal: ['সকাল'],
  sokale: ['সকালে'],
  shundor: ['সুন্দর'],
  sundor: ['সুন্দর'],
  shopno: ['স্বপ্ন'],
  swapno: ['স্বপ্ন'],
  t: ['ত', 'ট'],
  ta: ['তা', 'টা'],
  tai: ['তাই'],
  taka: ['টাকা'],
  tara: ['তারা'],
  tader: ['তাদের'],
  tar: ['তার'],
  taratari: ['তাড়াতাড়ি'],
  tarpor: ['তারপর'],
  thaka: ['থাকা'],
  thake: ['থাকে'],
  thakbe: ['থাকবে'],
  thkbe: ['থাকবে'],
  thakle: ['থাকলে'],
  thako: ['থাকো'],
  thanda: ['ঠান্ডা'],
  thank: ['ধন্যবাদ'],
  thanks: ['ধন্যবাদ', 'থ্যাঙ্কস'],
  theme: ['থিম'],
  thik: ['ঠিক'],
  tinta: ['তিনটা'],
  tin: ['তিন'],
  to: ['তো'],
  tobe: ['তবে'],
  tomake: ['তোমাকে'],
  tomar: ['তোমার'],
  tomra: ['তোমরা'],
  tumi: ['তুমি'],
  u: ['উ', 'ঊ'],
  utho: ['উঠো'],
  upore: ['উপরে'],
  uttor: ['উত্তর'],
  z: ['জ', 'য'],
  welcome: ['স্বাগতম'],
  work: ['কাজ'],
  yes: ['হ্যাঁ'],
  no: ['না'],
  good: ['ভালো'],
  morning: ['সকাল', 'শুভ সকাল'],
  night: ['রাত', 'শুভ রাত্রি'],
  love: ['ভালোবাসা'],
  friend: ['বন্ধু'],
  happy: ['খুশি'],
  sorry: ['দুঃখিত', 'সরি'],
  please: ['দয়া করে', 'প্লিজ'],
};

const ENGLISH_WORDS: string[] = [
  'about', 'above', 'access', 'account', 'across', 'action', 'active', 'actually', 'address',
  'after', 'again', 'against', 'agree', 'always', 'amazing', 'already', 'also', 'although',
  'among', 'amount', 'animal', 'another', 'answer', 'anyone', 'anything', 'anyway', 'app',
  'apple', 'april', 'area', 'around', 'arrive', 'asked', 'asking', 'available', 'away',
  'awesome', 'baby', 'back', 'bad', 'balance', 'bangla', 'bangladesh', 'bank', 'beautiful',
  'because', 'become', 'before', 'begin', 'behind', 'believe', 'bengali', 'best', 'better',
  'between', 'big', 'birthday', 'black', 'blue', 'board', 'book', 'both', 'bring', 'brother',
  'build', 'building', 'busy', 'button', 'buy', 'call', 'called', 'calling', 'came', 'camera',
  'cannot', 'care', 'carry', 'case', 'cat', 'catch', 'center', 'change', 'chat', 'check',
  'child', 'choice', 'choose', 'city', 'class', 'clean', 'clear', 'click', 'clipboard', 'close',
  'coffee', 'cold', 'color', 'come', 'coming', 'common', 'company', 'complete', 'computer',
  'confirm', 'connect', 'contact', 'continue', 'control', 'cool', 'copy', 'correct', 'could',
  'country', 'course', 'create', 'current', 'custom', 'daily', 'dark', 'data', 'date', 'days',
  'dear', 'decide', 'default', 'delete', 'design', 'details', 'device', 'different', 'dinner',
  'direct', 'does', 'doing', 'done', 'door', 'down', 'download', 'dream', 'drink', 'drive',
  'during', 'each', 'early', 'earth', 'easy', 'editing', 'email', 'emoji', 'emojis', 'empty',
  'enable', 'english', 'enjoy', 'enough', 'enter', 'even', 'evening', 'ever', 'every',
  'everyone', 'everything', 'exact', 'example', 'family', 'fast', 'father', 'favorite', 'feel',
  'feeling', 'file', 'final', 'find', 'fine', 'finish', 'first', 'follow', 'food', 'forever',
  'forget', 'found', 'free', 'friend', 'friends', 'from', 'front', 'full', 'funny', 'future',
  'game', 'gave', 'general', 'getting', 'give', 'glad', 'going', 'good', 'goodbye', 'google',
  'great', 'green', 'group', 'grow', 'guess', 'guide', 'habit', 'hand', 'happen', 'happy',
  'hard', 'have', 'having', 'head', 'health', 'hear', 'heart', 'hello', 'help', 'here', 'high',
  'history', 'home', 'hope', 'hour', 'house', 'however', 'huge', 'idea', 'image', 'important',
  'include', 'info', 'input', 'inside', 'install', 'instead', 'into', 'item', 'join', 'just',
  'keep', 'keyboard', 'kind', 'know', 'kolkata', 'language', 'large', 'last', 'late', 'later',
  'laugh', 'layout', 'learn', 'leave', 'left', 'letter', 'life', 'light', 'like', 'line',
  'link', 'list', 'listen', 'little', 'live', 'local', 'lock', 'long', 'look', 'looking',
  'love', 'lunch', 'made', 'main', 'make', 'making', 'many', 'market', 'maybe', 'mean', 'meet',
  'meeting', 'memory', 'menu', 'message', 'might', 'mind', 'minute', 'miss', 'mobile', 'mode',
  'moment', 'money', 'month', 'more', 'morning', 'most', 'mother', 'move', 'movie', 'much',
  'music', 'must', 'name', 'near', 'need', 'never', 'new', 'news', 'next', 'nice', 'night',
  'note', 'notepad', 'notes', 'nothing', 'notice', 'now', 'number', 'office', 'often', 'okay',
  'once', 'only', 'open', 'option', 'options', 'order', 'other', 'outside', 'over', 'page',
  'paper', 'part', 'party', 'pass', 'paste', 'people', 'perfect', 'permanent', 'person',
  'phone', 'photo', 'pick', 'picture', 'pinned', 'place', 'plan', 'play', 'please', 'point',
  'possible', 'post', 'power', 'prepare', 'press', 'pretty', 'price', 'print', 'problem',
  'profile', 'project', 'quick', 'quiet', 'quite', 'rain', 'read', 'ready', 'real', 'really',
  'reason', 'recent', 'remember', 'reply', 'report', 'reset', 'resize', 'rest', 'result',
  'return', 'review', 'right', 'room', 'running', 'safe', 'said', 'same', 'save', 'saved',
  'saving', 'saying', 'school', 'screen', 'search', 'second', 'see', 'seen', 'select', 'send',
  'sending', 'sense', 'sent', 'setting', 'settings', 'share', 'short', 'should', 'show',
  'side', 'simple', 'since', 'sister', 'size', 'sleep', 'small', 'smart', 'smile', 'smooth',
  'social', 'some', 'someone', 'something', 'sometimes', 'song', 'soon', 'sorry', 'sound',
  'space', 'speak', 'special', 'speed', 'start', 'state', 'stay', 'still', 'stop', 'store',
  'story', 'strong', 'study', 'style', 'support', 'sure', 'switch', 'symbol', 'system',
  'table', 'take', 'talk', 'talking', 'team', 'tell', 'text', 'thank', 'thanks', 'that',
  'their', 'them', 'theme', 'themes', 'then', 'there', 'these', 'they', 'thing', 'things',
  'think', 'this', 'those', 'though', 'thought', 'through', 'time', 'today', 'together',
  'tomorrow', 'tone', 'tonight', 'took', 'touch', 'town', 'travel', 'true', 'trust', 'turn',
  'type', 'typing', 'under', 'understand', 'update', 'upload', 'used', 'useful', 'user',
  'using', 'very', 'video', 'view', 'visit', 'voice', 'wait', 'waiting', 'walk', 'want',
  'warm', 'watch', 'water', 'ways', 'weather', 'week', 'welcome', 'well', 'went', 'were',
  'what', 'when', 'where', 'which', 'while', 'white', 'whole', 'will', 'wish', 'with',
  'without', 'word', 'words', 'work', 'working', 'world', 'worry', 'would', 'write', 'writing',
  'year', 'years', 'yesterday', 'your', 'yourself',
];

const INDEPENDENT_VOWELS: Record<string, string> = {
  oo: 'উ',
  ee: 'ঈ',
  oi: 'ঐ',
  ou: 'ঔ',
  au: 'ঔ',
  ai: 'আই',
  a: 'আ',
  i: 'ই',
  I: 'ঈ',
  u: 'উ',
  U: 'ঊ',
  e: 'এ',
  E: 'এ',
  o: 'অ',
  O: 'ও',
  A: 'আ',
};

const VOWEL_KARS: Record<string, string> = {
  oo: 'ূ',
  ee: 'ী',
  oi: 'ৈ',
  ou: 'ৌ',
  au: 'ৌ',
  aa: 'া',
  a: 'া',
  i: 'ি',
  I: 'ী',
  u: 'ু',
  U: 'ূ',
  e: 'ে',
  E: 'ে',
  o: 'ো',
  O: 'ো',
  A: 'া',
};

const CONSONANTS: Record<string, string> = {
  chh: 'ছ',
  shh: 'ষ',
  ksh: 'ক্ষ',
  kh: 'খ',
  gh: 'ঘ',
  ng: 'ং',
  ch: 'চ',
  jh: 'ঝ',
  ny: 'ঞ',
  th: 'থ',
  dh: 'ধ',
  ph: 'ফ',
  bh: 'ভ',
  sh: 'শ',
  rh: 'ঢ়',
  rr: 'ড়',
  Ng: 'ঙ',
  Th: 'ঠ',
  Dh: 'ঢ',
  Sh: 'ষ',
  k: 'ক',
  K: 'ক',
  g: 'গ',
  G: 'গ',
  c: 'ক',
  C: 'ক',
  j: 'জ',
  J: 'য',
  z: 'জ',
  Z: 'জ',
  t: 'ত',
  T: 'ট',
  d: 'দ',
  D: 'ড',
  n: 'ন',
  N: 'ণ',
  p: 'প',
  P: 'প',
  f: 'ফ',
  F: 'ফ',
  b: 'ব',
  B: 'ব',
  v: 'ভ',
  V: 'ভ',
  m: 'ম',
  M: 'ম',
  y: 'য়',
  Y: 'য',
  r: 'র',
  R: 'ড়',
  l: 'ল',
  L: 'ল',
  s: 'স',
  S: 'শ',
  h: 'হ',
  H: 'হ',
  w: 'ও',
  W: 'ও',
  x: 'ক্স',
  q: 'ক',
};

const BENGALI_DIGITS: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
};

/**
 * Rule-based phonetic converter for arbitrary Banglish input
 */
export function phoneticRuleConvert(input: string): string {
  if (!input) return '';
  let out = '';
  let i = 0;
  let lastWasConsonant = false;

  while (i < input.length) {
    const ch = input[i];

    // Bengali digits
    if (BENGALI_DIGITS[ch]) {
      out += BENGALI_DIGITS[ch];
      lastWasConsonant = false;
      i += 1;
      continue;
    }

    // Punctuation
    if (ch === '.') {
      out += '।';
      lastWasConsonant = false;
      i += 1;
      continue;
    }

    // Check 3-char consonant match
    const s3 = input.slice(i, i + 3);
    const s3l = s3.toLowerCase();
    if (CONSONANTS[s3l]) {
      out += CONSONANTS[s3l];
      lastWasConsonant = true;
      i += 3;
      continue;
    }

    // Check 2-char vowel match
    const s2 = input.slice(i, i + 2);
    const s2l = s2.toLowerCase();
    if (lastWasConsonant && VOWEL_KARS[s2l]) {
      out += VOWEL_KARS[s2l];
      lastWasConsonant = false;
      i += 2;
      continue;
    }
    if (!lastWasConsonant && INDEPENDENT_VOWELS[s2l]) {
      out += INDEPENDENT_VOWELS[s2l];
      lastWasConsonant = false;
      i += 2;
      continue;
    }

    // Check 2-char consonant match (case sensitive first for Th/Dh/Sh/Ng)
    if (CONSONANTS[s2] || CONSONANTS[s2l]) {
      const c = CONSONANTS[s2] || CONSONANTS[s2l];
      // Add hasanta before second consonant when forming simple conjunct like 'kr', 'tr', 'st'
      if (lastWasConsonant && (s2l === 'ng' || s2l === 'sh')) {
        out += c;
      } else {
        out += c;
      }
      lastWasConsonant = c !== 'ং';
      i += 2;
      continue;
    }

    // Single vowel match
    const s1 = ch;
    const s1l = ch.toLowerCase();
    if (lastWasConsonant && (VOWEL_KARS[s1] || VOWEL_KARS[s1l])) {
      // Skip explicit 'o' kar if at middle/end sometimes, keep 'o' for clarity as 'ো'
      if (s1 === 'o') {
        out += 'ো';
      } else {
        out += VOWEL_KARS[s1] || VOWEL_KARS[s1l];
      }
      lastWasConsonant = false;
      i += 1;
      continue;
    }
    if (!lastWasConsonant && (INDEPENDENT_VOWELS[s1] || INDEPENDENT_VOWELS[s1l])) {
      out += INDEPENDENT_VOWELS[s1] || INDEPENDENT_VOWELS[s1l];
      lastWasConsonant = false;
      i += 1;
      continue;
    }

    // Single consonant match
    if (CONSONANTS[s1] || CONSONANTS[s1l]) {
      const c = CONSONANTS[s1] || CONSONANTS[s1l];
      if (lastWasConsonant && s1l === 'r' && i > 0 && /[kgtdbpvs]/i.test(input[i - 1])) {
        out += '্র';
      } else if (lastWasConsonant && s1l === 'y' && i > 0 && /[kgctdnbmpvls]/i.test(input[i - 1])) {
        out += '্য';
      } else {
        out += c;
      }
      lastWasConsonant = true;
      i += 1;
      continue;
    }

    // Pass through unknown chars
    out += ch;
    lastWasConsonant = false;
    i += 1;
  }

  return out;
}

/**
 * Returns up to 3 suggestions for phonetic English->Bengali typing:
 * [secondary option, primary center bold option, raw English option]
 */
export function getBengaliPhoneticSuggestions(buffer: string): string[] {
  const trimmed = buffer.trim();
  if (!trimmed) {
    return ['আমি', 'বাংলা', 'কেমন আছো'];
  }
  const lower = trimmed.toLowerCase();
  const exact = BENGALI_WORD_DICT[lower];
  const converted = phoneticRuleConvert(trimmed);

  // Prefix matches from dictionary
  const prefixMatches: string[] = [];
  for (const [k, vals] of Object.entries(BENGALI_WORD_DICT)) {
    if (k !== lower && k.startsWith(lower)) {
      prefixMatches.push(vals[0]);
      if (prefixMatches.length >= 2) break;
    }
  }

  const primary = exact ? exact[0] : converted;
  const secondary =
    exact && exact[1]
      ? exact[1]
      : prefixMatches[0] && prefixMatches[0] !== primary
        ? prefixMatches[0]
        : converted !== primary
          ? converted
          : '';

  const tertiary =
    prefixMatches.find((m) => m !== primary && m !== secondary) || trimmed;

  const unique: string[] = [];
  // Gboard convention: slot 0 = left alternative, slot 1 = center PRIMARY (bold), slot 2 = right alternative/raw
  if (secondary && secondary !== primary) unique.push(secondary);
  else unique.push(trimmed);

  unique.push(primary);

  if (tertiary !== primary && tertiary !== unique[0]) unique.push(tertiary);
  else if (primary !== trimmed && unique[0] !== trimmed) unique.push(trimmed);
  else if (prefixMatches[0] && prefixMatches[0] !== primary && prefixMatches[0] !== unique[0]) unique.push(prefixMatches[0]);
  else unique.push(primary + '!');

  return unique.slice(0, 3);
}

export function getPrimaryBengaliConversion(buffer: string): string {
  const trimmed = buffer.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  const exact = BENGALI_WORD_DICT[lower];
  return exact ? exact[0] : phoneticRuleConvert(trimmed);
}

/**
 * Returns up to 3 smart English suggestions for the Gboard suggestion strip
 */
export function getEnglishSuggestions(currentWord: string): string[] {
  if (!currentWord) {
    return ['I', 'Hello', 'Thanks'];
  }
  const lower = currentWord.toLowerCase();
  const matches = ENGLISH_WORDS.filter((w) => w.startsWith(lower) && w !== lower);
  const exact = ENGLISH_WORDS.includes(lower);
  const isCap = currentWord[0] === currentWord[0].toUpperCase();

  const fmt = (w: string) => (isCap ? w.charAt(0).toUpperCase() + w.slice(1) : w);

  const primary = exact ? currentWord : matches[0] ? fmt(matches[0]) : currentWord;
  const left = matches.find((w) => fmt(w) !== primary) ? fmt(matches.find((w) => fmt(w) !== primary)!) : `"${currentWord}"`;
  const right = matches.filter((w) => fmt(w) !== primary && fmt(w) !== left)[0];

  return [
    left,
    primary,
    right ? fmt(right) : lower.length >= 2 ? fmt(lower + 's') : 'the',
  ];
}

export function getBengaliNativeSuggestions(currentWord: string): string[] {
  if (!currentWord) {
    return ['আমি', 'ধন্যবাদ', 'ভালোবাসি'];
  }
  const allWords = Array.from(
    new Set(Object.values(BENGALI_WORD_DICT).flat())
  );
  const matches = allWords.filter((w) => w.startsWith(currentWord) && w !== currentWord);
  return [
    matches[1] || 'এবং',
    matches[0] || currentWord,
    matches[2] || currentWord,
  ];
}
