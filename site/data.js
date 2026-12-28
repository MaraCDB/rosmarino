export const ITEMS = {
  spaghetti: { name: 'Spaghetti', price: 3, shop: 'ali', doses: 1 },
  olio: { name: 'Olio d’oliva', price: 4, shop: 'ali', doses: 5 },
  sale: { name: 'Sale grosso', price: 1, shop: 'ali', doses: 5 },
  aglio: { name: 'Aglio', price: 1, shop: 'ali', doses: 1 },
  pane: { name: 'Pane per la scarpetta', price: 2, shop: 'for', doses: 1 },
  uova: { name: 'Uova', price: 3, shop: 'ali', doses: 1 },
  farina: { name: 'Farina', price: 2, shop: 'for', doses: 1 },
  burro: { name: 'Burro', price: 3, shop: 'ali', doses: 1 },
  zucchero: { name: 'Zucchero', price: 2, shop: 'ali', doses: 1 },
  pentola: { name: 'Pentola', price: 8, shop: 'cas', doses: 1 },
  mattarello: { name: 'Mattarello', price: 8, shop: 'cas', doses: 1 },
  teglia: { name: 'Teglia da crostata', price: 10, shop: 'cas', doses: 1 },
  padella: { name: 'Padella', price: 7, shop: 'cas', doses: 1 },
  scolapasta: { name: 'Scolapasta', price: 4, shop: 'cas', doses: 1 },
  mozzarella: { name: 'Mozzarella', price: 3, shop: 'ali', doses: 1 },
  lievito: { name: 'Lievito', price: 1, shop: 'ali', doses: 1 },
  carne: { name: 'Carne macinata', price: 4, shop: 'ali', doses: 1 },
  latte: { name: 'Latte', price: 2, shop: 'ali', doses: 1 },
};

export const TOOLS = Object.keys(ITEMS).filter((id) => ITEMS[id].shop === 'cas');

export const BOOKS = {
  pizza: { name: 'La pizza di Rocco', price: 30, level: 2, note: 'La ricetta di Rocco' },
  polpette: { name: 'Le polpette di Polpetta', price: 40, level: 2, note: 'La ricetta di Polpetta' },
  gelato: { name: 'Il gelato di Marina', price: 60, level: 3, note: 'La ricetta di Marina' },
  lasagne: { name: 'Le lasagne della domenica', price: 80, level: 3, note: 'La ricetta della domenica' },
};

export const SHOPS = { ali: 'Alimentari', for: 'Forno', cas: 'Casalinghi', lib: 'Libreria' };

export const PLANTS = {
  basilico: { name: 'Basilico', level: 1, yield: 3 },
  pomodori: { name: 'Pomodori', level: 1, yield: 4 },
  zucchine: { name: 'Zucchine', level: 2, yield: 2 },
  fragole: { name: 'Fragole', level: 3, yield: 6 },
  limoni: { name: 'Limoni', level: 1, yield: 3, gift: 'limone' },
};

const step = (text, verb, count, scene) => ({ text, verb, count, stir: false, scene });
const stirStep = (text, verb, count, scene) => ({ text, verb, count, stir: true, scene });

export const RECIPES = {
  spaghetti: {
    name: 'Spaghetti al pomodoro',
    article: 'gli ',
    level: 1,
    need: ['pentola', 'padella', 'scolapasta', 'spaghetti', 'olio', 'sale', 'aglio'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 14,
    ingredients: '90 g di spaghetti, 4 pomodori, 1 spicchio d’aglio, olio, sale, basilico.',
    steps: [
      step('Riempi la pentola d’acqua e accendi il fuoco', 'Versa', 3, 'water'),
      step('Quando bolle, sala e butta gli spaghetti', 'Sala e butta', 2, 'boil'),
      step('Fai dorare piano l’aglio nell’olio', 'Aggiungi', 2, 'garlic'),
      step('Taglia i pomodori', 'Taglia', 4, 'cutT'),
      stirStep('Mescola il sugo', 'Mescola', 8, 'sauce'),
      step('Scola al dente e salta nel sugo', 'Scola', 2, 'drain'),
      step('Impiatta con il basilico', 'Guarnisci', 2, 'plate'),
    ],
  },
  bruschetta: {
    name: 'Bruschetta',
    article: 'la ',
    level: 1,
    need: ['padella', 'pane', 'olio', 'sale', 'aglio'],
    crop: { pomodori: 2, basilico: 1 },
    pay: 9,
    ingredients: '2 fette di pane, 2 pomodori, aglio, olio, sale, basilico.',
    steps: [
      step('Abbrustolisci il pane in padella', 'Gira le fette', 2, 'toast'),
      step('Strofina l’aglio sul pane caldo', 'Strofina', 4, 'rub'),
      step('Taglia i pomodori a dadini', 'Taglia', 4, 'cutT'),
      step('Condisci e completa', 'Condisci', 3, 'brus'),
    ],
  },
  frittata: {
    name: 'Frittata di zucchine',
    article: 'la ',
    level: 2,
    need: ['padella', 'uova', 'olio', 'sale'],
    crop: { zucchine: 1 },
    pay: 13,
    ingredients: '2 uova, 1 zucchina, olio, sale.',
    steps: [
      step('Affetta le zucchine', 'Affetta', 4, 'cutZ'),
      step('Rosolale in padella con l’olio', 'Aggiungi', 2, 'zpan'),
      stirStep('Sbatti le uova con il sale', 'Sbatti', 8, 'beat'),
      step('Versa le uova e cuoci piano, poi gira', 'Versa e gira', 3, 'omelet'),
    ],
  },
  tagliatelle: {
    name: 'Tagliatelle al burro',
    article: 'le ',
    level: 2,
    need: ['pentola', 'padella', 'scolapasta', 'mattarello', 'farina', 'uova', 'burro', 'sale'],
    crop: { basilico: 1 },
    pay: 19,
    ingredients: '100 g di farina, 1 uovo, burro, sale.',
    steps: [
      step('Fai la fontana di farina e rompi l’uovo', 'Aggiungi', 2, 'flour'),
      stirStep('Impasta con le mani', 'Impasta', 8, 'knead'),
      step('Stendi la sfoglia col mattarello', 'Stendi', 5, 'roll'),
      step('Arrotola e taglia le tagliatelle', 'Taglia', 4, 'cutP'),
      step('Lessa, scola e manteca col burro', 'Manteca', 3, 'butter'),
    ],
  },
  crostata: {
    name: 'Crostata di fragole',
    article: 'la ',
    level: 3,
    need: ['teglia', 'mattarello', 'farina', 'burro', 'zucchero', 'uova'],
    crop: { fragole: 6 },
    pay: 28,
    ingredients: 'Farina, burro, zucchero, 1 uovo, fragole.',
    steps: [
      stirStep('Impasta farina, burro, zucchero e uovo', 'Impasta', 8, 'knead'),
      step('Stendi la frolla e foderaci la teglia', 'Stendi', 4, 'roll'),
      step('Cuoci in forno: nessun rischio di bruciarla', 'Inforna', 1, 'oven'),
      step('Decora con le fragole', 'Decora', 5, 'tart'),
    ],
  },
  limone: {
    name: 'Spaghetti al limone',
    article: 'gli ',
    level: 1,
    gift: 'limone',
    need: ['pentola', 'scolapasta', 'spaghetti', 'burro', 'sale'],
    crop: { limoni: 1 },
    pay: 18,
    ingredients: 'Spaghetti, limone dell’orto, burro, sale.',
    steps: [
      step('Quando bolle, sala e butta gli spaghetti', 'Sala e butta', 2, 'boil'),
      step('Manteca con burro e scorza di limone', 'Manteca', 3, 'butter'),
      step('Impiatta', 'Impiatta', 2, 'plate'),
    ],
  },
  biscotti: {
    name: 'Biscotti delle feste',
    article: 'i ',
    level: 1,
    season: 'inverno',
    need: ['teglia', 'mattarello', 'farina', 'burro', 'zucchero', 'uova'],
    crop: {},
    pay: 24,
    ingredients: 'Farina, burro, zucchero, uova. Profumo d’inverno.',
    steps: [
      stirStep('Impasta la frolla', 'Impasta', 8, 'knead'),
      step('Stendi la frolla', 'Stendi', 4, 'roll'),
      step('Inforna con calma', 'Inforna', 1, 'oven'),
    ],
  },
  verde: {
    name: 'Frittata al basilico',
    article: 'la ',
    level: 1,
    season: 'primavera',
    need: ['padella', 'uova', 'olio', 'sale'],
    crop: { basilico: 1 },
    pay: 14,
    ingredients: 'Uova, basilico fresco, olio, sale.',
    steps: [
      stirStep('Sbatti le uova', 'Sbatti', 8, 'beat'),
      step('Cuoci piano e gira', 'Versa e gira', 3, 'omelet'),
    ],
  },
  panzanella: {
    name: 'Panzanella',
    article: 'la ',
    level: 1,
    season: 'estate',
    need: ['padella', 'pane', 'olio', 'sale'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 14,
    ingredients: 'Pane, pomodori, basilico, olio, sale.',
    steps: [
      step('Tosta il pane', 'Gira', 2, 'toast'),
      step('Taglia i pomodori', 'Taglia', 4, 'cutT'),
      step('Condisci tutto', 'Condisci', 3, 'brus'),
    ],
  },
  vellutata: {
    name: 'Zuppa di zucchine',
    article: 'la ',
    level: 1,
    season: 'autunno',
    need: ['pentola', 'aglio', 'olio', 'sale'],
    crop: { zucchine: 1 },
    pay: 16,
    ingredients: 'Zucchine, aglio, olio, sale.',
    steps: [
      step('Affetta le zucchine', 'Affetta', 4, 'cutZ'),
      step('Mettile in pentola con l’acqua', 'Aggiungi', 3, 'water'),
      step('Lascia sobbollire', 'Cuoci', 2, 'boil'),
    ],
  },
  pizza: {
    name: 'Pizza di Rocco',
    article: 'la ',
    level: 1,
    gift: 'pizza',
    need: ['farina', 'lievito', 'mozzarella', 'olio', 'sale'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 24,
    ingredients: 'Farina, lievito, mozzarella, olio, sale, 4 pomodori, basilico.',
    steps: [
      step('Fai la fontana di farina e aggiungi il lievito', 'Aggiungi', 2, 'flour'),
      stirStep('Impasta con le mani', 'Impasta', 8, 'knead'),
      step('Allarga la pasta con le dita', 'Allarga', 4, 'stretch'),
      step('Condisci con pomodoro, mozzarella e basilico', 'Condisci', 3, 'topping'),
      step('Inforna: nessun rischio di bruciarla', 'Inforna', 1, 'oven'),
    ],
  },
  insalata: {
    name: 'Insalata di pomodori',
    article: 'l’',
    level: 1,
    need: [],
    crop: { pomodori: 3, basilico: 1 },
    pay: 6,
    ingredients: '3 pomodori, basilico. L’olio e il sale li mette Nonna Regina.',
    steps: [
      step('Lava i pomodori e il basilico', 'Lava', 3, 'drain'),
      step('Taglia i pomodori', 'Taglia', 3, 'cutT'),
      step('Spezza il basilico con le mani', 'Spezza', 3, 'brus'),
      stirStep('L’olio e il sale li mette Nonna Regina. Tu mescola', 'Mescola', 8, 'salad'),
    ],
  },
  polpette: {
    name: 'Polpette al sugo',
    article: 'le ',
    level: 1,
    gift: 'polpette',
    need: ['padella', 'carne', 'uova', 'olio', 'sale'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 22,
    ingredients: 'Carne macinata, 1 uovo, olio, sale, 4 pomodori, basilico.',
    steps: [
      step('Metti nella ciotola la carne, l’uovo e il sale', 'Aggiungi', 3, 'meat'),
      stirStep('Impasta con le mani', 'Impasta', 8, 'knead'),
      step('Fai tante palline con le mani', 'Arrotola', 5, 'balls'),
      step('Taglia i pomodori', 'Taglia', 4, 'cutT'),
      stirStep('Cuoci le polpette nel sugo e mescola piano', 'Mescola', 8, 'sauce'),
      step('Impiatta con il basilico', 'Guarnisci', 2, 'plate'),
    ],
  },
  gelato: {
    name: 'Gelato alla fragola',
    article: 'il ',
    level: 1,
    gift: 'gelato',
    need: ['latte', 'zucchero', 'uova'],
    crop: { fragole: 6 },
    pay: 26,
    ingredients: 'Latte, zucchero, 1 uovo, 6 fragole.',
    steps: [
      step('Lava le fragole', 'Lava', 3, 'drain'),
      step('Taglia le fragole', 'Taglia', 4, 'cutF'),
      stirStep('Mescola latte, uovo e zucchero', 'Mescola', 8, 'beat'),
      step('Gira la manovella della gelatiera', 'Gira', 5, 'churn'),
      step('Metti le palline nella coppetta', 'Servi', 3, 'scoop'),
    ],
  },
  lasagne: {
    name: 'Lasagne',
    article: 'le ',
    level: 1,
    gift: 'lasagne',
    need: ['teglia', 'mattarello', 'farina', 'uova', 'carne', 'latte', 'olio', 'sale'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 34,
    ingredients: 'Farina, 1 uovo, carne macinata, latte, olio, sale, 4 pomodori, basilico.',
    steps: [
      step('Fai la fontana di farina e rompi l’uovo', 'Aggiungi', 2, 'flour'),
      stirStep('Impasta con le mani', 'Impasta', 8, 'knead'),
      step('Stendi la sfoglia col mattarello', 'Stendi', 5, 'roll'),
      step('Taglia i pomodori per il ragù', 'Taglia', 4, 'cutT'),
      stirStep('Mescola il ragù', 'Mescola', 8, 'sauce'),
      step('Fai gli strati: sfoglia, ragù e besciamella', 'Aggiungi', 6, 'layers'),
      step('Inforna: nessun rischio di bruciarle', 'Inforna', 1, 'oven'),
    ],
  },
};

export const LEVELS = [
  { name: 'Aiutante', from: 0 },
  { name: 'Cuoco', from: 3 },
  { name: 'Chef', from: 7 },
];

export const STARS = [5, 15, 50];

export const PAGES = [
  { title: 'Il pane della domenica', from: 1, text: '«Da bambina la bruschetta era la merenda dopo l’orto. Il pane vecchio non si butta mai.»' },
  { title: 'La sfoglia di mia madre', from: 3, text: '«Mia madre diceva che la sfoglia è pronta quando ci vedi attraverso la finestra.»' },
  { title: 'La crostata della festa', from: 7, text: '«La facevo per la festa del paese. L’ultima fetta era sempre di chi aveva lavato i piatti.»' },
];

export const TROPHIES = [
  { id: 'c1', name: 'Primo cliente', goal: 'Servi il primo tavolo' },
  { id: 'c10', name: 'Di casa', goal: 'Servi 10 tavoli' },
  { id: 'c100', name: 'Tutto il paese', goal: 'Servi 100 tavoli' },
  { id: 'p1', name: 'Primo piatto', goal: 'Prepara il primo piatto' },
  { id: 'p10', name: 'Mano calda', goal: 'Prepara 10 piatti' },
  { id: 'p100', name: 'Cento di questi piatti', goal: 'Prepara 100 piatti' },
  { id: 'fast', name: 'Fulmine ai fornelli', goal: 'Finisci una ricetta in meno di 20 secondi' },
  { id: 'slow', name: 'Lumaca felice', goal: 'Prenditi più di 2 minuti per una ricetta' },
];

export const CUSTOMERS = {
  ugo: { name: 'Signor Ugo', story: 'Da giovane facevo il postino: conosco ogni cucina del paese.' },
  bruna: { name: 'Bruna la fornaia', story: 'Mi alzo alle quattro. Il pane non aspetta, tu invece puoi.' },
  marina: { name: 'Marina', story: 'Al banco del pesce si ascoltano tutte le ricette del mondo.' },
  polpetta: { name: 'Polpetta', story: 'Miao. (Traduzione: il mio posto è vicino al forno.)' },
  kiwi: { name: 'Kiwi', story: 'Ripete sempre «ancora un piatto!»' },
};

/** Season of each month, indexed like Date.getMonth() (0 is January). */
export const SEASONS = [
  'inverno', 'inverno', 'primavera', 'primavera', 'primavera', 'estate',
  'estate', 'estate', 'autunno', 'autunno', 'autunno', 'inverno',
];

export const GIFT_POOL = ['spaghetti', 'olio', 'sale', 'aglio', 'pane', 'uova', 'farina', 'burro'];

export const SKINS = ['#ffd9b8', '#e8ae80', '#b97a4f', '#7c4a30'];
export const HAIR_COLORS = ['#2b1d16', '#7a4a2b', '#f2c14e', '#d9541e', '#b9bccb', '#b05ccf', '#3b82d6'];
export const COLORS = ['#ee3b2b', '#ffc72c', '#3b82d6', '#2fa34a', '#14958f', '#b05ccf', '#ff8fb1', '#23264d', '#ffffff', '#7a4a2b'];
export const HAIR_STYLES = ['Corti', 'Lunghi', 'Ricci', 'Coda'];
export const TOPS = ['Maglietta', 'Camicia', 'Felpa'];
export const BOTTOMS = ['Pantaloni', 'Gonna', 'Salopette'];
export const HATS = ['Da chef', 'Bandana', 'Niente'];
