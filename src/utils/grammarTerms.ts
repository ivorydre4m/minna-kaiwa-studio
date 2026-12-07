import { stripFurigana } from '../components/FuriganaText';

/**
 * Converts English textbook grammar abbreviations (N1, N2, N, V-て, Adj-i, Adj-na)
 * into crystal-clear Indonesian abbreviations:
 *   KB1 / KB2 / KB  = Kata Benda
 *   KK              = Kata Kerja
 *   KS-i / KS-na    = Kata Sifat-i / Kata Sifat-na
 * Safely preserves JLPT labels like N5 / N4.
 */
export function humanizeGrammarNotation(input: string): string {
  if (!input) return '';

  let s = input;

  // Adjectives first (before standalone N/V rules)
  s = s.replace(/\bAdj-na\b/g, 'KS-na');
  s = s.replace(/\bAdj-i\b/g, 'KS-i');
  s = s.replace(/い-Adj/g, 'KS-i');
  s = s.replace(/な-Adj/g, 'KS-na');
  s = s.replace(/\bAdj-くて/g, 'KS-i(くて)');
  s = s.replace(/\bAdj-ければ/g, 'KS-i(ければ)');
  s = s.replace(/\bAdj\b/g, 'KS');

  // Verbs (V-xxx and standalone V)
  s = s.replace(/\bV-辞書形/g, 'KK-Kamus');
  s = s.replace(/\bV-普通形/g, 'KK-Biasa');
  s = s.replace(/\bV-Biasa\b/g, 'KK-Biasa');
  s = s.replace(/\bV-stem\b/g, 'KK-stem');
  s = s.replace(/\bV-pasif\b/gi, 'KK-Pasif');
  s = s.replace(/\bV-potensial\b/gi, 'KK-Potensial');
  s = s.replace(/\bV-kausatif/gi, 'KK-Kausatif');
  s = s.replace(/\bV-transitif/gi, 'KK-Transitif');
  s = s.replace(/\bV-intransitif/gi, 'KK-Intransitif');
  s = s.replace(/\bV-/g, 'KK-');
  // Standalone V (e.g. "V + ながら", "(V)", "V・KB")
  s = s.replace(/(^|[\s([（・/+,、])V(?=$|[\s)\]）・/+,、はがをにでへものとか])/g, '$1KK');

  // Nouns: N1, N2, N3, and standalone N (never touch N4/N5!)
  s = s.replace(/\bN1\b/g, 'KB1');
  s = s.replace(/\bN2\b/g, 'KB2');
  s = s.replace(/\bN3\b/g, 'KB3');
  // Standalone N (only when surrounded by boundary/Japanese/punctuation, never N4/N5)
  s = s.replace(/(^|[\s([（・/+,、])N(?=$|[\s)\]）・/+,、はがをにでへものとか])/g, '$1KB');

  return s;
}

const JP_TO_SPOKEN_ID: [RegExp, string][] = [
  // Multi-character grammar endings (longest first!)
  [/じゃありません/g, ' ja arimasen '],
  [/ではありません/g, ' dewa arimasen '],
  [/なければなりません/g, ' nakereba narimasen '],
  [/なくてもいいです/g, ' nakutemo ii desu '],
  [/ていただけませんか/g, ' te itadakemasen ka '],
  [/てはいけません/g, ' te wa ikemasen '],
  [/てもいいですか/g, ' temo ii desu ka '],
  [/ないでください/g, ' naide kudasai '],
  [/てください/g, ' te kudasai '],
  [/てしまいます/g, ' te shimaimasu '],
  [/てしまいました/g, ' te shimaimashita '],
  [/てあげます/g, ' te agemasu '],
  [/てもらいます/g, ' te moraimasu '],
  [/てくれます/g, ' te kuremasu '],
  [/ておきます/g, ' te okimasu '],
  [/てきます/g, ' te kimasu '],
  [/てみます/g, ' te mimasu '],
  [/ています/g, ' te imasu '],
  [/ている/g, ' te iru '],
  [/たばかりです/g, ' ta bakari desu '],
  [/たところです/g, ' ta tokoro desu '],
  [/たらいいですか/g, ' tara ii desu ka '],
  [/ましょうか/g, ' mashou ka '],
  [/ましょう/g, ' mashou '],
  [/ましたか/g, ' mashita ka '],
  [/ました/g, ' mashita '],
  [/ません/g, ' masen '],
  [/ですか/g, ' desu ka '],
  [/です/g, ' desu '],
  [/ます/g, ' masu '],
  [/たい/g, ' tai '],
  [/なかった/g, ' nakatta '],
  [/なくて/g, ' nakute '],
  [/ない/g, ' nai '],
  [/たら/g, ' tara '],
  [/までに/g, ' madeni '],
  [/まで/g, ' made '],
  [/から/g, ' kara '],
  [/より/g, ' yori '],
  [/ほど/g, ' hodo '],
  [/だけ/g, ' dake '],
  [/しか/g, ' shika '],
  [/ので/g, ' node '],
  [/のに/g, ' noni '],
  [/けど/g, ' kedo '],
  [/けれど/g, ' keredo '],
  [/ながら/g, ' nagara '],
  [/ばかり/g, ' bakari '],
  [/など/g, ' nado '],
  [/ても/g, ' temo '],
  [/でも/g, ' demo '],
  [/これ/g, ' kore '],
  [/それ/g, ' sore '],
  [/あれ/g, ' are '],
  [/どれ/g, ' dore '],
  [/ここ/g, ' koko '],
  [/そこ/g, ' soko '],
  [/あそこ/g, ' asoko '],
  [/どこ/g, ' doko '],
  [/この/g, ' kono '],
  [/その/g, ' sono '],
  [/あの/g, ' ano '],
  [/どの/g, ' dono '],
  [/こちら/g, ' kochira '],
  [/そちら/g, ' sochira '],
  [/あちら/g, ' achira '],
  [/どちら/g, ' dochira '],
  [/あります/g, ' arimasu '],
  [/います/g, ' imasu '],
  [/好き/g, ' suki '],
  [/上手/g, ' jouzu '],
  [/辞書形/g, ' bentuk kamus '],
  [/普通形/g, ' bentuk biasa '],
  [/て形/g, ' bentuk te '],
  [/た形/g, ' bentuk ta '],
  [/ない形/g, ' bentuk nai '],
  [/可能形/g, ' bentuk potensial '],
  [/受身形/g, ' bentuk pasif '],
  [/意向形/g, ' bentuk maksud '],
  // Single particles inside Indonesian prose (only when NOT glued to Kanji/other kana!)
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])は(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' wa '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])が(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ga '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])を(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' o '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])に(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ni '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])で(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' de '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])へ(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' e '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])の(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' no '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])も(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' mo '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])と(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' to '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])か(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ka '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])や(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ya '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])ね(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ne '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])よ(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' yo '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])て(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' te '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])た(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ta '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])ば(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ba '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])く(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' ku '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])な(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' na '],
  [/(?<![\u3040-\u30FF\u4E00-\u9FFF])い(?![\u3040-\u30FF\u4E00-\u9FFF])/g, ' i '],
];

/**
 * Turns a grammar pattern or Indonesian explanation containing KB/KK/KS and Japanese kana
 * into natural, smooth, human-readable Indonesian prose for id-ID Neural TTS.
 */
export function humanizeForIndonesianSpeech(input: string): string {
  if (!input) return '';

  // Remove inline furigana first and unify notation
  let s = humanizeGrammarNotation(stripFurigana(input));

  // Strip parenthetical pure-Japanese sample lists like "(きれい, 静か, 元気)" so Indonesian voice stays super clean
  s = s.replace(/\s*\([^)]*[\u3040-\u30FF\u4E00-\u9FFF][^)]*\)/g, (match) => {
    // Keep if it contains Indonesian grammar labels (KB/KK/KS) or known endings like です/ます
    if (/\b(KB|KK|KS|Kata|desu|masu)\b/i.test(match) || /(です|ます|じゃありません|て|ない|た)/.test(match)) {
      return match;
    }
    return '';
  });

  // Expand abbreviations into smooth spoken Indonesian phrases
  s = s.replace(/\bKB1\b/g, 'Kata Benda satu');
  s = s.replace(/\bKB2\b/g, 'Kata Benda dua');
  s = s.replace(/\bKB3\b/g, 'Kata Benda tiga');
  s = s.replace(/\bKB\b/g, 'Kata Benda');

  s = s.replace(/\bKS-na\b/g, 'Kata Sifat na');
  s = s.replace(/\bKS-i\(くて\)/g, 'Kata Sifat i bentuk kute');
  s = s.replace(/\bKS-i\(ければ\)/g, 'Kata Sifat i bentuk kereba');
  s = s.replace(/\bKS-i\b/g, 'Kata Sifat i');
  s = s.replace(/\bKS\b/g, 'Kata Sifat');

  s = s.replace(/\bKK-ます/g, 'Kata Kerja bentuk masu');
  s = s.replace(/\bKK-て/g, 'Kata Kerja bentuk te');
  s = s.replace(/\bKK-ない/g, 'Kata Kerja bentuk nai');
  s = s.replace(/\bKK-た/g, 'Kata Kerja bentuk ta');
  s = s.replace(/\bKK-ば/g, 'Kata Kerja bentuk ba');
  s = s.replace(/\bKK-Kamus\b/g, 'Kata Kerja bentuk kamus');
  s = s.replace(/\bKK-Biasa\b/g, 'Kata Kerja bentuk biasa');
  s = s.replace(/\bKK-stem\b/g, 'akar Kata Kerja');
  s = s.replace(/\bKK-Pasif\b/g, 'Kata Kerja pasif');
  s = s.replace(/\bKK-Potensial\b/g, 'Kata Kerja potensial');
  s = s.replace(/\bKK-Kausatif/g, 'Kata Kerja kausatif');
  s = s.replace(/\bKK-Transitif/g, 'Kata Kerja transitif');
  s = s.replace(/\bKK-Intransitif/g, 'Kata Kerja intransitif');
  s = s.replace(/\bKK-/g, 'Kata Kerja ');
  s = s.replace(/\bKK\b/g, 'Kata Kerja');

  // Convert common Japanese grammar tokens into smooth Indonesian pronunciation
  for (const [rx, rep] of JP_TO_SPOKEN_ID) {
    s = s.replace(rx, rep);
  }

  // Strip any leftover untranslated Kanji/Kana chunks in Indonesian voiceover so Ardi/Gadis never stutters
  s = s.replace(/[\u3040-\u30FF\u4E00-\u9FFF々ヶ]+/g, ' ');

  // Clean punctuation & symbols so the neural voice never stalls or says "slash" / "tanda panah"
  s = s
    .replace(/[～~]/g, ' ')
    .replace(/[「」『』【】[\]()（）]/g, ' ')
    .replace(/\s*→\s*/g, ' jadi ')
    .replace(/\s*=\s*/g, ' artinya ')
    .replace(/\s*\+\s*/g, ' ditambah ')
    .replace(/\s*\/\s*/g, ' atau ')
    .replace(/[・|]/g, ', ')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+,/g, ',')
    .replace(/\s+\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

/**
 * Rewrites stiff textbook Indonesian explanations into relaxed, warm, conversational
 * mentor-style Indonesian so learners enjoy listening!
 */
export function casualizeIndonesianExplanation(raw: string): string {
  if (!raw) return '';
  let s = humanizeGrammarNotation(raw.trim());

  const swaps: [RegExp, string][] = [
    [/\bPola paling dasar dalam bahasa Jepang untuk\b/gi, 'Ini pola paling dasar di bahasa Jepang buat'],
    [/\bMerupakan pola yang digunakan untuk\b/gi, 'Ini pola yang dipakai buat'],
    [/\bMerupakan bentuk yang digunakan untuk\b/gi, 'Ini bentuk yang dipakai buat'],
    [/\bMerupakan bentuk\b/gi, 'Ini bentuk'],
    [/\bDigunakan untuk menyatakan\b/gi, 'Dipakai pas kamu mau bilang'],
    [/\bDigunakan untuk menunjukkan\b/gi, 'Dipakai buat nunjukin'],
    [/\bDigunakan untuk menanyakan\b/gi, 'Dipakai buat nanyain'],
    [/\bDigunakan untuk meminta\b/gi, 'Dipakai buat minta'],
    [/\bDigunakan untuk\b/gi, 'Dipakai buat'],
    [/\bDipakai untuk menyatakan\b/gi, 'Dipakai pas mau bilang'],
    [/\bDipakai untuk menunjukkan\b/gi, 'Dipakai buat nunjukin'],
    [/\bDipakai untuk\b/gi, 'Dipakai buat'],
    [/\bBerfungsi untuk menyatakan\b/gi, 'Fungsinya buat bilang'],
    [/\bBerfungsi untuk menandai\b/gi, 'Fungsinya buat nandain'],
    [/\bBerfungsi untuk\b/gi, 'Fungsinya buat'],
    [/\bMenunjukkan bahwa\b/gi, 'Nunjukin kalau'],
    [/\bMenyatakan bahwa\b/gi, 'Artinya tuh'],
    [/\bMenandai topik utama yang sedang dibicarakan\b/gi, 'nandain topik utama yang lagi diobrolin'],
    [/\bMenandai\b/g, 'Buat nandain'],
    [/\bMenambahkan\b/g, 'Tinggal tambahin'],
    [/\bMenggantikan\b/g, 'Ini ngegantiin'],
    [/\bWajib diikuti oleh\b/gi, 'harus selalu ditemani sama'],
    [/\bWajib diikuti\b/gi, 'harus banget diikuti'],
    [/\bApabila\b/gi, 'Kalau'],
    [/\bNamun demikian,?\b/gi, 'Tapi'],
    [/\bNamun\b/gi, 'Tapi'],
    [/\bTetapi\b/gi, 'Tapi'],
    [/\bSedangkan\b/gi, 'Nah kalau'],
    [/\bSangat sering\b/gi, 'sering banget'],
    [/\bTidak boleh\b/gi, 'nggak boleh'],
    [/\bTidak perlu\b/gi, 'nggak perlu'],
    [/\bTidak\b/g, 'Nggak'],
    [/\btidak\b/g, 'nggak'],
    [/\bsecara sopan\b/gi, 'dengan sopan'],
    [/\bsangat penting\b/gi, 'penting banget'],
    [/\bdipergunakan\b/gi, 'dipakai'],
  ];

  for (const [rx, rep] of swaps) {
    s = s.replace(rx, rep);
  }

  return s.replace(/\s+/g, ' ').trim();
}
