export type VerbGroup = 1 | 2 | 3;
export type VerbFormKey = 'te' | 'ta' | 'nai' | 'dict' | 'potential' | 'passive' | 'volitional';
export type AdjType = 'i' | 'na';
export type AdjFormKey = 'neg' | 'past' | 'pastNeg' | 'te' | 'adv';

export interface HenkanVerb {
  masu: string; // e.g. かきます
  kanjiDisplay: string; // e.g. 書(か)きます
  meaning: string;
  group: VerbGroup;
  bab: number;
}

export interface HenkanAdj {
  base: string; // e.g. たかい or しずか
  kanjiDisplay: string; // e.g. 高(たか)い or 静(しず)か
  meaning: string;
  type: AdjType;
  bab: number;
}

export const VERB_FORM_META: Record<
  VerbFormKey,
  { label: string; jp: string; bab: number; ruleHint: string }
> = {
  te: {
    label: 'Bentuk-Te',
    jp: 'て形',
    bab: 14,
    ruleHint: 'G1: い/ち/り→って, み/び/に→んで, き→いて (例外: 行って), ぎ→いで, し→して | G2: ます→て | G3: して / 来て',
  },
  ta: {
    label: 'Bentuk-Ta',
    jp: 'た形',
    bab: 19,
    ruleHint: 'Sama persis dengan aturan Bentuk-Te, tinggal ubah て→た dan で→だ',
  },
  nai: {
    label: 'Bentuk-Nai',
    jp: 'ない形',
    bab: 17,
    ruleHint: 'G1: bunyi i → a + ない (khusus い → わない) | G2: ます→ない | G3: しない / こない',
  },
  dict: {
    label: 'Bentuk Kamus',
    jp: '辞書形',
    bab: 18,
    ruleHint: 'G1: bunyi i → u (き→く, み→む, い→う) | G2: ます→る | G3: する / くる',
  },
  potential: {
    label: 'Bentuk Potensial (Bisa)',
    jp: '可能形',
    bab: 27,
    ruleHint: 'G1: bunyi i → e + る (書ける) | G2: ます→られる (食べられる) | G3: できる / こられる',
  },
  passive: {
    label: 'Bentuk Pasif (Di-...)',
    jp: '受身形',
    bab: 37,
    ruleHint: 'G1: bunyi i → a + れる (い→われる) | G2: ます→られる | G3: される / こられる',
  },
  volitional: {
    label: 'Bentuk Maksud / Ajakan',
    jp: '意向形',
    bab: 31,
    ruleHint: 'G1: bunyi i → o + う (行こう) | G2: ます→よう (食べよう) | G3: しよう / こよう',
  },
};

export const ADJ_FORM_META: Record<
  AdjFormKey,
  { label: string; jp: string; ruleHint: string }
> = {
  neg: {
    label: 'Negatif (~tidak)',
    jp: '否定形',
    ruleHint: 'Adj-i: buang い + くない (いい → よくない) | Adj-na: + じゃない',
  },
  past: {
    label: 'Lampau (~dulu)',
    jp: '過去形',
    ruleHint: 'Adj-i: buang い + かった (いい → よかった) | Adj-na: + だった',
  },
  pastNeg: {
    label: 'Lampau Negatif',
    jp: '過去否定',
    ruleHint: 'Adj-i: buang い + くなかった (いい → よくなかった) | Adj-na: + じゃなかった',
  },
  te: {
    label: 'Bentuk-Te (Sambung)',
    jp: 'て形',
    ruleHint: 'Adj-i: buang い + くて (いい → よくて) | Adj-na: + で',
  },
  adv: {
    label: 'Kata Keterangan (~menjadi)',
    jp: '副詞形',
    ruleHint: 'Adj-i: buang い + く (いい → よく) | Adj-na: + に',
  },
};

export const HENKAN_VERBS: HenkanVerb[] = [
  { masu: 'おきます', kanjiDisplay: '起(お)きます', meaning: 'Bangun tidur', group: 2, bab: 4 },
  { masu: 'ねます', kanjiDisplay: '寝(ね)ます', meaning: 'Tidur', group: 2, bab: 4 },
  { masu: 'はたらきます', kanjiDisplay: '働(はたら)きます', meaning: 'Bekerja', group: 1, bab: 4 },
  { masu: 'やすみます', kanjiDisplay: '休(やす)みます', meaning: 'Beristirahat / libur', group: 1, bab: 4 },
  { masu: 'べんきょうします', kanjiDisplay: '勉強(べんきょう)します', meaning: 'Belajar', group: 3, bab: 4 },
  { masu: 'おわります', kanjiDisplay: '終(お)わります', meaning: 'Selesai', group: 1, bab: 4 },
  { masu: 'いきます', kanjiDisplay: '行(い)きます', meaning: 'Pergi', group: 1, bab: 5 },
  { masu: 'きます', kanjiDisplay: '来(き)ます', meaning: 'Datang', group: 3, bab: 5 },
  { masu: 'かえります', kanjiDisplay: '帰(かえ)ります', meaning: 'Pulang', group: 1, bab: 5 },
  { masu: 'たべます', kanjiDisplay: '食(た)べます', meaning: 'Makan', group: 2, bab: 6 },
  { masu: 'のみます', kanjiDisplay: '飲(の)みます', meaning: 'Minum', group: 1, bab: 6 },
  { masu: 'すいます', kanjiDisplay: '吸(す)います', meaning: 'Merokok / menghisap', group: 1, bab: 6 },
  { masu: 'みます', kanjiDisplay: '見(み)ます', meaning: 'Melihat / menonton', group: 2, bab: 6 },
  { masu: 'ききます', kanjiDisplay: '聞(き)きます', meaning: 'Mendengar / bertanya', group: 1, bab: 6 },
  { masu: 'よみます', kanjiDisplay: '読(よ)みます', meaning: 'Membaca', group: 1, bab: 6 },
  { masu: 'かきます', kanjiDisplay: '書(か)きます', meaning: 'Menulis', group: 1, bab: 6 },
  { masu: 'かいます', kanjiDisplay: '買(か)います', meaning: 'Membeli', group: 1, bab: 6 },
  { masu: 'とります', kanjiDisplay: '撮(と)ります', meaning: 'Memotret', group: 1, bab: 6 },
  { masu: 'あいます', kanjiDisplay: '会(あ)います', meaning: 'Bertemu', group: 1, bab: 6 },
  { masu: 'きります', kanjiDisplay: '切(き)ります', meaning: 'Memotong', group: 1, bab: 7 },
  { masu: 'おくります', kanjiDisplay: '送(おく)ります', meaning: 'Mengirim', group: 1, bab: 7 },
  { masu: 'あげます', kanjiDisplay: 'あげます', meaning: 'Memberikan', group: 2, bab: 7 },
  { masu: 'もらいます', kanjiDisplay: 'もらいます', meaning: 'Menerima', group: 1, bab: 7 },
  { masu: 'かします', kanjiDisplay: '貸(か)します', meaning: 'Meminjamkan', group: 1, bab: 7 },
  { masu: 'かります', kanjiDisplay: '借(か)ります', meaning: 'Meminjam', group: 2, bab: 7 },
  { masu: 'おしえます', kanjiDisplay: '教(おし)えます', meaning: 'Mengajar', group: 2, bab: 7 },
  { masu: 'ならいます', kanjiDisplay: '習(なら)います', meaning: 'Belajar kepada', group: 1, bab: 7 },
  { masu: 'あそびます', kanjiDisplay: '遊(あそ)びます', meaning: 'Bermain', group: 1, bab: 13 },
  { masu: 'およぎます', kanjiDisplay: '泳(およ)ぎます', meaning: 'Berenang', group: 1, bab: 13 },
  { masu: 'むかえます', kanjiDisplay: '迎(むか)えます', meaning: 'Menjemput', group: 2, bab: 13 },
  { masu: 'けっこんします', kanjiDisplay: '結婚(けっこん)します', meaning: 'Menikah', group: 3, bab: 13 },
  { masu: 'つけます', kanjiDisplay: 'つけます', meaning: 'Menyalakan', group: 2, bab: 14 },
  { masu: 'けします', kanjiDisplay: '消(け)します', meaning: 'Mematikan', group: 1, bab: 14 },
  { masu: 'あけます', kanjiDisplay: '開(あ)けます', meaning: 'Membuka', group: 2, bab: 14 },
  { masu: 'しめます', kanjiDisplay: '閉(し)めます', meaning: 'Menutup', group: 2, bab: 14 },
  { masu: 'いそぎます', kanjiDisplay: '急(いそ)ぎます', meaning: 'Buru-buru', group: 1, bab: 14 },
  { masu: 'まちます', kanjiDisplay: '待(ま)ちます', meaning: 'Menunggu', group: 1, bab: 14 },
  { masu: 'もちます', kanjiDisplay: '持(も)ちます', meaning: 'Membawa', group: 1, bab: 14 },
  { masu: 'てつだいます', kanjiDisplay: '手伝(てつだ)います', meaning: 'Membantu', group: 1, bab: 14 },
  { masu: 'よびます', kanjiDisplay: '呼(よ)びます', meaning: 'Memanggil', group: 1, bab: 14 },
  { masu: 'はなします', kanjiDisplay: '話(はな)します', meaning: 'Berbicara', group: 1, bab: 14 },
  { masu: 'つかいます', kanjiDisplay: '使(つか)います', meaning: 'Memakai', group: 1, bab: 14 },
  { masu: 'すわります', kanjiDisplay: '座(すわ)ります', meaning: 'Duduk', group: 1, bab: 14 },
  { masu: 'たちます', kanjiDisplay: '立(た)ちます', meaning: 'Berdiri', group: 1, bab: 14 },
  { masu: 'はいります', kanjiDisplay: '入(はい)ります', meaning: 'Masuk', group: 1, bab: 14 },
  { masu: 'でます', kanjiDisplay: '出(で)ます', meaning: 'Keluar', group: 2, bab: 14 },
  { masu: 'つくります', kanjiDisplay: '作(つく)ります', meaning: 'Membuat', group: 1, bab: 15 },
  { masu: 'うります', kanjiDisplay: '売(う)ります', meaning: 'Menjual', group: 1, bab: 15 },
  { masu: 'すみます', kanjiDisplay: '住(す)みます', meaning: 'Tinggal', group: 1, bab: 15 },
  { masu: 'のります', kanjiDisplay: '乗(の)ります', meaning: 'Naik kendaraan', group: 1, bab: 16 },
  { masu: 'おります', kanjiDisplay: '降(お)ります', meaning: 'Turun kendaraan', group: 2, bab: 16 },
  { masu: 'おぼえます', kanjiDisplay: '覚(おぼ)えます', meaning: 'Mengingat', group: 2, bab: 17 },
  { masu: 'わすれます', kanjiDisplay: '忘(わす)れます', meaning: 'Lupa', group: 2, bab: 17 },
  { masu: 'はらいます', kanjiDisplay: '払(はら)います', meaning: 'Membayar', group: 1, bab: 17 },
  { masu: 'かえします', kanjiDisplay: '返(かえ)します', meaning: 'Mengembalikan', group: 1, bab: 17 },
  { masu: 'あらいます', kanjiDisplay: '洗(あら)います', meaning: 'Mencuci', group: 1, bab: 18 },
  { masu: 'うたいます', kanjiDisplay: '歌(うた)います', meaning: 'Menyanyi', group: 1, bab: 18 },
  { masu: 'うんてんします', kanjiDisplay: '運転(うんてん)します', meaning: 'Menyetir', group: 3, bab: 18 },
  { masu: 'のぼります', kanjiDisplay: '登(のぼ)ります', meaning: 'Mendaki', group: 1, bab: 19 },
  { masu: 'とまります', kanjiDisplay: '泊(と)まります', meaning: 'Menginap', group: 1, bab: 19 },
  { masu: 'おもいます', kanjiDisplay: '思(おも)います', meaning: 'Berpikir', group: 1, bab: 21 },
  { masu: 'いいます', kanjiDisplay: '言(い)います', meaning: 'Mengatakan', group: 1, bab: 21 },
  { masu: 'あるきます', kanjiDisplay: '歩(ある)きます', meaning: 'Berjalan kaki', group: 1, bab: 23 },
  { masu: 'かんがえます', kanjiDisplay: '考(かんが)えます', meaning: 'Memikirkan', group: 2, bab: 25 },
  { masu: 'さがします', kanjiDisplay: '探(さが)します', meaning: 'Mencari', group: 1, bab: 26 },
  { masu: 'はしります', kanjiDisplay: '走(はし)ります', meaning: 'Berlari', group: 1, bab: 27 },
  { masu: 'えらびます', kanjiDisplay: '選(えら)びます', meaning: 'Memilih', group: 1, bab: 28 },
  { masu: 'つづけます', kanjiDisplay: '続(つづ)けます', meaning: 'Melanjutkan', group: 2, bab: 31 },
  { masu: 'まもります', kanjiDisplay: '守(まも)ります', meaning: 'Mematuhi', group: 1, bab: 33 },
  { masu: 'ほめます', kanjiDisplay: '褒(ほ)めます', meaning: 'Memuji', group: 2, bab: 37 },
  { masu: 'しかります', kanjiDisplay: 'しかります', meaning: 'Memarahi', group: 1, bab: 37 },
  { masu: 'ふみます', kanjiDisplay: '踏(ふ)みます', meaning: 'Menginjak', group: 1, bab: 37 },
  { masu: 'しにます', kanjiDisplay: '死(し)にます', meaning: 'Meninggal', group: 1, bab: 39 },
  { masu: 'はこびます', kanjiDisplay: '運(はこ)びます', meaning: 'Mengangkut', group: 1, bab: 38 },
  { masu: 'あやまります', kanjiDisplay: '謝(あやま)ります', meaning: 'Meminta maaf', group: 1, bab: 45 },
];

export const HENKAN_ADJS: HenkanAdj[] = [
  { base: 'おおきい', kanjiDisplay: '大(おお)きい', meaning: 'Besar', type: 'i', bab: 8 },
  { base: 'ちいさい', kanjiDisplay: '小(ちい)さい', meaning: 'Kecil', type: 'i', bab: 8 },
  { base: 'あたらしい', kanjiDisplay: '新(あたら)しい', meaning: 'Baru', type: 'i', bab: 8 },
  { base: 'ふるい', kanjiDisplay: '古(ふる)い', meaning: 'Lama / tua', type: 'i', bab: 8 },
  { base: 'いい', kanjiDisplay: 'いい', meaning: 'Bagus / baik', type: 'i', bab: 8 },
  { base: 'わるい', kanjiDisplay: '悪(わる)い', meaning: 'Buruk / jelek', type: 'i', bab: 8 },
  { base: 'あつい', kanjiDisplay: '暑(あつ)い', meaning: 'Panas', type: 'i', bab: 8 },
  { base: 'さむい', kanjiDisplay: '寒(さむ)い', meaning: 'Dingin (cuaca)', type: 'i', bab: 8 },
  { base: 'むずかしい', kanjiDisplay: '難(むずか)しい', meaning: 'Sulit', type: 'i', bab: 8 },
  { base: 'やさしい', kanjiDisplay: '易(やさ)しい', meaning: 'Mudah', type: 'i', bab: 8 },
  { base: 'たかい', kanjiDisplay: '高(たか)い', meaning: 'Mahal / tinggi', type: 'i', bab: 8 },
  { base: 'やすい', kanjiDisplay: '安(やす)い', meaning: 'Murah', type: 'i', bab: 8 },
  { base: 'おもしろい', kanjiDisplay: '面白(おもしろ)い', meaning: 'Menarik', type: 'i', bab: 8 },
  { base: 'おいしい', kanjiDisplay: 'おいしい', meaning: 'Enak', type: 'i', bab: 8 },
  { base: 'いそがしい', kanjiDisplay: '忙(いそが)しい', meaning: 'Sibuk', type: 'i', bab: 8 },
  { base: 'たのしい', kanjiDisplay: '楽(たの)しい', meaning: 'Menyenangkan', type: 'i', bab: 8 },
  { base: 'きれい', kanjiDisplay: 'きれい', meaning: 'Cantik / bersih', type: 'na', bab: 8 },
  { base: 'しずか', kanjiDisplay: '静(しず)か', meaning: 'Tenang / sunyi', type: 'na', bab: 8 },
  { base: 'にぎやか', kanjiDisplay: 'にぎやか', meaning: 'Ramai', type: 'na', bab: 8 },
  { base: 'ゆうめい', kanjiDisplay: '有名(ゆうめい)', meaning: 'Terkenal', type: 'na', bab: 8 },
  { base: 'しんせつ', kanjiDisplay: '親切(しんせつ)', meaning: 'Baik hati', type: 'na', bab: 8 },
  { base: 'げんき', kanjiDisplay: '元気(げんき)', meaning: 'Sehat / bersemangat', type: 'na', bab: 8 },
  { base: 'ひま', kanjiDisplay: '暇(ひま)', meaning: 'Senggang', type: 'na', bab: 8 },
  { base: 'べんり', kanjiDisplay: '便利(べんり)', meaning: 'Praktis', type: 'na', bab: 8 },
  { base: 'すき', kanjiDisplay: '好(す)き', meaning: 'Suka', type: 'na', bab: 9 },
  { base: 'じょうず', kanjiDisplay: '上手(じょうず)', meaning: 'Pandai', type: 'na', bab: 9 },
  { base: 'かんたん', kanjiDisplay: '簡単(かんたん)', meaning: 'Mudah / sederhana', type: 'na', bab: 12 },
  { base: 'はやい', kanjiDisplay: '早(はや)い', meaning: 'Cepat', type: 'i', bab: 12 },
  { base: 'おもい', kanjiDisplay: '重(おも)い', meaning: 'Berat', type: 'i', bab: 12 },
  { base: 'ひろい', kanjiDisplay: '広(ひろ)い', meaning: 'Luas', type: 'i', bab: 13 },
  { base: 'たいへん', kanjiDisplay: '大変(たいへん)', meaning: 'Berat / susah', type: 'na', bab: 13 },
  { base: 'わかい', kanjiDisplay: '若(わか)い', meaning: 'Muda', type: 'i', bab: 16 },
  { base: 'たいせつ', kanjiDisplay: '大切(たいせつ)', meaning: 'Penting', type: 'na', bab: 17 },
  { base: 'あぶない', kanjiDisplay: '危(あぶ)ない', meaning: 'Berbahaya', type: 'i', bab: 17 },
  { base: 'ねむい', kanjiDisplay: '眠(ねむ)い', meaning: 'Mengantuk', type: 'i', bab: 19 },
  { base: 'つよい', kanjiDisplay: '強(つよ)い', meaning: 'Kuat', type: 'i', bab: 19 },
  { base: 'まじめ', kanjiDisplay: 'まじめ', meaning: 'Rajin / serius', type: 'na', bab: 28 },
  { base: 'あんぜん', kanjiDisplay: '安全(あんぜん)', meaning: 'Aman', type: 'na', bab: 36 },
  { base: 'ていねい', kanjiDisplay: '丁寧(ていねい)', meaning: 'Sopan / rapi', type: 'na', bab: 44 },
  { base: 'きびしい', kanjiDisplay: '厳(きび)しい', meaning: 'Disiplin / ketat', type: 'i', bab: 48 },
];

const I_TO_A: Record<string, string> = {
  い: 'わ',
  き: 'か',
  ぎ: 'が',
  し: 'さ',
  ち: 'た',
  に: 'な',
  び: 'ば',
  み: 'ま',
  り: 'ら',
};
const I_TO_U: Record<string, string> = {
  い: 'う',
  き: 'く',
  ぎ: 'ぐ',
  し: 'す',
  ち: 'つ',
  に: 'ぬ',
  び: 'ぶ',
  み: 'む',
  り: 'る',
};
const I_TO_E: Record<string, string> = {
  い: 'え',
  き: 'け',
  ぎ: 'げ',
  し: 'せ',
  ち: 'て',
  に: 'ね',
  び: 'べ',
  み: 'め',
  り: 'れ',
};
const I_TO_O: Record<string, string> = {
  い: 'お',
  き: 'こ',
  ぎ: 'ご',
  し: 'そ',
  ち: 'と',
  に: 'の',
  び: 'ぼ',
  み: 'も',
  り: 'ろ',
};

export function conjugateVerb(verb: HenkanVerb, form: VerbFormKey): string {
  const stem = verb.masu.slice(0, -2); // remove ます

  if (verb.group === 3) {
    if (verb.masu === 'きます') {
      const map: Record<VerbFormKey, string> = {
        te: 'きて',
        ta: 'きた',
        nai: 'こない',
        dict: 'くる',
        potential: 'こられる',
        passive: 'こられる',
        volitional: 'こよう',
      };
      return map[form];
    }
    // ～します
    const prefix = verb.masu.slice(0, -3);
    const map: Record<VerbFormKey, string> = {
      te: `${prefix}して`,
      ta: `${prefix}した`,
      nai: `${prefix}しない`,
      dict: `${prefix}する`,
      potential: `${prefix}できる`,
      passive: `${prefix}される`,
      volitional: `${prefix}しよう`,
    };
    return map[form];
  }

  if (verb.group === 2) {
    const map: Record<VerbFormKey, string> = {
      te: `${stem}て`,
      ta: `${stem}た`,
      nai: `${stem}ない`,
      dict: `${stem}る`,
      potential: `${stem}られる`,
      passive: `${stem}られる`,
      volitional: `${stem}よう`,
    };
    return map[form];
  }

  // Group 1
  const base = stem.slice(0, -1);
  const last = stem.slice(-1);

  if (form === 'te' || form === 'ta') {
    const endT = form === 'te' ? 'て' : 'た';
    const endD = form === 'te' ? 'で' : 'だ';
    if (verb.masu === 'いきます') return `いっ${endT}`;
    if (['い', 'ち', 'り'].includes(last)) return `${base}っ${endT}`;
    if (['み', 'び', 'に'].includes(last)) return `${base}ん${endD}`;
    if (last === 'き') return `${base}い${endT}`;
    if (last === 'ぎ') return `${base}い${endD}`;
    if (last === 'し') return `${base}し${endT}`;
    return `${stem}${endT}`;
  }

  if (form === 'nai') return `${base}${I_TO_A[last] || last}ない`;
  if (form === 'dict') return `${base}${I_TO_U[last] || last}`;
  if (form === 'potential') return `${base}${I_TO_E[last] || last}る`;
  if (form === 'passive') return `${base}${I_TO_A[last] || last}れる`;
  if (form === 'volitional') return `${base}${I_TO_O[last] || last}う`;
  return verb.masu;
}

export function generateVerbDistractors(verb: HenkanVerb, form: VerbFormKey, correct: string): string[] {
  const stem = verb.masu.slice(0, -2);
  const base = stem.length > 1 ? stem.slice(0, -1) : stem;
  const last = stem.slice(-1);
  const candidates = new Set<string>();

  if (form === 'te' || form === 'ta') {
    const t = form === 'te' ? 'て' : 'た';
    const d = form === 'te' ? 'で' : 'だ';
    candidates.add(`${base}っ${t}`);
    candidates.add(`${base}ん${d}`);
    candidates.add(`${base}い${t}`);
    candidates.add(`${base}い${d}`);
    candidates.add(`${base}し${t}`);
    candidates.add(`${stem}${t}`);
    candidates.add(`${stem}っ${t}`);
    candidates.add(`${stem}ん${d}`);
    candidates.add(`${stem}い${t}`);
    candidates.add(`${stem}し${t}`);
  } else if (form === 'nai') {
    candidates.add(`${stem}ない`);
    candidates.add(`${stem}らない`);
    candidates.add(`${stem}わない`);
    candidates.add(`${stem}さない`);
    candidates.add(`${stem}かない`);
    if (I_TO_A[last]) candidates.add(`${base}${I_TO_A[last]}ない`);
    if (I_TO_U[last]) candidates.add(`${base}${I_TO_U[last]}ない`);
    if (verb.masu === 'きます') {
      candidates.add('きない');
      candidates.add('くらない');
      candidates.add('きらない');
    }
  } else if (form === 'dict') {
    candidates.add(`${stem}る`);
    candidates.add(`${stem}う`);
    candidates.add(`${stem}く`);
    candidates.add(`${stem}す`);
    candidates.add(`${stem}む`);
    if (I_TO_U[last]) candidates.add(`${base}${I_TO_U[last]}`);
    if (I_TO_E[last]) candidates.add(`${base}${I_TO_E[last]}る`);
    if (I_TO_A[last]) candidates.add(`${base}${I_TO_A[last]}る`);
  } else if (form === 'potential') {
    candidates.add(`${stem}られる`);
    candidates.add(`${stem}れる`);
    candidates.add(`${stem}える`);
    candidates.add(`${stem}ける`);
    candidates.add(`${stem}せる`);
    if (I_TO_E[last]) candidates.add(`${base}${I_TO_E[last]}る`);
    if (I_TO_A[last]) candidates.add(`${base}${I_TO_A[last]}れる`);
    if (verb.masu.endsWith('します')) {
      const prefix = verb.masu.slice(0, -3);
      candidates.add(`${prefix}しられる`);
      candidates.add(`${prefix}せられる`);
      candidates.add(`${prefix}すれる`);
    }
  } else if (form === 'passive') {
    candidates.add(`${stem}られる`);
    candidates.add(`${stem}れる`);
    candidates.add(`${stem}される`);
    candidates.add(`${stem}われる`);
    candidates.add(`${stem}かれる`);
    if (I_TO_A[last]) candidates.add(`${base}${I_TO_A[last]}れる`);
    if (I_TO_E[last]) candidates.add(`${base}${I_TO_E[last]}る`);
  } else if (form === 'volitional') {
    candidates.add(`${stem}よう`);
    candidates.add(`${stem}おう`);
    candidates.add(`${stem}ろう`);
    candidates.add(`${stem}こう`);
    candidates.add(`${stem}そう`);
    if (I_TO_O[last]) candidates.add(`${base}${I_TO_O[last]}う`);
    if (I_TO_U[last]) candidates.add(`${base}${I_TO_U[last]}よう`);
  }

  candidates.delete(correct);
  return Array.from(candidates)
    .filter((c) => c.length >= 2)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
}

export function conjugateAdj(adj: HenkanAdj, form: AdjFormKey): string {
  if (adj.type === 'na') {
    const map: Record<AdjFormKey, string> = {
      neg: `${adj.base}じゃない`,
      past: `${adj.base}だった`,
      pastNeg: `${adj.base}じゃなかった`,
      te: `${adj.base}で`,
      adv: `${adj.base}に`,
    };
    return map[form];
  }

  // い-adj (handle いい exception!)
  const stem = adj.base === 'いい' ? 'よ' : adj.base.slice(0, -1);
  const map: Record<AdjFormKey, string> = {
    neg: `${stem}くない`,
    past: `${stem}かった`,
    pastNeg: `${stem}くなかった`,
    te: `${stem}くて`,
    adv: `${stem}く`,
  };
  return map[form];
}

export function generateAdjDistractors(adj: HenkanAdj, form: AdjFormKey, correct: string): string[] {
  const stemNoI = adj.base.endsWith('い') ? adj.base.slice(0, -1) : adj.base;
  const candidates = new Set<string>();

  if (form === 'neg') {
    candidates.add(`${adj.base}じゃない`);
    candidates.add(`${stemNoI}くない`);
    candidates.add(`${adj.base}くない`);
    candidates.add(`${stemNoI}じゃない`);
    candidates.add(`${adj.base}ない`);
    candidates.add(`${adj.base}なない`);
    candidates.add(`${adj.base}くじゃない`);
    if (adj.base === 'いい') {
      candidates.add('いくない');
      candidates.add('いいじゃない');
      candidates.add('よじゃない');
    }
  } else if (form === 'past') {
    candidates.add(`${adj.base}だった`);
    candidates.add(`${stemNoI}かった`);
    candidates.add(`${adj.base}かった`);
    candidates.add(`${stemNoI}だった`);
    candidates.add(`${adj.base}た`);
    candidates.add(`${adj.base}なだった`);
    candidates.add(`${adj.base}なった`);
    if (adj.base === 'いい') {
      candidates.add('いかった');
      candidates.add('いいかった');
      candidates.add('よだった');
    }
  } else if (form === 'pastNeg') {
    candidates.add(`${adj.base}じゃなかった`);
    candidates.add(`${stemNoI}くなかった`);
    candidates.add(`${adj.base}くなかった`);
    candidates.add(`${stemNoI}じゃなかった`);
    candidates.add(`${adj.base}なかった`);
    candidates.add(`${adj.base}じゃないだった`);
    candidates.add(`${adj.base}くじゃなかった`);
    if (adj.base === 'いい') {
      candidates.add('いくなかった');
      candidates.add('いいじゃなかった');
      candidates.add('よじゃなかった');
    }
  } else if (form === 'te') {
    candidates.add(`${adj.base}で`);
    candidates.add(`${stemNoI}くて`);
    candidates.add(`${adj.base}くて`);
    candidates.add(`${stemNoI}で`);
    candidates.add(`${adj.base}て`);
    candidates.add(`${adj.base}なて`);
    candidates.add(`${adj.base}っで`);
    if (adj.base === 'いい') {
      candidates.add('いくて');
      candidates.add('いいで');
      candidates.add('よで');
    }
  } else if (form === 'adv') {
    candidates.add(`${adj.base}に`);
    candidates.add(`${stemNoI}く`);
    candidates.add(`${adj.base}く`);
    candidates.add(`${stemNoI}に`);
    candidates.add(`${adj.base}くて`);
    candidates.add(`${adj.base}で`);
    candidates.add(`${adj.base}な`);
    if (adj.base === 'いい') {
      candidates.add('いく');
      candidates.add('いに');
      candidates.add('よに');
    }
  }

  candidates.delete(correct);
  return Array.from(candidates)
    .filter((c) => c.length >= 2)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
}
