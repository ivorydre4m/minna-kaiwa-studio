export type KanaRowId = 'a' | 'ka' | 'sa' | 'ta' | 'na' | 'ha' | 'ma' | 'ya' | 'ra' | 'wa';

export interface KanaEntry {
  char: string;
  romaji: string;
  row: KanaRowId;
  pairChar?: string; // Matching Hiragana for Katakana or vice versa
  mnemonic: string;
  exampleWord: {
    jp: string;
    romaji: string;
    meaning: string;
  };
}

export interface KanaComboEntry {
  char: string;
  romaji: string;
  baseHint: string;
}

export interface KatakanaLookalike {
  pair: { char: string; romaji: string; tip: string }[];
  trick: string;
}

export interface AisatsuItem {
  jp: string;
  romaji: string;
  meaning: string;
  situation: string;
}

export interface BasicNumberItem {
  num: string;
  jp: string;
  romaji: string;
  note?: string;
}

export interface DayItem {
  kanji: string;
  kana: string;
  romaji: string;
  meaning: string;
}

export type StageMissionTarget =
  | { kind: 'grammar'; bab?: number }
  | { kind: 'drills'; subTab: 'flashcard' | 'kanji' | 'henkan' | 'kotoba' | 'partikel' | 'angka' | 'susun'; fromBab?: number; toBab?: number }
  | { kind: 'voice'; fromBab: number; toBab: number }
  | { kind: 'chat'; fromBab: number; toBab: number }
  | { kind: 'mensetsu' };

export interface StageMission {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  target: StageMissionTarget;
}

export interface DariAwalStageMeta {
  stage: number; // 1..8
  code: string;
  title: string;
  jp: string;
  levelTag: string;
  summary: string;
  examTitle?: string;
  examQuestionCount?: number;
  passPercent?: number;
  babRange?: [number, number];
  missions?: StageMission[];
}

export const KANA_ROW_META: { id: KanaRowId; label: string; hira: string; kata: string }[] = [
  { id: 'a', label: 'Baris A', hira: 'あ〜お', kata: 'ア〜オ' },
  { id: 'ka', label: 'Baris KA', hira: 'か〜こ', kata: 'カ〜コ' },
  { id: 'sa', label: 'Baris SA', hira: 'さ〜そ', kata: 'サ〜ソ' },
  { id: 'ta', label: 'Baris TA', hira: 'た〜と', kata: 'タ〜ト' },
  { id: 'na', label: 'Baris NA', hira: 'な〜の', kata: 'ナ〜ノ' },
  { id: 'ha', label: 'Baris HA', hira: 'は〜ほ', kata: 'ハ〜ホ' },
  { id: 'ma', label: 'Baris MA', hira: 'ま〜も', kata: 'マ〜モ' },
  { id: 'ya', label: 'Baris YA', hira: 'や〜よ', kata: 'ヤ〜ヨ' },
  { id: 'ra', label: 'Baris RA', hira: 'ら〜ろ', kata: 'ラ〜ロ' },
  { id: 'wa', label: 'Baris WA–N', hira: 'わ・を・ん', kata: 'ワ・ヲ・ン' },
];

export const HIRAGANA_BASIC: KanaEntry[] = [
  // Baris A
  { char: 'あ', romaji: 'a', row: 'a', pairChar: 'ア', mnemonic: 'Ada huruf "a" kecil melingkar di bagian bawah yang ditusuk salib — A untuk Apel!', exampleWord: { jp: 'あさ', romaji: 'asa', meaning: 'pagi' } },
  { char: 'い', romaji: 'i', row: 'a', pairChar: 'イ', mnemonic: 'Seperti dua ekor ikan / belut berdampingan mirip dua huruf "i" — I untuk Ikan!', exampleWord: { jp: 'いぬ', romaji: 'inu', meaning: 'anjing' } },
  { char: 'う', romaji: 'u', row: 'a', pairChar: 'ウ', mnemonic: 'Seperti telinga yang melengkung + ulat di atasnya, bunyi "Uuu!"', exampleWord: { jp: 'うみ', romaji: 'umi', meaning: 'laut' } },
  { char: 'え', romaji: 'e', row: 'a', pairChar: 'エ', mnemonic: 'Mirip burung eksotis berjambul sedang mengepakkan sayap — E untuk Eksotis!', exampleWord: { jp: 'えき', romaji: 'eki', meaning: 'stasiun' } },
  { char: 'お', romaji: 'o', row: 'a', pairChar: 'オ', mnemonic: 'Mirip huruf "o" besar di bawah + bola golf kecil melayang di kanan atas — "O, masuk lubang!"', exampleWord: { jp: 'おちゃ', romaji: 'ocha', meaning: 'teh hijau' } },

  // Baris KA
  { char: 'か', romaji: 'ka', row: 'ka', pairChar: 'カ', mnemonic: 'Seperti bilah pisau memotong kayu + percikan kecil di kanan — KA untuk Kayu/Kapak!', exampleWord: { jp: 'かさ', romaji: 'kasa', meaning: 'payung' } },
  { char: 'き', romaji: 'ki', row: 'ka', pairChar: 'キ', mnemonic: 'Persis kunci ("Key") bergerigi dua di atas dan lubang melengkung di bawah — KI!', exampleWord: { jp: 'きた', romaji: 'kita', meaning: 'utara' } },
  { char: 'く', romaji: 'ku', row: 'ka', pairChar: 'ク', mnemonic: 'Bentuk paruh burung Kuku yang terbuka ke kanan (<) — KU!', exampleWord: { jp: 'くつ', romaji: 'kutsu', meaning: 'sepatu' } },
  { char: 'け', romaji: 'ke', row: 'ka', pairChar: 'ケ', mnemonic: 'Seperti tong kayu ("Keg") di kiri dan kran penuang di kanan — KE!', exampleWord: { jp: 'けさ', romaji: 'kesa', meaning: 'tadi pagi' } },
  { char: 'こ', romaji: 'ko', row: 'ka', pairChar: 'コ', mnemonic: 'Dua garis melengkung atas-bawah seperti dua ekor ikan Koi berenang sejajar — KO!', exampleWord: { jp: 'こえ', romaji: 'koe', meaning: 'suara' } },

  // Baris SA
  { char: 'さ', romaji: 'sa', row: 'sa', pairChar: 'サ', mnemonic: 'Mirip き (ki) tapi cuma punya 1 garis palang, seperti wajah tersenyum "SA-bar".', exampleWord: { jp: 'さかな', romaji: 'sakana', meaning: 'ikan' } },
  { char: 'し', romaji: 'shi', row: 'sa', pairChar: 'シ', mnemonic: 'Seperti mata kail pancing ("fi-SHI-ng") melengkung ke atas — SHI!', exampleWord: { jp: 'しろ', romaji: 'shiro', meaning: 'putih' } },
  { char: 'す', romaji: 'su', row: 'sa', pairChar: 'ス', mnemonic: 'Tali ayunan ("SU-wing") dengan simpul melingkar di tengah — SU!', exampleWord: { jp: 'すし', romaji: 'sushi', meaning: 'sushi' } },
  { char: 'せ', romaji: 'se', row: 'sa', pairChar: 'セ', mnemonic: 'Seperti tangan sedang bersalaman atau seseorang duduk bersila — SE!', exampleWord: { jp: 'せかい', romaji: 'sekai', meaning: 'dunia' } },
  { char: 'そ', romaji: 'so', row: 'sa', pairChar: 'ソ', mnemonic: 'Zig-zag jahitan ("SO-w" / menjahit) di atas lalu melengkung halus ke bawah — SO!', exampleWord: { jp: 'そら', romaji: 'sora', meaning: 'langit' } },

  // Baris TA
  { char: 'た', romaji: 'ta', row: 'ta', pairChar: 'タ', mnemonic: 'Sisi kiri mirip huruf "t" dan sisi kanan mirip "co" → baca "TA-co"!', exampleWord: { jp: 'たべる', romaji: 'taberu', meaning: 'makan' } },
  { char: 'ち', romaji: 'chi', row: 'ta', pairChar: 'チ', mnemonic: 'Persis angka 5! Ingat: "5 jari = CHI-s (cheese)!"', exampleWord: { jp: 'ちず', romaji: 'chizu', meaning: 'peta' } },
  { char: 'つ', romaji: 'tsu', row: 'ta', pairChar: 'ツ', mnemonic: 'Lengkungan ombak besar TSUnami yang menggulung ke bawah — TSU!', exampleWord: { jp: 'つき', romaji: 'tsuki', meaning: 'bulan' } },
  { char: 'て', romaji: 'te', row: 'ta', pairChar: 'テ', mnemonic: 'Bentuk telapak tangan melengkung (dalam bahasa Jepang tangan = "te")!', exampleWord: { jp: 'てがみ', romaji: 'tegami', meaning: 'surat' } },
  { char: 'と', romaji: 'to', row: 'ta', pairChar: 'ト', mnemonic: 'Seperti jari kaki ("TO-e") yang tertusuk duri miring — TO!', exampleWord: { jp: 'とけい', romaji: 'tokei', meaning: 'jam' } },

  // Baris NA
  { char: 'な', romaji: 'na', row: 'na', pairChar: 'ナ', mnemonic: 'Salib di kiri + simpul pita di kanan — orang sedang berlutut berdoa ("NA-maste").', exampleWord: { jp: 'なつ', romaji: 'natsu', meaning: 'musim panas' } },
  { char: 'に', romaji: 'ni', row: 'na', pairChar: 'ニ', mnemonic: 'Garis tegak di kiri + 2 garis di kanan, persis tempurung lutut ("NI / knee")!', exampleWord: { jp: 'にく', romaji: 'niku', meaning: 'daging' } },
  { char: 'ぬ', romaji: 'nu', row: 'na', pairChar: 'ヌ', mnemonic: 'Mirip sumpit menjepit mie ("NU-dles") yang melilit dengan buntut melingkar!', exampleWord: { jp: 'ぬの', romaji: 'nuno', meaning: 'kain' } },
  { char: 'ね', romaji: 'ne', row: 'na', pairChar: 'ネ', mnemonic: 'Kucing ("NE-ko") duduk di samping tiang dengan ekor melingkar di ujung kanan.', exampleWord: { jp: 'ねこ', romaji: 'neko', meaning: 'kucing' } },
  { char: 'の', romaji: 'no', row: 'na', pairChar: 'ノ', mnemonic: 'Lingkaran tanda larangan "NO!" sekali tarikan melingkar — paling gampang diingat!', exampleWord: { jp: 'のむ', romaji: 'nomu', meaning: 'minum' } },

  // Baris HA
  { char: 'は', romaji: 'ha', row: 'ha', pairChar: 'ハ', mnemonic: 'Garis kiri + huruf "h" kecil berekor simpul di kanan — "HA-ha" tertawa! (Sebagai partikel dibaca "wa")', exampleWord: { jp: 'はな', romaji: 'hana', meaning: 'bunga / hidung' } },
  { char: 'ひ', romaji: 'hi', row: 'ha', pairChar: 'ヒ', mnemonic: 'Mulut lebar tersenyum menyeringai "HI-hi-hi!"', exampleWord: { jp: 'ひと', romaji: 'hito', meaning: 'orang' } },
  { char: 'ふ', romaji: 'fu', row: 'ha', pairChar: 'フ', mnemonic: 'Puncak Gunung FUji di tengah dengan awan di kiri-kanannya — FU!', exampleWord: { jp: 'ふゆ', romaji: 'fuyu', meaning: 'musim dingin' } },
  { char: 'へ', romaji: 'he', row: 'ha', pairChar: 'ヘ', mnemonic: 'Bentuk gunung/bukit sederhana yang naik lalu turun — "HE-bat, naik puncak!" (Partikel dibaca "e")', exampleWord: { jp: 'へや', romaji: 'heya', meaning: 'kamar' } },
  { char: 'ほ', romaji: 'ho', row: 'ha', pairChar: 'ホ', mnemonic: 'Mirip は (ha) tapi memakai topi 2 garis di kanan — Sinterklas ketawa "HO-ho-ho!"', exampleWord: { jp: 'ほん', romaji: 'hon', meaning: 'buku' } },

  // Baris MA
  { char: 'ま', romaji: 'ma', row: 'ma', pairChar: 'マ', mnemonic: 'Tiang layar kapal dengan dua palang + simpul — "MA-ma" sedang menjahit!', exampleWord: { jp: 'まち', romaji: 'machi', meaning: 'kota' } },
  { char: 'み', romaji: 'mi', row: 'ma', pairChar: 'ミ', mnemonic: 'Persis angka "21" yang disambung! Ingat: "Umur 21 = MI-lenial!"', exampleWord: { jp: 'みず', romaji: 'mizu', meaning: 'air' } },
  { char: 'む', romaji: 'mu', row: 'ma', pairChar: 'ム', mnemonic: 'Wajah sapi melengkung dengan tanduk kecil — sapi bersuara "MUUU!"', exampleWord: { jp: 'むし', romaji: 'mushi', meaning: 'serangga' } },
  { char: 'め', romaji: 'me', row: 'ma', pairChar: 'メ', mnemonic: 'Mirip ぬ (nu) tanpa ekor simpul di ujung — bentuk bola mata (mata = "ME")!', exampleWord: { jp: 'めがね', romaji: 'megane', meaning: 'kacamata' } },
  { char: 'も', romaji: 'mo', row: 'ma', pairChar: 'モ', mnemonic: 'Kail pancing し (shi) dengan 2 cacing umpan agar dapat ikan lebih banyak ("MO-re")!', exampleWord: { jp: 'もり', romaji: 'mori', meaning: 'hutan' } },

  // Baris YA
  { char: 'や', romaji: 'ya', row: 'ya', pairChar: 'ヤ', mnemonic: 'Kepala kerbau "YAk" bertanduk dengan garis melengkung besar — YA!', exampleWord: { jp: 'やま', romaji: 'yama', meaning: 'gunung' } },
  { char: 'ゆ', romaji: 'yu', row: 'ya', pairChar: 'ユ', mnemonic: 'Bentuk ikan berenang ke kiri dengan sirip ekor — simbol pemandian air panas ("YU")!', exampleWord: { jp: 'ゆき', romaji: 'yuki', meaning: 'salju' } },
  { char: 'よ', romaji: 'yo', row: 'ya', pairChar: 'ヨ', mnemonic: 'Seperti mainan YO-yo yang tergantung lurus di ujung tali — YO!', exampleWord: { jp: 'よる', romaji: 'yoru', meaning: 'malam' } },

  // Baris RA
  { char: 'ら', romaji: 'ra', row: 'ra', pairChar: 'ラ', mnemonic: 'Mirip angka 5 yang melengkung ke depan seperti kelinci ("RA-bbit") melompat!', exampleWord: { jp: 'らいねん', romaji: 'rainen', meaning: 'tahun depan' } },
  { char: 'り', romaji: 'ri', row: 'ra', pairChar: 'リ', mnemonic: 'Dua batang alang-alang / pita sungai ("RI-ver") berdiri berdampingan — RI!', exampleWord: { jp: 'りんご', romaji: 'ringo', meaning: 'apel' } },
  { char: 'る', romaji: 'ru', row: 'ra', pairChar: 'ル', mnemonic: 'Angka 3 yang memegang batu permata "RU-by" bulat di ekornya — RU!', exampleWord: { jp: 'るす', romaji: 'rusu', meaning: 'tidak di rumah' } },
  { char: 'れ', romaji: 're', row: 'ra', pairChar: 'レ', mnemonic: 'Mirip ね (ne), tapi ekornya tidak melingkar — justru melambai santai ("RE-lax")!', exampleWord: { jp: 'れきし', romaji: 'rekishi', meaning: 'sejarah' } },
  { char: 'ろ', romaji: 'ro', row: 'ra', pairChar: 'ロ', mnemonic: 'Mirip る (ru) tapi permata bulatnya dicuri ("RO-bbed"), tinggal angka 3 polos — RO!', exampleWord: { jp: 'ろく', romaji: 'roku', meaning: 'enam (6)' } },

  // Baris WA-WO-N
  { char: 'わ', romaji: 'wa', row: 'wa', pairChar: 'ワ', mnemonic: 'Mirip ね dan れ, tapi perut kanannya membulat besar seperti angsa ("sWAn") — WA!', exampleWord: { jp: 'わたし', romaji: 'watashi', meaning: 'saya' } },
  { char: 'を', romaji: 'o (wo)', row: 'wa', pairChar: 'ヲ', mnemonic: 'Orang melompati rintangan sambil teriak "WOOOW!" — dipakai khusus sebagai partikel objek (dibaca "o").', exampleWord: { jp: 'みずをのむ', romaji: 'mizu o nomu', meaning: 'minum air' } },
  { char: 'ん', romaji: 'n', row: 'wa', pairChar: 'ン', mnemonic: 'Persis huruf "n" miring tulisan tangan sambung — satu-satunya konsonan berdiri sendiri!', exampleWord: { jp: 'にほん', romaji: 'nihon', meaning: 'Jepang' } },
];

export const HIRAGANA_DAKUTEN: KanaComboEntry[] = [
  { char: 'が', romaji: 'ga', baseHint: 'か + ゛' }, { char: 'ぎ', romaji: 'gi', baseHint: 'き + ゛' }, { char: 'ぐ', romaji: 'gu', baseHint: 'く + ゛' }, { char: 'げ', romaji: 'ge', baseHint: 'け + ゛' }, { char: 'ご', romaji: 'go', baseHint: 'こ + ゛' },
  { char: 'ざ', romaji: 'za', baseHint: 'さ + ゛' }, { char: 'じ', romaji: 'ji', baseHint: 'し + ゛' }, { char: 'ず', romaji: 'zu', baseHint: 'す + ゛' }, { char: 'ぜ', romaji: 'ze', baseHint: 'せ + ゛' }, { char: 'ぞ', romaji: 'zo', baseHint: 'そ + ゛' },
  { char: 'だ', romaji: 'da', baseHint: 'た + ゛' }, { char: 'ぢ', romaji: 'ji (di)', baseHint: 'ち + ゛' }, { char: 'づ', romaji: 'zu (du)', baseHint: 'つ + ゛' }, { char: 'で', romaji: 'de', baseHint: 'て + ゛' }, { char: 'ど', romaji: 'do', baseHint: 'と + ゛' },
  { char: 'ば', romaji: 'ba', baseHint: 'は + ゛' }, { char: 'び', romaji: 'bi', baseHint: 'ひ + ゛' }, { char: 'ぶ', romaji: 'bu', baseHint: 'ふ + ゛' }, { char: 'べ', romaji: 'be', baseHint: 'へ + ゛' }, { char: 'ぼ', romaji: 'bo', baseHint: 'ほ + ゛' },
  { char: 'ぱ', romaji: 'pa', baseHint: 'は + ゜' }, { char: 'ぴ', romaji: 'pi', baseHint: 'ひ + ゜' }, { char: 'ぷ', romaji: 'pu', baseHint: 'ふ + ゜' }, { char: 'ぺ', romaji: 'pe', baseHint: 'へ + ゜' }, { char: 'ぽ', romaji: 'po', baseHint: 'ほ + ゜' },
];

export const HIRAGANA_YOON: KanaComboEntry[] = [
  { char: 'きゃ', romaji: 'kya', baseHint: 'き + ゃ' }, { char: 'きゅ', romaji: 'kyu', baseHint: 'き + ゅ' }, { char: 'きょ', romaji: 'kyo', baseHint: 'き + ょ' },
  { char: 'しゃ', romaji: 'sha', baseHint: 'し + ゃ' }, { char: 'しゅ', romaji: 'shu', baseHint: 'し + ゅ' }, { char: 'しょ', romaji: 'sho', baseHint: 'し + ょ' },
  { char: 'ちゃ', romaji: 'cha', baseHint: 'ち + ゃ' }, { char: 'ちゅ', romaji: 'chu', baseHint: 'ち + ゅ' }, { char: 'ちょ', romaji: 'cho', baseHint: 'ち + ょ' },
  { char: 'にゃ', romaji: 'nya', baseHint: 'に + ゃ' }, { char: 'にゅ', romaji: 'nyu', baseHint: 'に + ゅ' }, { char: 'にょ', romaji: 'nyo', baseHint: 'に + ょ' },
  { char: 'ひゃ', romaji: 'hya', baseHint: 'ひ + ゃ' }, { char: 'ひゅ', romaji: 'hyu', baseHint: 'ひ + ゅ' }, { char: 'ひょ', romaji: 'hyo', baseHint: 'ひ + ょ' },
  { char: 'みゃ', romaji: 'mya', baseHint: 'み + ゃ' }, { char: 'みゅ', romaji: 'myu', baseHint: 'み + ゅ' }, { char: 'みょ', romaji: 'myo', baseHint: 'み + ょ' },
  { char: 'りゃ', romaji: 'rya', baseHint: 'り + ゃ' }, { char: 'りゅ', romaji: 'ryu', baseHint: 'り + ゅ' }, { char: 'りょ', romaji: 'ryo', baseHint: 'り + ょ' },
  { char: 'ぎゃ', romaji: 'gya', baseHint: 'ぎ + ゃ' }, { char: 'ぎゅ', romaji: 'gyu', baseHint: 'ぎ + ゅ' }, { char: 'ぎょ', romaji: 'gyo', baseHint: 'ぎ + ょ' },
  { char: 'じゃ', romaji: 'ja', baseHint: 'じ + ゃ' }, { char: 'じゅ', romaji: 'ju', baseHint: 'じ + ゅ' }, { char: 'じょ', romaji: 'jo', baseHint: 'じ + ょ' },
  { char: 'びゃ', romaji: 'bya', baseHint: 'び + ゃ' }, { char: 'びゅ', romaji: 'byu', baseHint: 'び + ゅ' }, { char: 'びょ', romaji: 'byo', baseHint: 'び + ょ' },
  { char: 'ぴゃ', romaji: 'pya', baseHint: 'ぴ + ゃ' }, { char: 'ぴゅ', romaji: 'pyu', baseHint: 'ぴ + ゅ' }, { char: 'ぴょ', romaji: 'pyo', baseHint: 'ぴ + ょ' },
];

export const KATAKANA_BASIC: KanaEntry[] = [
  // Baris A
  { char: 'ア', romaji: 'a', row: 'a', pairChar: 'あ', mnemonic: 'Mirip mata kapak ("Axe") atau huruf "A" miring — A!', exampleWord: { jp: 'アイス', romaji: 'aisu', meaning: 'es krim' } },
  { char: 'イ', romaji: 'i', row: 'a', pairChar: 'い', mnemonic: 'Seperti papan lukis ("Easel") miring — I!', exampleWord: { jp: 'インドネシア', romaji: 'indoneshia', meaning: 'Indonesia' } },
  { char: 'ウ', romaji: 'u', row: 'a', pairChar: 'う', mnemonic: 'Versi bersudut tajam dari Hiragana う (u) dengan atap rapi.', exampleWord: { jp: 'ウサギ', romaji: 'usagi', meaning: 'kelinci' } },
  { char: 'エ', romaji: 'e', row: 'a', pairChar: 'え', mnemonic: 'Persis huruf kapital "I" besar / pintu lift ("Elevator") — E!', exampleWord: { jp: 'エレベーター', romaji: 'erebeetaa', meaning: 'lift' } },
  { char: 'オ', romaji: 'o', row: 'a', pairChar: 'お', mnemonic: 'Seperti penyanyi "O-pera" berdiri tegak sambil membuka tangan!', exampleWord: { jp: 'オレンジ', romaji: 'orenji', meaning: 'jeruk' } },

  // Baris KA
  { char: 'カ', romaji: 'ka', row: 'ka', pairChar: 'か', mnemonic: 'Persis Hiragana か (ka), hanya lebih tajam dan tanpa titik kecil di kanan!', exampleWord: { jp: 'カメラ', romaji: 'kamera', meaning: 'kamera' } },
  { char: 'キ', romaji: 'ki', row: 'ka', pairChar: 'き', mnemonic: 'Bagian atas dari kunci ("Key") Hiragana き — dua gigi sejajar — KI!', exampleWord: { jp: 'キロ', romaji: 'kiro', meaning: 'kilogram / km' } },
  { char: 'ク', romaji: 'ku', row: 'ka', pairChar: 'く', mnemonic: 'Paruh elang / topi koki ("KU-k") yang melengkung tajam ke kiri bawah.', exampleWord: { jp: 'クラス', romaji: 'kurasu', meaning: 'kelas' } },
  { char: 'ケ', romaji: 'ke', row: 'ka', pairChar: 'け', mnemonic: 'Bentuk huruf "K" besar yang sedikit miring — KE!', exampleWord: { jp: 'ケーキ', romaji: 'keeki', meaning: 'kue / cake' } },
  { char: 'コ', romaji: 'ko', row: 'ka', pairChar: 'こ', mnemonic: 'Dua sudut siku membentuk "KO-tak" terbuka di sisi kiri — KO!', exampleWord: { jp: 'コーヒー', romaji: 'koohii', meaning: 'kopi' } },

  // Baris SA
  { char: 'サ', romaji: 'sa', row: 'sa', pairChar: 'さ', mnemonic: 'Tiga garis seperti pelana kuda ("SA-ddle") atau pagar rumput — SA!', exampleWord: { jp: 'サラダ', romaji: 'sarada', meaning: 'salad' } },
  { char: 'シ', romaji: 'shi', row: 'sa', pairChar: 'し', mnemonic: 'Wajah tersenyum melihat ke SAMPING (2 titik disusun vertikal, garis ditarik dari bawah ke atas!).', exampleWord: { jp: 'シャツ', romaji: 'shatsu', meaning: 'kemeja' } },
  { char: 'ス', romaji: 'su', row: 'sa', pairChar: 'す', mnemonic: 'Seperti orang berlari kencang ("SU-per cepat") dengan dua kaki melangkah!', exampleWord: { jp: 'スマホ', romaji: 'sumaho', meaning: 'smartphone' } },
  { char: 'セ', romaji: 'se', row: 'sa', pairChar: 'せ', mnemonic: 'Versi bersudut rapi dari Hiragana せ (se) — gampang banget dicocokkan!', exampleWord: { jp: 'セーター', romaji: 'seetaa', meaning: 'sweater' } },
  { char: 'ソ', romaji: 'so', row: 'sa', pairChar: 'そ', mnemonic: '1 titik di kiri atas + garis panjang turun dari ATAS ke kiri bawah — awas tertukar dengan ン (n)!', exampleWord: { jp: 'ソファ', romaji: 'sofa', meaning: 'sofa' } },

  // Baris TA
  { char: 'タ', romaji: 'ta', row: 'ta', pairChar: 'た', mnemonic: 'Seperti ク (ku) tapi ada tanda garis kecil di perutnya — "TA-nda" di dalam!', exampleWord: { jp: 'タクシー', romaji: 'takushii', meaning: 'taksi' } },
  { char: 'チ', romaji: 'chi', row: 'ta', pairChar: 'ち', mnemonic: 'Seperti pemandu sorak ("CHI-rleader") merentangkan tangan di bawah atap.', exampleWord: { jp: 'チーズ', romaji: 'chiizu', meaning: 'keju' } },
  { char: 'ツ', romaji: 'tsu', row: 'ta', pairChar: 'つ', mnemonic: 'Wajah tersenyum melihat ke BAWAH (2 titik sejajar horizontal di atas, garis panjang turun dari ATAS!).', exampleWord: { jp: 'ツアー', romaji: 'tsuaa', meaning: 'tur wisata' } },
  { char: 'テ', romaji: 'te', row: 'ta', pairChar: 'て', mnemonic: 'Tiang telepon ("TE-lepon") berbentuk huruf T bertingkat dua!', exampleWord: { jp: 'テレビ', romaji: 'terebi', meaning: 'televisi' } },
  { char: 'ト', romaji: 'to', row: 'ta', pairChar: 'と', mnemonic: 'Tiang "TO-tem" berdiri tegak dengan satu cabang kecil di kanan!', exampleWord: { jp: 'トイレ', romaji: 'toire', meaning: 'toilet' } },

  // Baris NA
  { char: 'ナ', romaji: 'na', row: 'na', pairChar: 'な', mnemonic: 'Persis tanda tambah (+) yang kaki bawahnya melengkung ke kiri — "NA-ik tanda plus".', exampleWord: { jp: 'ナイフ', romaji: 'naifu', meaning: 'pisau' } },
  { char: 'ニ', romaji: 'ni', row: 'na', pairChar: 'に', mnemonic: 'Persis Kanji angka dua (二 = "NI") — dua garis sejajar paling simpel!', exampleWord: { jp: 'ニュース', romaji: 'nyuusu', meaning: 'berita' } },
  { char: 'ヌ', romaji: 'nu', row: 'na', pairChar: 'ぬ', mnemonic: 'Seperti ス (su) dengan garis menyilang di kaki kanan — sumpit menyilang ambil mie ("NU-dles")!', exampleWord: { jp: 'ヌードル', romaji: 'nuudoru', meaning: 'mie' } },
  { char: 'ネ', romaji: 'ne', row: 'na', pairChar: 'ね', mnemonic: 'Seperti sarang burung ("NE-st") bertengger di atas cabang pohon!', exampleWord: { jp: 'ネクタイ', romaji: 'nekutai', meaning: 'dasi' } },
  { char: 'ノ', romaji: 'no', row: 'na', pairChar: 'の', mnemonic: 'Satu garis miring menyilang seperti garis coret tanda "NO" — cuma 1 goresan!', exampleWord: { jp: 'ノート', romaji: 'nooto', meaning: 'buku catatan' } },

  // Baris HA
  { char: 'ハ', romaji: 'ha', row: 'ha', pairChar: 'は', mnemonic: 'Seperti atap rumah atau angka delapan Kanji (八 = "HA-chi") — HA!', exampleWord: { jp: 'ハンバーガー', romaji: 'hanbaagaa', meaning: 'hamburger' } },
  { char: 'ヒ', romaji: 'hi', row: 'ha', pairChar: 'ひ', mnemonic: 'Bentuk tumit sepatu ("HI-l / heel") atau orang duduk menyandar!', exampleWord: { jp: 'ヒント', romaji: 'hinto', meaning: 'petunjuk' } },
  { char: 'フ', romaji: 'fu', row: 'ha', pairChar: 'ふ', mnemonic: 'Seperti angka 7 melengkung atau paruh burung hantu "FU-kurou".', exampleWord: { jp: 'フォーク', romaji: 'fooku', meaning: 'garpu' } },
  { char: 'ヘ', romaji: 'he', row: 'ha', pairChar: 'へ', mnemonic: 'SAMA PERSIS dengan Hiragana へ (he)! Gratis hafal 1 huruf!', exampleWord: { jp: 'ヘルメット', romaji: 'herumetto', meaning: 'helm' } },
  { char: 'ホ', romaji: 'ho', row: 'ha', pairChar: 'ほ', mnemonic: 'Salib suci ("HO-ly cross") dengan dua kaki penyangga di kiri dan kanan!', exampleWord: { jp: 'ホテル', romaji: 'hoteru', meaning: 'hotel' } },

  // Baris MA
  { char: 'マ', romaji: 'ma', row: 'ma', pairChar: 'ま', mnemonic: 'Atap sudut tajam seperti sudut segitiga "MA-tematika" dengan titik di bawah.', exampleWord: { jp: 'マスク', romaji: 'masuku', meaning: 'masker' } },
  { char: 'ミ', romaji: 'mi', row: 'ma', pairChar: 'み', mnemonic: 'Tiga garis miring sejajar seperti kumis kucing ("MI-eow")!', exampleWord: { jp: 'ミルク', romaji: 'miruku', meaning: 'susu' } },
  { char: 'ム', romaji: 'mu', row: 'ma', pairChar: 'む', mnemonic: 'Segitiga moncong sapi + titik — sapi bersuara "MUUU!"', exampleWord: { jp: 'ムード', romaji: 'muudo', meaning: 'suasana / mood' } },
  { char: 'メ', romaji: 'me', row: 'ma', pairChar: 'め', mnemonic: 'Tanda silang "X" di mata bajak laut — mata = "ME"!', exampleWord: { jp: 'メニュー', romaji: 'menyuu', meaning: 'menu' } },
  { char: 'モ', romaji: 'mo', row: 'ma', pairChar: 'も', mnemonic: 'Versi kotak bersudut dari Hiragana も (mo) — dua garis di atas, kait di bawah.', exampleWord: { jp: 'モニター', romaji: 'monitaa', meaning: 'monitor' } },

  // Baris YA
  { char: 'ヤ', romaji: 'ya', row: 'ya', pairChar: 'や', mnemonic: 'Versi tajam dan simpel dari Hiragana や (ya) tanpa titik kecil.', exampleWord: { jp: 'ヤクルト', romaji: 'yakuruto', meaning: 'Yakult' } },
  { char: 'ユ', romaji: 'yu', row: 'ya', pairChar: 'ゆ', mnemonic: 'Persis angka "1" dengan dasar datar — seperti periskop kapal selam "U-boat" (YU)!', exampleWord: { jp: 'ユニフォーム', romaji: 'yunifoomu', meaning: 'seragam' } },
  { char: 'ヨ', romaji: 'yo', row: 'ya', pairChar: 'よ', mnemonic: 'Huruf "E" menghadap ke kiri! Ingat: "E terbalik = YO!"', exampleWord: { jp: 'ヨーグルト', romaji: 'yooguruto', meaning: 'yogurt' } },

  // Baris RA
  { char: 'ラ', romaji: 'ra', row: 'ra', pairChar: 'ら', mnemonic: 'Seperti kursi goyang ("RA-cking chair") dengan garis pendek di atasnya.', exampleWord: { jp: 'ラーメン', romaji: 'raamen', meaning: 'ramen' } },
  { char: 'リ', romaji: 'ri', row: 'ra', pairChar: 'り', mnemonic: 'Hampir identik dengan Hiragana り (ri) — dua garis sungai ("RI-ver")!', exampleWord: { jp: 'リモコン', romaji: 'rimokon', meaning: 'remote control' } },
  { char: 'ル', romaji: 'ru', row: 'ra', pairChar: 'る', mnemonic: 'Dua akar pohon ("RU-t / root") mencabang ke kiri dan ke kanan!', exampleWord: { jp: 'ルール', romaji: 'ruuru', meaning: 'aturan / rule' } },
  { char: 'レ', romaji: 're', row: 'ra', pairChar: 'れ', mnemonic: 'Bentuk pisau silet ("RE-zor / razor") tajam melengkung ke kanan atas!', exampleWord: { jp: 'レストラン', romaji: 'resutoran', meaning: 'restoran' } },
  { char: 'ロ', romaji: 'ro', row: 'ra', pairChar: 'ろ', mnemonic: 'Kotak persegi sempurna seperti kepala "RO-bot" — RO!', exampleWord: { jp: 'ロボット', romaji: 'robotto', meaning: 'robot' } },

  // Baris WA-WO-N
  { char: 'ワ', romaji: 'wa', row: 'wa', pairChar: 'わ', mnemonic: 'Gelas anggur ("WA-in / wine") tanpa tangkai — mirip ウ tapi tanpa titik atap!', exampleWord: { jp: 'ワイン', romaji: 'wain', meaning: 'anggur / wine' } },
  { char: 'ヲ', romaji: 'o (wo)', row: 'wa', pairChar: 'を', mnemonic: 'Mirip コ dengan garis tengah tembus ke bawah — sangat jarang dipakai, dibaca "o".', exampleWord: { jp: 'カメラヲミル', romaji: 'kamera o miru', meaning: 'melihat kamera (gaya lama)' } },
  { char: 'ン', romaji: 'n', row: 'wa', pairChar: 'ん', mnemonic: '1 titik + garis panjang ditarik DARI BAWAH KE ATAS melihat ke samping (kebalikan ソ)!', exampleWord: { jp: 'コンビニ', romaji: 'konbini', meaning: 'minimarket' } },
];

export const KATAKANA_DAKUTEN: KanaComboEntry[] = [
  { char: 'ガ', romaji: 'ga', baseHint: 'カ + ゛' }, { char: 'ギ', romaji: 'gi', baseHint: 'キ + ゛' }, { char: 'グ', romaji: 'gu', baseHint: 'ク + ゛' }, { char: 'ゲ', romaji: 'ge', baseHint: 'ケ + ゛' }, { char: 'ゴ', romaji: 'go', baseHint: 'コ + ゛' },
  { char: 'ザ', romaji: 'za', baseHint: 'サ + ゛' }, { char: 'ジ', romaji: 'ji', baseHint: 'シ + ゛' }, { char: 'ズ', romaji: 'zu', baseHint: 'ス + ゛' }, { char: 'ゼ', romaji: 'ze', baseHint: 'セ + ゛' }, { char: 'ゾ', romaji: 'zo', baseHint: 'ソ + ゛' },
  { char: 'ダ', romaji: 'da', baseHint: 'タ + ゛' }, { char: 'ヂ', romaji: 'ji', baseHint: 'チ + ゛' }, { char: 'ヅ', romaji: 'zu', baseHint: 'ツ + ゛' }, { char: 'デ', romaji: 'de', baseHint: 'テ + ゛' }, { char: 'ド', romaji: 'do', baseHint: 'ト + ゛' },
  { char: 'バ', romaji: 'ba', baseHint: 'ハ + ゛' }, { char: 'ビ', romaji: 'bi', baseHint: 'ヒ + ゛' }, { char: 'ブ', romaji: 'bu', baseHint: 'フ + ゛' }, { char: 'ベ', romaji: 'be', baseHint: 'ヘ + ゛' }, { char: 'ボ', romaji: 'bo', baseHint: 'ホ + ゛' },
  { char: 'パ', romaji: 'pa', baseHint: 'ハ + ゜' }, { char: 'ピ', romaji: 'pi', baseHint: 'ヒ + ゜' }, { char: 'プ', romaji: 'pu', baseHint: 'フ + ゜' }, { char: 'ペ', romaji: 'pe', baseHint: 'ヘ + ゜' }, { char: 'ポ', romaji: 'po', baseHint: 'ホ + ゜' },
];

export const KATAKANA_YOON: KanaComboEntry[] = [
  { char: 'キャ', romaji: 'kya', baseHint: 'キ + ャ' }, { char: 'キュ', romaji: 'kyu', baseHint: 'キ + ュ' }, { char: 'キョ', romaji: 'kyo', baseHint: 'キ + ョ' },
  { char: 'シャ', romaji: 'sha', baseHint: 'シ + ャ' }, { char: 'シュ', romaji: 'shu', baseHint: 'シ + ュ' }, { char: 'ショ', romaji: 'sho', baseHint: 'シ + ョ' },
  { char: 'チャ', romaji: 'cha', baseHint: 'チ + ャ' }, { char: 'チュ', romaji: 'chu', baseHint: 'チ + ュ' }, { char: 'チョ', romaji: 'cho', baseHint: 'チ + ョ' },
  { char: 'ジャ', romaji: 'ja', baseHint: 'ジ + ャ' }, { char: 'ジュ', romaji: 'ju', baseHint: 'ジ + ュ' }, { char: 'ジョ', romaji: 'jo', baseHint: 'ジ + ョ' },
  { char: 'ファ', romaji: 'fa', baseHint: 'フ + ァ' }, { char: 'フィ', romaji: 'fi', baseHint: 'フ + ィ' }, { char: 'フェ', romaji: 'fe', baseHint: 'フ + ェ' }, { char: 'フォ', romaji: 'fo', baseHint: 'フ + ォ' },
  { char: 'ティ', romaji: 'ti', baseHint: 'テ + ィ' }, { char: 'ディ', romaji: 'di', baseHint: 'デ + ィ' },
];

export const KATAKANA_LOOKALIKES: KatakanaLookalike[] = [
  {
    pair: [
      { char: 'シ', romaji: 'shi', tip: '2 titik bertumpuk VERTIKAL (kiri), garis besar tarik dari BAWAH ke atas ↗' },
      { char: 'ツ', romaji: 'tsu', tip: '2 titik sejajar HORIZONTAL (atas), garis besar tarik dari ATAS ke bawah ↙' },
    ],
    trick: 'Ingat arah Hiragananya: し (shi) melengkung ke SAMPING/ATAS, sedangkan つ (tsu) melengkung ke BAWAH!',
  },
  {
    pair: [
      { char: 'ン', romaji: 'n', tip: 'Titik lebih mendatar, garis besar tarik dari BAWAH ke atas ↗ (sekeluarga dengan シ)' },
      { char: 'ソ', romaji: 'so', tip: 'Titik lebih tegak, garis besar tarik dari ATAS ke bawah ↙ (sekeluarga dengan ツ)' },
    ],
    trick: 'Grup NAIK ↗ = シ (shi) & ン (n). Grup TURUN ↙ = ツ (tsu) & ソ (so)!',
  },
  {
    pair: [
      { char: 'ク', romaji: 'ku', tip: 'Polos tanpa coretan di tengah' },
      { char: 'タ', romaji: 'ta', tip: 'Ada garis kecil di dalam perut (TA-nda)' },
      { char: 'ケ', romaji: 'ke', tip: 'Garis atas rata menjorok ke kanan seperti huruf K' },
    ],
    trick: 'ク polos → tambah garis dalam jadi タ → buka garis atas jadi ケ.',
  },
  {
    pair: [
      { char: 'フ', romaji: 'fu', tip: 'Hanya 1 garis melengkung (tanpa tiang kiri)' },
      { char: 'ワ', romaji: 'wa', tip: 'Ada tiang kecil di kiri atas' },
      { char: 'ウ', romaji: 'u', tip: 'Ada tiang kiri + antena di tengah atas' },
    ],
    trick: 'フ (1 garis) → tambah kiri jadi ワ (2 garis) → tambah antena atas jadi ウ (3 garis).',
  },
];

export const AISATSU_LIST: AisatsuItem[] = [
  { jp: 'おはようございます', romaji: 'Ohayou gozaimasu', meaning: 'Selamat pagi (sopan)', situation: 'Pagi hari hingga sekitar jam 10.00' },
  { jp: 'こんにちは', romaji: 'Konnichiwa', meaning: 'Selamat siang / Halo', situation: 'Siang hari (partikel は dibaca "wa")' },
  { jp: 'こんばんは', romaji: 'Konbanwa', meaning: 'Selamat malam', situation: 'Saat bertemu di sore/malam hari' },
  { jp: 'おやすみなさい', romaji: 'Oyasuminasai', meaning: 'Selamat tidur / istirahat', situation: 'Sebelum tidur atau berpisah larut malam' },
  { jp: 'ありがとうございます', romaji: 'Arigatou gozaimasu', meaning: 'Terima kasih banyak', situation: 'Mengucapkan terima kasih dengan sopan' },
  { jp: 'どういたしまして', romaji: 'Dou itashimashite', meaning: 'Sama-sama', situation: 'Membalas ucapan terima kasih' },
  { jp: 'すみません', romaji: 'Sumimasen', meaning: 'Permisi / Maaf', situation: 'Memanggil pelayan, minta maaf ringan, atau terima kasih' },
  { jp: 'ごめんなさい', romaji: 'Gomen nasai', meaning: 'Maafkan saya', situation: 'Meminta maaf saat berbuat salah' },
  { jp: 'はじめまして', romaji: 'Hajimemashite', meaning: 'Salam kenal (pertama bertemu)', situation: 'Kalimat pembuka perkenalan diri' },
  { jp: 'よろしくおねがいします', romaji: 'Yoroshiku onegaishimasu', meaning: 'Mohon bimbingannya / Senang berkenalan', situation: 'Penutup wajib saat perkenalan diri atau mulai kerja' },
  { jp: 'いただきます', romaji: 'Itadakimasu', meaning: 'Selamat makan (terima kasih atas makanannya)', situation: 'Diucapkan sebelum mulai makan' },
  { jp: 'ごちそうさまでした', romaji: 'Gochisousama deshita', meaning: 'Terima kasih atas hidangannya', situation: 'Diucapkan setelah selesai makan' },
  { jp: 'いってきます', romaji: 'Ittekimasu', meaning: 'Saya berangkat dulu', situation: 'Saat keluar rumah/asrama' },
  { jp: 'いってらっしゃい', romaji: 'Itterasshai', meaning: 'Hati-hati di jalan', situation: 'Membalas orang yang berangkat' },
  { jp: 'ただいま', romaji: 'Tadaima', meaning: 'Saya pulang', situation: 'Saat tiba kembali di rumah' },
  { jp: 'おかえりなさい', romaji: 'Okaerinasai', meaning: 'Selamat datang kembali', situation: 'Menyambut orang yang baru pulang' },
];

export const BASIC_NUMBERS: BasicNumberItem[] = [
  { num: '0', jp: 'ゼロ / れい', romaji: 'zero / rei' },
  { num: '1', jp: 'いち', romaji: 'ichi' },
  { num: '2', jp: 'に', romaji: 'ni' },
  { num: '3', jp: 'さん', romaji: 'san' },
  { num: '4', jp: 'よん / し', romaji: 'yon / shi', note: 'Umumnya pakai よん (yon)' },
  { num: '5', jp: 'ご', romaji: 'go' },
  { num: '6', jp: 'ろく', romaji: 'roku' },
  { num: '7', jp: 'なな / しち', romaji: 'nana / shichi', note: 'Jam 7 wajib しちじ (shichiji)' },
  { num: '8', jp: 'はち', romaji: 'hachi' },
  { num: '9', jp: 'きゅう / く', romaji: 'kyuu / ku', note: 'Jam 9 wajib くじ (kuji)' },
  { num: '10', jp: 'じゅう', romaji: 'juu' },
  { num: '100', jp: 'ひゃく', romaji: 'hyaku', note: '300=さんびゃく, 600=ろっぴゃく, 800=はっぴゃく' },
  { num: '1.000', jp: 'せん', romaji: 'sen', note: '3.000=さんぜん, 8.000=はっせん' },
  { num: '10.000', jp: 'いちまん', romaji: 'ichiman', note: 'Wajib ada いち di depan まん!' },
];

export const DAYS_OF_WEEK: DayItem[] = [
  { kanji: '月曜日', kana: 'げつようび', romaji: 'getsuyoubi', meaning: 'Senin (Bulan)' },
  { kanji: '火曜日', kana: 'かようび', romaji: 'kayoubi', meaning: 'Selasa (Api)' },
  { kanji: '水曜日', kana: 'すいようび', romaji: 'suiyoubi', meaning: 'Rabu (Air)' },
  { kanji: '木曜日', kana: 'もくようび', romaji: 'mokuyoubi', meaning: 'Kamis (Pohon)' },
  { kanji: '金曜日', kana: 'きんようび', romaji: 'kinyoubi', meaning: 'Jumat (Emas)' },
  { kanji: '土曜日', kana: 'どようび', romaji: 'doyoubi', meaning: 'Sabtu (Tanah)' },
  { kanji: '日曜日', kana: 'にちようび', romaji: 'nichiyoubi', meaning: 'Minggu (Matahari)' },
];

export const HOURS_TRAPS: { label: string; kana: string; romaji: string; trap: boolean }[] = [
  { label: 'Jam 1', kana: 'いちじ', romaji: 'ichiji', trap: false },
  { label: 'Jam 4', kana: 'よじ', romaji: 'yoji', trap: true },
  { label: 'Jam 7', kana: 'しちじ', romaji: 'shichiji', trap: true },
  { label: 'Jam 9', kana: 'くじ', romaji: 'kuji', trap: true },
  { label: 'Jam 12', kana: 'じゅうにじ', romaji: 'juuniji', trap: false },
  { label: '30 menit', kana: 'はん', romaji: 'han', trap: false },
];

export const DARI_AWAL_STAGES: DariAwalStageMeta[] = [
  {
    stage: 1,
    code: 'TAHAP 1',
    title: 'Huruf Hiragana',
    jp: 'ひらがな',
    levelTag: 'Nol · 0-Kuota',
    summary:
      'Langkah paling pertama! Kuasai 46 huruf dasar Hiragana dengan jembatan keledai visual, audio Neural Jepang, papan tulis urutan goresan KanjiVG, serta Dakuten & Yoon.',
    examTitle: 'Ujian Naik Tahap 1: Hiragana',
    examQuestionCount: 10,
    passPercent: 80,
  },
  {
    stage: 2,
    code: 'TAHAP 2',
    title: 'Huruf Katakana',
    jp: 'カタカナ',
    levelTag: 'Nol · 0-Kuota',
    summary:
      'Kuasai 46 huruf Katakana untuk membaca kata serapan modern (kopi, minimarket, hotel, menu) + trik anti-tertukar huruf kembar シ vs ツ dan ソ vs ン.',
    examTitle: 'Ujian Naik Tahap 2: Katakana',
    examQuestionCount: 10,
    passPercent: 80,
  },
  {
    stage: 3,
    code: 'TAHAP 3',
    title: 'Salam, Perkenalan & Angka',
    jp: 'あいさつ・数字',
    levelTag: 'Pra-N5 · 0-Kuota',
    summary:
      'Hafal 16 salam wajib harian (Aisatsu), susun perkenalan diri (Jikoshoukai) versimu sendiri, serta kuasai angka, jam jebakan (4/7/9), dan nama hari.',
    examTitle: 'Ujian Naik Tahap 3: Salam & Angka',
    examQuestionCount: 10,
    passPercent: 80,
  },
  {
    stage: 4,
    code: 'TAHAP 4',
    title: 'N5 Awal: Minna Bab 1–10',
    jp: 'N5 基礎・前半',
    levelTag: 'JLPT N5',
    summary:
      'Masuk tata bahasa resmi! Kalimat です, penunjuk これ/それ/あれ, waktu & perpindahan (行きます/来ます), partikel dasar (は・を・に・で), serta kata sifat-i & na.',
    examTitle: 'Ujian Naik Tahap 4: Bab 1–10',
    examQuestionCount: 10,
    passPercent: 80,
    babRange: [1, 10],
    missions: [
      {
        id: 's4-story',
        title: 'Tonton Visual Story Bunpou Bab 1–10',
        subtitle: 'Pahami pola kalimat dengan animasi visual & narasi santai 0-kuota',
        badge: 'Bunpou Story',
        target: { kind: 'grammar', bab: 1 },
      },
      {
        id: 's4-srs',
        title: 'Hafalkan Kosakata Bab 1–10 (Flashcard SRS)',
        subtitle: 'Mulai sesi kartu bolak-balik ala Anki untuk mengunci memori',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'flashcard', fromBab: 1, toBab: 10 },
      },
      {
        id: 's4-partikel',
        title: 'Latihan Partikel Cloze (は・が・を・に・で)',
        subtitle: 'Uji ketepatan memilih partikel dasar dalam kalimat nyata',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'partikel', fromBab: 1, toBab: 10 },
      },
      {
        id: 's4-kaiwa',
        title: 'Praktik Ngomong Pertama di Studio Kaiwa',
        subtitle: 'Coba percakapan suara Push-to-Talk dengan rentang Bab 1–10',
        badge: 'Push-to-Talk',
        target: { kind: 'voice', fromBab: 1, toBab: 10 },
      },
    ],
  },
  {
    stage: 5,
    code: 'TAHAP 5',
    title: 'N5 Inti: Bab 11–20 (Bentuk-Te & Konjugasi)',
    jp: 'て形・ない形・辞書形',
    levelTag: 'JLPT N5',
    summary:
      'Jantung bahasa Jepang! Kuasai perubahan kata kerja: Bentuk-Te (Bab 14), Bentuk-Nai (Bab 17), Bentuk Kamus (Bab 18), dan Bentuk-Ta (Bab 19).',
    examTitle: 'Ujian Naik Tahap 5: Bab 11–20 & Henkan',
    examQuestionCount: 10,
    passPercent: 80,
    babRange: [11, 20],
    missions: [
      {
        id: 's5-story',
        title: 'Pelajari Pola Bentuk-Te, Nai & Kamus di Bunpou',
        subtitle: 'Buka panduan Bab 11–20 + tonton diagram 3 Golongan Bentuk-Te',
        badge: 'Bunpou Story',
        target: { kind: 'grammar', bab: 14 },
      },
      {
        id: 's5-henkan',
        title: 'Drill Konjugasi Henkan (Bentuk-Te / Nai / Ta)',
        subtitle: 'Latih refleks mengubah kata kerja G1/G2/G3 tanpa kuota API',
        badge: 'Wajib N5',
        target: { kind: 'drills', subTab: 'henkan', fromBab: 11, toBab: 20 },
      },
      {
        id: 's5-kotoba',
        title: 'Kuis Kotoba & Listening Bab 11–20',
        subtitle: 'Perkuat pendengaran kata kerja dan kata benda inti',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'kotoba', fromBab: 11, toBab: 20 },
      },
      {
        id: 's5-kaiwa',
        title: 'Simulasi Kaiwa Bab 11–20 (Permintaan & Izin)',
        subtitle: 'Latih kalimat ～てください, ～てもいいですか, dan ～たいです',
        badge: 'Push-to-Talk',
        target: { kind: 'voice', fromBab: 11, toBab: 20 },
      },
    ],
  },
  {
    stage: 6,
    code: 'TAHAP 6',
    title: 'Penutup N5: Minna Bab 21–25',
    jp: 'N5 総仕上げ',
    levelTag: 'Ujian N5',
    summary:
      'Sempurnakan level N5: Bentuk Biasa (Futsuukei), menyatakan pendapat (～と思います), kalimat modifikasi kata benda, serta pengandaian ～たら.',
    examTitle: 'Ujian Kelulusan N5 (Bab 1–25)',
    examQuestionCount: 12,
    passPercent: 80,
    babRange: [21, 25],
    missions: [
      {
        id: 's6-story',
        title: 'Tonton Visual Story Bunpou Bab 21–25',
        subtitle: 'Kuasai Bentuk Biasa (Futsuukei) dan pola ～とき / ～たら',
        badge: 'Bunpou Story',
        target: { kind: 'grammar', bab: 21 },
      },
      {
        id: 's6-kanji',
        title: 'Mulai Bank & Papan Tulis Kanji Dasar (#1–#150)',
        subtitle: 'Kenali Kanji N5 paling sering keluar + latihan goresan KanjiVG',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'kanji', fromBab: 1, toBab: 25 },
      },
      {
        id: 's6-srs',
        title: 'Review Flashcard SRS Menyeluruh Bab 1–25',
        subtitle: 'Sapu bersih kartu Due Today untuk mengunci kosakata N5',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'flashcard', fromBab: 1, toBab: 25 },
      },
      {
        id: 's6-chat',
        title: 'Chat Roleplay Skenario Harian (Pemula)',
        subtitle: 'Tulis balasan percakapan & dapatkan koreksi tata bahasa',
        badge: 'Roleplay',
        target: { kind: 'chat', fromBab: 1, toBab: 25 },
      },
    ],
  },
  {
    stage: 7,
    code: 'TAHAP 7',
    title: 'Level N4 & JFT-Basic A2: Bab 26–50 + 613 Kanji',
    jp: '中級 N4・漢字 613',
    levelTag: 'N4 / JFT-A2',
    summary:
      'Naik kelas ke standar kerja Jepang (Tokutei Ginou / JFT-Basic A2)! Potensial, Pasif, Kausatif, Ungkapan Sopan (Keigo), dan bank 613 Kanji JFT.',
    examTitle: 'Ujian Kelulusan N4 & Kanji JFT',
    examQuestionCount: 12,
    passPercent: 80,
    babRange: [26, 50],
    missions: [
      {
        id: 's7-story',
        title: 'Kuasai Bunpou N4 Bab 26–50 (Potensial, Pasif, Keigo)',
        subtitle: 'Pelajari pola kerja & percakapan natural tingkat menengah',
        badge: 'Bunpou Story',
        target: { kind: 'grammar', bab: 26 },
      },
      {
        id: 's7-kanji',
        title: 'Kuasai Daftar 613 Kanji JFT & Papan Tulis',
        subtitle: 'Latih bacaan & goresan seluruh 491 huruf unik Kanji JFT',
        badge: '613 Kanji',
        target: { kind: 'drills', subTab: 'kanji', fromBab: 26, toBab: 50 },
      },
      {
        id: 's7-henkan',
        title: 'Drill Henkan Lanjutan (Potensial, Pasif, Volisional)',
        subtitle: 'Kuasai 7 bentuk konjugasi kata kerja tanpa ragu',
        badge: '0-Kuota',
        target: { kind: 'drills', subTab: 'henkan', fromBab: 26, toBab: 50 },
      },
      {
        id: 's7-kaiwa',
        title: 'Studio Kaiwa N4 (Bab 26–50)',
        subtitle: 'Latih kelancaran menjawab spontan tanpa teks',
        badge: 'Push-to-Talk',
        target: { kind: 'voice', fromBab: 26, toBab: 50 },
      },
    ],
  },
  {
    stage: 8,
    code: 'TAHAP 8',
    title: 'Siap Kerja Jepang: Kaiwa & Mensetsu',
    jp: '面接・実践マスター',
    levelTag: 'Lulus Jalur!',
    summary:
      'Selamat! Fondasi Hiragana, Katakana, N5, N4, dan Kanji kamu sudah lengkap. Saatnya mematangkan kelancaran berbicara dan simulasi wawancara kerja Jepang (Mensetsu).',
    babRange: [1, 50],
    missions: [
      {
        id: 's8-mensetsu',
        title: 'Simulasi 50 Soal Wawancara Mensetsu',
        subtitle: 'Latih jawaban kerja Jepang dengan 3 gaya pewawancara (Ramah / Profesional / Tegas)',
        badge: 'Mensetsu',
        target: { kind: 'mensetsu' },
      },
      {
        id: 's8-chat',
        title: 'Chat Roleplay Skenario Dunia Kerja & Kehidupan',
        subtitle: 'Uji kesopanan (Keigo) dan struktur kalimat dalam situasi nyata',
        badge: 'Roleplay',
        target: { kind: 'chat', fromBab: 26, toBab: 50 },
      },
      {
        id: 's8-kaiwa',
        title: 'Studio Kaiwa Bebas Bab 1–50',
        subtitle: 'Ngobrol luwes dengan Sensei AI Push-to-Talk setiap hari',
        badge: 'Push-to-Talk',
        target: { kind: 'voice', fromBab: 1, toBab: 50 },
      },
    ],
  },
];

let cachedKanaStrokes: Record<string, string[]> | null = null;
let kanaStrokePromise: Promise<Record<string, string[]>> | null = null;

export function loadKanaStrokeMap(): Promise<Record<string, string[]>> {
  if (cachedKanaStrokes) return Promise.resolve(cachedKanaStrokes);
  if (kanaStrokePromise) return kanaStrokePromise;

  kanaStrokePromise = fetch('/kana-strokes.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((data: Record<string, string[]>) => {
      cachedKanaStrokes = data || {};
      return cachedKanaStrokes;
    })
    .catch(() => {
      kanaStrokePromise = null;
      return {};
    });

  return kanaStrokePromise;
}
