import { ChapterBunpouGuide } from './types';

export const BUNPOU_DETAILS_26_TO_50: ChapterBunpouGuide[] = [
  {
    chapter: 26,
    level: 'N4',
    title: 'Penjelasan Situasi & Minta Saran (～んです・～ていただけませんか・～たらいいですか)',
    summary: 'Menggunakan ～んです untuk menjelaskan alasan/situasi, meminta bantuan dengan sangat sopan, dan meminta saran.',
    patterns: [
      {
        pattern: 'Bentuk Biasa (N / Adj-na + な) + んです',
        meaning: 'Menjelaskan alasan / situasi / penekanan perasaan',
        formula: 'V-Biasa / Adj-i / Adj-na な / N な + んです (formal: ～のです)',
        explanation:
          'Dipakai ketika pembicara menjelaskan alasan/latar belakang dari apa yang baru dilihat/ditanyakan lawan bicara, atau saat bertanya dengan rasa ingin tahu.',
        examples: [
          {
            japanese: 'どうして遅(おく)れたんですか。— バスが来(こ)なかったんです。',
            romaji: 'Doushite okureta n desu ka. — Basu ga konakatta n desu.',
            indonesian: 'Kenapa terlambat? — Soalnya busnya tidak datang.',
          },
        ],
      },
      {
        pattern: 'V-ていただけませんか & Kata Tanya + V-たらいいですか',
        meaning: 'Bolehkah tolong ~? (sangat sopan) & Sebaiknya bagaimana?',
        formula: 'V-て + いただけませんか | どこで / どう / 何を + V-たらいいですか',
        explanation:
          '～ていただけませんか jauh lebih sopan daripada ～てください. ～たらいいですか dipakai untuk meminta petunjuk atau saran.',
        examples: [
          {
            japanese: 'ごみの出(だ)し方(かた)を教(おし)えていただけませんか。',
            romaji: 'Gomi no dashikata o oshiete itadakemasen ka.',
            indonesian: 'Bisakah Anda mengajari saya cara membuang sampah?',
          },
          {
            japanese: '日本語(にほんご)が上手(じょうず)になるには、どうしたらいいですか。',
            romaji: 'Nihongo ga jouzu ni naru ni wa, dou shitara ii desu ka.',
            indonesian: 'Agar bahasa Jepang menjadi pandai, sebaiknya saya bagaimana?',
          },
        ],
      },
    ],
  },
  {
    chapter: 27,
    level: 'N4',
    title: 'Kata Kerja Potensial (可能形 — Bisa / Mampu)',
    summary: 'Mengubah kata kerja menjadi bentuk potensial (lebih ringkas dari ～ことができます), みえます/きこえます, dan ～しか.',
    patterns: [
      {
        pattern: 'Bentuk Potensial (可能形) + Objek が',
        meaning: 'Bisa / mampu melakukan V',
        formula: 'Grup 1: bunyi i → e + ます (書きます→書けます) | Grup 2: ます→られます (食べます→食べられます) | します→できます, 来ます→来られます',
        explanation:
          'Saat kata kerja diubah ke bentuk potensial, partikel objek を berubah menjadi が!',
        examples: [
          {
            japanese: '私(わたし)は漢字(かんじ)が読(よ)めます。',
            romaji: 'Watashi wa kanji ga yomemasu.',
            indonesian: 'Saya bisa membaca kanji.',
          },
          {
            japanese: '日本料理(にほんりょうり)が作(つく)れますか。',
            romaji: 'Nihon-ryouri ga tsukuremasu ka.',
            indonesian: 'Apakah kamu bisa membuat masakan Jepang?',
          },
        ],
      },
      {
        pattern: '見(み)えます / 聞(き)こえます & ～しか (+ Negatif)',
        meaning: 'Terlihat / Terdengar (alami) & Hanya (bernuansa sedikit)',
        formula: 'N が 見えます / 聞こえます | N + しか + V-ません',
        explanation:
          '見えます/聞こえます berarti masuk ke mata/telinga secara alami (tanpa niat). しか WAJIB diikuti bentuk negatif.',
        examples: [
          {
            japanese: '部屋(へや)から富士山(ふじさん)が見(み)えます。',
            romaji: 'Heya kara Fujisan ga miemasu.',
            indonesian: 'Dari kamar terlihat Gunung Fuji.',
          },
          {
            japanese: 'ひらがなしか書(か)けません。',
            romaji: 'Hiragana shika kakemasen.',
            indonesian: 'Saya hanya bisa menulis hiragana.',
          },
        ],
      },
    ],
  },
  {
    chapter: 28,
    level: 'N4',
    title: 'Sambil, Kebiasaan & Beberapa Alasan (～ながら・～ています・～し、～し)',
    summary: 'Melakukan dua kegiatan bersamaan (～ながら), kebiasaan rutin (～ています), dan menyebutkan beberapa alasan (～し).',
    patterns: [
      {
        pattern: 'V1-ます(stem) + ながら + V2',
        meaning: 'Melakukan V2 sambil V1',
        formula: 'V1(buang ます) + ながら + V2 (aksi utama)',
        explanation: 'Dua tindakan dilakukan serentak oleh orang yang sama; fokus utama berada di V2.',
        examples: [
          {
            japanese: '音楽(おんがく)を聞(き)きながら、勉強(べんきょう)します。',
            romaji: 'Ongaku o kikinagara, benkyou shimasu.',
            indonesian: 'Saya belajar sambil mendengarkan musik.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa + し、Bentuk Biasa + し',
        meaning: 'Selain ..., juga ... (beberapa alasan / keunggulan)',
        formula: 'Kalimat1(Biasa) + し、Kalimat2(Biasa) + し、(それで/それに) Kesimpulan',
        explanation:
          'Menyebutkan 2 atau lebih sifat/alasan yang searah untuk mendukung sebuah kesimpulan.',
        examples: [
          {
            japanese: 'この店(みせ)は安(やす)いし、おいしいし、いつも込(こ)んでいます。',
            romaji: 'Kono mise wa yasui shi, oishii shi, itsumo konde imasu.',
            indonesian: 'Toko ini murah, enak juga, jadi selalu ramai.',
          },
        ],
      },
    ],
  },
  {
    chapter: 29,
    level: 'N4',
    title: 'Keadaan Hasil & Penyesalan/Selesai Tuntas (自動詞＋ています・～てしまいます)',
    summary: 'Membedakan kondisi benda (intransitif + ています) dan penyelesaian tuntas / ketidaksengajaan (～てしまいます).',
    patterns: [
      {
        pattern: 'Subjek が [Kata Kerja Intransitif]-ています',
        meaning: 'Keadaan benda yang terlihat saat ini (terbuka, rusak, kotor, macet)',
        formula: 'N + が + 開(あ)いています / 閉(し)まっています / 壊(こわ)れています / 汚(よご)れています',
        explanation:
          'Menjelaskan kondisi hasil yang tampak di depan mata tanpa menyinggung siapa pelakunya.',
        examples: [
          {
            japanese: '窓(まど)が開(あ)いています。',
            romaji: 'Mado ga aite imasu.',
            indonesian: 'Jendelanya sedang dalam keadaan terbuka.',
          },
          {
            japanese: 'このコピー機(き)は壊(こわ)れています。',
            romaji: 'Kono kopiiki wa kowarete imasu.',
            indonesian: 'Mesin fotokopi ini sedang rusak.',
          },
        ],
      },
      {
        pattern: 'V-てしまいます / V-てしまいました',
        meaning: 'Menyelesaikan sampai tuntas / Terlanjur (tidak sengaja — menyesal)',
        formula: 'V-て + しまいます / しまいました',
        explanation:
          'Memiliki dua nuansa: (1) menyelesaikan sesuatu hingga selesai 100%, atau (2) kejadian tak diinginkan yang menimbulkan rasa penyesalan (lupa, hilang, salah).',
        examples: [
          {
            japanese: '電車(でんしゃ)に財布(さいふ)を忘(わす)れてしまいました。',
            romaji: 'Densha ni saifu o wasurete shimaimashita.',
            indonesian: 'Dompet saya kelupaan/tertinggal di kereta (menyesal).',
          },
        ],
      },
    ],
  },
  {
    chapter: 30,
    level: 'N4',
    title: 'Keadaan Sengaja & Persiapan (他動詞＋てあります・～ておきます)',
    summary: 'Membedakan ～てあります (sengaja dilakukan seseorang demi tujuan) dan ～ておきます (melakukan persiapan lebih awal).',
    patterns: [
      {
        pattern: 'Tempat に N が [Kata Kerja Transitif]-てあります',
        meaning: 'Telah (sengaja) diletakkan / ditulis / disiapkan...',
        formula: 'Tempat に Objek が V-transitif(て) + あります',
        explanation:
          'Menekankan bahwa seseorang sengaja melakukan tindakan tersebut sebelumnya demi tujuan tertentu dan hasilnya masih ada sekarang.',
        examples: [
          {
            japanese: '壁(かべ)に予定表(よていひょう)が貼(は)ってあります。',
            romaji: 'Kabe ni yoteihyou ga hatte arimasu.',
            indonesian: 'Di dinding telah ditempel jadwal kegiatan.',
          },
        ],
      },
      {
        pattern: 'V-ておきます',
        meaning: 'Melakukan V sebelumnya sebagai persiapan / membiarkan tetap begitu',
        formula: 'V-て + おきます',
        explanation: 'Menyatakan persiapan sebelum suatu acara atau mengembalikan/membiarkan barang demi penggunaan berikutnya.',
        examples: [
          {
            japanese: '面接(めんせつ)の前(まえ)に、自己紹介(じこしょうかい)を練習(れんしゅう)しておきます。',
            romaji: 'Mensetsu no mae ni, jikoshoukai o renshuu shite okimasu.',
            indonesian: 'Sebelum wawancara, saya berlatih perkenalan diri terlebih dahulu.',
          },
        ],
      },
    ],
  },
  {
    chapter: 31,
    level: 'N4',
    title: 'Bentuk Maksud / Rencana (意向形・～と思(おも)っています・～つもり・～予定)',
    summary: 'Konjugasi Bentuk Volisional (意向形) serta 3 tingkat kepastian rencana masa depan.',
    patterns: [
      {
        pattern: 'V-意向形(いこうけい) と思(おも)っています',
        meaning: 'Bermaksud / berencana untuk melakukan V',
        formula: 'Grup 1: i → o + う (行こう) | Grup 2: ます→よう (食べよう) | します→しよう, 来ます→来よう + と思っています',
        explanation:
          'Menyatakan niat/rencana yang sudah dipikirkan pembicara sejak beberapa waktu lalu.',
        examples: [
          {
            japanese: '３年間(さんねんかん)、日本(にほん)で働(はたら)こうと思(おも)っています。',
            romaji: 'Sannenkan, Nihon de hatarakou to omotte imasu.',
            indonesian: 'Saya berencana bekerja di Jepang selama 3 tahun.',
          },
        ],
      },
      {
        pattern: 'V-辞書形 / V-ない つもりです & V-辞書形 / N の 予定(よてい)です',
        meaning: 'Berniat (teguh) ... & Dijadwalkan ...',
        formula: 'V-辞書形 / V-ない + つもりです (niat pribadi kuat) | V-辞書形 / N の + 予定です (jadwal resmi)',
        explanation:
          'つもり lebih kuat tekadnya daripada 意向形＋と思っています; 予定です dipakai untuk jadwal yang sudah ditetapkan.',
        examples: [
          {
            japanese: '来月(らいげつ)、日本(にほん)へ出発(しゅっぱつ)する予定(よてい)です。',
            romaji: 'Raigetsu, Nihon e shuppatsu suru yotei desu.',
            indonesian: 'Bulan depan saya dijadwalkan berangkat ke Jepang.',
          },
        ],
      },
    ],
  },
  {
    chapter: 32,
    level: 'N4',
    title: 'Saran & Perkiraan (～ほうがいい・～でしょう・～かもしれません)',
    summary: 'Memberi nasihat/saran (～ほうがいい) serta menyatakan perkiraan tinggi (～でしょう) dan kemungkinan kecil (～かもしれません).',
    patterns: [
      {
        pattern: 'V-た / V-ない ほうがいいです',
        meaning: 'Sebaiknya melakukan / tidak melakukan V',
        formula: 'Positif: V-た + ほうがいいです | Negatif: V-ない + ほうがいいです',
        explanation:
          'Memberi saran atau nasihat (mis. tentang kesehatan atau belajar). Untuk saran positif gunakan bentuk LAMPPAU V-た (bukan kamus).',
        examples: [
          {
            japanese: '毎日(まいにち)声(こえ)を出(だ)して練習(れんしゅう)したほうがいいです。',
            romaji: 'Mainichi koe o dashite renshuu shita hou ga ii desu.',
            indonesian: 'Sebaiknya setiap hari berlatih dengan bersuara.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa + でしょう vs かもしれません',
        meaning: 'Mungkin / kira-kira (~70%) vs Mungkin saja (~30-50%)',
        formula: 'V / Adj-i / Adj-na(tanpa だ) / N(tanpa だ) + でしょう / かもしれません',
        explanation:
          'でしょう lebih yakin (berdasarkan prakiraan/pengalaman), sedangkan かもしれません menyatakan kemungkinan yang lebih tidak pasti.',
        examples: [
          {
            japanese: '午後(ごご)から雨(あめ)が降(ふ)るかもしれません。',
            romaji: 'Gogo kara ame ga furu kamo shiremasen.',
            indonesian: 'Mungkin saja hujan turun mulai sore.',
          },
        ],
      },
    ],
  },
  {
    chapter: 33,
    level: 'N4',
    title: 'Perintah, Larangan & Kutipan Pesan (命令形・禁止形・～という意味・～と伝(つた)えて)',
    summary: 'Mengenali bentuk perintah/larangan (rambu lalu lintas, darurat, sorakan), menjelaskan arti istilah, dan menyampaikan pesan.',
    patterns: [
      {
        pattern: 'Bentuk Perintah (命令形) & Bentuk Larangan (禁止形)',
        meaning: 'Lakukan! & Jangan lakukan! (rambu, kondisi darurat, komando)',
        formula: 'Perintah: G1 i→e (行け), G2 ます→ろ (見ろ), しろ, 来い | Larangan: V-辞書形 + な (入るな)',
        explanation:
          'Jarang dipakai dalam percakapan sopan harian — sangat penting untuk MEMAHAMI rambu di pabrik/jalan Jepang (止まれ = Berhenti!, 触るな = Jangan Sentuh!).',
        examples: [
          {
            japanese: 'あそこに「止(と)まれ」と書(か)いてあります。',
            romaji: 'Asoko ni "tomare" to kaite arimasu.',
            indonesian: 'Di sana tertulis "Berhenti".',
          },
        ],
      },
      {
        pattern: 'X は Y という意味(いみ)です & ～と言(い)っていました / ～と伝(つた)えていただけませんか',
        meaning: 'X artinya Y & Dia berkata bahwa... / Tolong sampaikan...',
        formula: 'X は Y という意味です | [Pesan Biasa] + と伝えていただけませんか',
        explanation: 'Sangat berguna untuk menanyakan arti rambu/kanji serta menyampaikan pesan di kantor.',
        examples: [
          {
            japanese: '「立入禁止(たちいりきんし)」は入(はい)るなという意味(いみ)です。',
            romaji: '"Tachiirikinshi" wa hairu na to iu imi desu.',
            indonesian: '"Tachiirikinshi" artinya dilarang masuk.',
          },
        ],
      },
    ],
  },
  {
    chapter: 34,
    level: 'N4',
    title: 'Sesuai Petunjuk, Setelah & Tanpa (～とおりに・～あとで・～ないで)',
    summary: 'Mengikuti instruksi kerja (～とおりに), urutan setelah (～あとで), dan melakukan aksi tanpa aksi lain (～ないで).',
    patterns: [
      {
        pattern: '[V-た / N の] とおりに、V2',
        meaning: 'Sesuai dengan (petunjuk / contoh / yang dikatakan)',
        formula: 'V-た / V-辞書形 / N の + とおりに、V2',
        explanation: 'Wajib dikuasai saat bekerja di pabrik atau perusahaan Jepang untuk mengikuti SOP/instruksi atasan.',
        examples: [
          {
            japanese: '説明書(せつめいしょ)のとおりに組(く)み立(た)てました。',
            romaji: 'Setsumeisho no toori ni kumitatemashita.',
            indonesian: 'Saya merakitnya sesuai dengan buku petunjuk.',
          },
        ],
      },
      {
        pattern: '[V-た / N の] あとで、V2 & V1-ないで、V2',
        meaning: 'Setelah V1/N, lalu V2 & Melakukan V2 tanpa V1',
        formula: 'V-た / N の + あとで、V2 | V1-ない + で、V2',
        explanation:
          'あとで adalah kebalikan dari 前に (Bab 18) dan memakai V-た (atau N の). V1-ないで menyatakan tidak melakukan V1 saat melakukan V2.',
        examples: [
          {
            japanese: '仕事(しごと)のあとで、みんなと食事(しょくじ)をします。',
            romaji: 'Shigoto no ato de, minna to shokuji o shimasu.',
            indonesian: 'Setelah bekerja, saya makan bersama semuanya.',
          },
          {
            japanese: '辞書(じしょ)を見(み)ないで、新聞(しんぶん)を読(よ)みます。',
            romaji: 'Jisho o minaide, shinbun o yomimasu.',
            indonesian: 'Saya membaca koran tanpa melihat kamus.',
          },
        ],
      },
    ],
  },
  {
    chapter: 35,
    level: 'N4',
    title: 'Bentuk Pengandaian-Ba (条件形 — ～ば・～なら・～ば～ほど)',
    summary: 'Konjugasi bentuk syarat ～ば, topik pengandaian ～なら, dan pola "semakin... semakin...".',
    patterns: [
      {
        pattern: 'Kalimat1-ば、Kalimat2',
        meaning: 'Jika / Apabila syarat terpenuhi, maka...',
        formula: 'G1: i→e+ば (行けば) | G2: ます→れば (食べれば) | すれば / 来れば | Adj-i: い→ければ | Adj-na・N: なら',
        explanation:
          'Fokus pada syarat logis yang diperlukan agar hasil terjadi. Juga sangat sering dipakai untuk meminta saran: どうすればいいですか ("Sebaiknya saya bagaimana?").',
        examples: [
          {
            japanese: '毎日(まいにち)練習(れんしゅう)すれば、話(はな)せるようになります。',
            romaji: 'Mainichi renshuu sureba, hanaseru you ni narimasu.',
            indonesian: 'Jika berlatih setiap hari, kamu akan menjadi bisa berbicara.',
          },
        ],
      },
      {
        pattern: 'N なら、Kalimat & V-ば V-辞書形 ほど',
        meaning: 'Kalau soal N, maka... & Semakin ~ semakin ~',
        formula: 'N + なら、... | V-ば V-辞書形 ほど / Adj-ければ Adj-i ほど',
        explanation: 'なら menangkap topik yang baru disebut lawan bicara untuk memberi rekomendasi.',
        examples: [
          {
            japanese: '温泉(おんせん)なら、箱根(はこね)がいいですよ。',
            romaji: 'Onsen nara, Hakone ga ii desu yo.',
            indonesian: 'Kalau soal pemandian air panas, Hakone bagus lho.',
          },
        ],
      },
    ],
  },
  {
    chapter: 36,
    level: 'N4',
    title: 'Tujuan, Perubahan Kemampuan & Membiasakan Diri (～ように・～ようになる・～ようにしている)',
    summary: 'Tiga pola ように yang sangat sering keluar di JLPT N4 dan wawancara kerja Jepang.',
    patterns: [
      {
        pattern: 'V-辞書形 / V-ない ように、Kalimat',
        meaning: 'Supaya (bisa / tidak terjadi)...',
        formula: 'V-potensial / V-intransitif / V-ない + ように、Usaha',
        explanation:
          'Menyatakan tujuan yang tidak sepenuhnya di bawah kendali langsung (mis. supaya bisa berbicara, supaya tidak lupa).',
        examples: [
          {
            japanese: '忘(わす)れないように、メモしておきます。',
            romaji: 'Wasurenai you ni, memo shite okimasu.',
            indonesian: 'Supaya tidak lupa, saya catat terlebih dahulu.',
          },
        ],
      },
      {
        pattern: 'V-potensial ようになります & V-辞書形/V-ない ようにしています',
        meaning: 'Menjadi bisa... & Berusaha membiasakan diri untuk...',
        formula: 'V-potensial + ようになりました | V-辞書形 / V-ない + ようにしています',
        explanation:
          '～ようになりました menyatakan perubahan dari sebelumnya tidak bisa menjadi bisa. ～ようにしています menyatakan kebiasaan baik yang sedang dijaga.',
        examples: [
          {
            japanese: '日本語(にほんご)が少(すこ)し話(はな)せるようになりました。',
            romaji: 'Nihongo ga sukoshi hanaseru you ni narimashita.',
            indonesian: 'Saya sudah mulai bisa berbicara bahasa Jepang sedikit.',
          },
          {
            japanese: '健康(けんこう)のために、毎日(まいにち)歩(ある)くようにしています。',
            romaji: 'Kenkou no tame ni, mainichi aruku you ni shite imasu.',
            indonesian: 'Demi kesehatan, saya berusaha membiasakan diri berjalan kaki setiap hari.',
          },
        ],
      },
    ],
  },
  {
    chapter: 37,
    level: 'N4',
    title: 'Kalimat Pasif (受身形 — Di-...)',
    summary: 'Konjugasi kata kerja pasif, pasif langsung, pasif merugikan, serta penciptaan karya (によって).',
    patterns: [
      {
        pattern: 'A は B に V-pasif (受身形)',
        meaning: 'A di-... oleh B',
        formula: 'G1: i→a+れます (褒められます) | G2: ます→られます (食べられます) | されます / 来られます',
        explanation:
          'Subjek penerima aksi ditandai は, dan pelakunya ditandai に. Jika menyatakan suatu karya dibuat/diciptakan tokoh, pelakunya memakai によって.',
        examples: [
          {
            japanese: '私(わたし)は先生(せんせい)に褒(ほ)められました。',
            romaji: 'Watashi wa sensei ni homeraremashita.',
            indonesian: 'Saya dipuji oleh guru.',
          },
          {
            japanese: '満員電車(まんいんでんしゃ)で足(あし)を踏(ふ)まれました。',
            romaji: 'Manin densha de ashi o fumaremashita.',
            indonesian: 'Kaki saya terinjak di kereta penuh sesak.',
          },
        ],
      },
    ],
  },
  {
    chapter: 38,
    level: 'N4',
    title: 'Nominalisasi dengan の (～のは・～のが・～のを)',
    summary: 'Mengubah frasa kata kerja menjadi kata benda menggunakan の untuk menyatakan sifat, kesukaan, lupa, dan penekanan fokus.',
    patterns: [
      {
        pattern: 'V-辞書形 + のは Adj / のが 好(す)き・上手(じょうず) / のを 忘(わす)れました',
        meaning: 'Melakukan V itu (bersifat)... / Suka melakukan V / Lupa melakukan V',
        formula: 'V-辞書形 + のは / のが / のを + Predikat',
        explanation:
          'Partikel の mem-benda-kan kalimat di depannya sehingga bisa menjadi subjek (のは/のが) atau objek (のを).',
        examples: [
          {
            japanese: '日本語(にほんご)で話(はな)すのは楽(たの)しいです。',
            romaji: 'Nihongo de hanasu no wa tanoshii desu.',
            indonesian: 'Berbicara dalam bahasa Jepang itu menyenangkan.',
          },
          {
            japanese: '電源(でんげん)を切(き)るのを忘(わす)れました。',
            romaji: 'Dengen o kiru no o wasuremashita.',
            indonesian: 'Saya lupa mematikan aliran listrik.',
          },
        ],
      },
    ],
  },
  {
    chapter: 39,
    level: 'N4',
    title: 'Sebab Perasaan & Alasan Halus (～て・N で・～ので)',
    summary: 'Menyatakan penyebab munculnya emosi/kejadian (bentuk-Te & N で) dan alasan sopan dengan ～ので.',
    patterns: [
      {
        pattern: 'V-て / Adj-くて / N で、Perasaan / Kejadian',
        meaning: 'Karena ..., (merasa senang/kaget/lega/tidak bisa...)',
        formula: 'V-て / V-なくて / Adj-くて / N で + びっくりしました / 安心しました / 困りました',
        explanation:
          'Menunjukkan sebab langsung dari emosi atau keadaan yang tidak disengaja. Kalimat belakang tidak boleh berupa ajakan atau perintah.',
        examples: [
          {
            japanese: '合格(ごうかく)のニュースを聞(き)いて、安心(あんしん)しました。',
            romaji: 'Goukaku no nyuusu o kiite, anshin shimashita.',
            indonesian: 'Mendengar kabar kelulusan, saya merasa lega.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa (N / Adj-na + な) + ので、Kalimat',
        meaning: 'Karena... (sopan & objektif)',
        formula: 'V-Biasa / Adj-i / Adj-na な / N な + ので',
        explanation: 'Lebih halus dari から; ideal untuk meminta izin atau memberi alasan di tempat kerja.',
        examples: [
          {
            japanese: '具合(ぐあい)が悪(わる)いので、早退(そうたい)してもいいですか。',
            romaji: 'Guai ga warui node, soutai shitemo ii desu ka.',
            indonesian: 'Karena badan tidak enak, bolehkah saya pulang lebih awal?',
          },
        ],
      },
    ],
  },
  {
    chapter: 40,
    level: 'N4',
    title: 'Pertanyaan Tak Langsung & Mencoba (～か・～かどうか・～てみます)',
    summary: 'Menyisipkan pertanyaan ke dalam kalimat (～か / ～かどうか), mencoba melakukan (～てみます), dan ukuran kata sifat (～さ).',
    patterns: [
      {
        pattern: '[Kalimat Tanya] か / ～かどうか + 分(わ)かりません・確(たし)かめます',
        meaning: 'Tidak tahu (kapan/siapa/apakah... atau tidak)',
        formula: 'Ada kata tanya: [Biasa] か | Ya/Tidak: [Biasa (tanpa だ)] かどうか',
        explanation: 'Menanamkan pertanyaan di dalam kalimat pernyataan.',
        examples: [
          {
            japanese: '会議(かいぎ)が何時(なんじ)に始(はじ)まるか知(し)っていますか。',
            romaji: 'Kaigi ga nanji ni hajimaru ka shitte imasu ka.',
            indonesian: 'Apakah kamu tahu rapat dimulai jam berapa?',
          },
        ],
      },
      {
        pattern: 'V-てみます & Adj-i(buang い) + さ',
        meaning: 'Mencoba melakukan V & Ukuran (panjangnya, beratnya, tingginya)',
        formula: 'V-て + みます | 長(なが)い→長(なが)さ, 重(おも)い→重(おも)さ, 高(たか)い→高(たか)さ',
        explanation: '～てみます dipakai untuk mencoba sesuatu demi tahu rasanya/hasilnya.',
        examples: [
          {
            japanese: '日本(にほん)の納豆(なっとう)を食(た)べてみたいです。',
            romaji: 'Nihon no nattou o tabete mitai desu.',
            indonesian: 'Saya ingin mencoba makan natto Jepang.',
          },
        ],
      },
    ],
  },
  {
    chapter: 41,
    level: 'N4',
    title: 'Memberi & Menerima Sopan (いただきます・くださいます・やります)',
    summary: 'Tingkatan kesopanan kata kerja memberi/menerima kepada atasan, orang dihormati, atau bawahan/hewan/tanaman.',
    patterns: [
      {
        pattern: 'いただきます / くださいます / やります (+ V-て)',
        meaning: 'Menerima (merendah) / Memberi (hormat) / Memberi (ke bawah)',
        formula: 'もらいます → いただきます | くれます → くださいます | あげます → やります (ke anak/hewan/tanaman)',
        explanation:
          'Wajib digunakan saat berbicara tentang atasan, guru, atau direktur (しゃちょう / せんせい).',
        examples: [
          {
            japanese: '部長(ぶちょう)に仕事(しごと)を教(おし)えていただきました。',
            romaji: 'Buchou ni shigoto o oshiete itadakimashita.',
            indonesian: 'Saya diajari pekerjaan oleh kepala bagian (merendah/hormat).',
          },
          {
            japanese: '先生(せんせい)が辞書(じしょ)を貸(か)してくださいました。',
            romaji: 'Sensei ga jisho o kashite kudasaimashita.',
            indonesian: 'Guru meminjamkan kamus kepada saya (hormat).',
          },
        ],
      },
    ],
  },
  {
    chapter: 42,
    level: 'N4',
    title: 'Tujuan & Kegunaan (～ために・～のに)',
    summary: 'Membedakan ～ために (demi tujuan yang diusahakan) dan ～のに (fungsi/kegunaan/biaya alat).',
    patterns: [
      {
        pattern: '[V-辞書形 / N の] ために、Kalimat',
        meaning: 'Untuk / Demi tujuan...',
        formula: 'V-辞書形 + ために | Kata Benda + の + ために',
        explanation:
          'Menyatakan tujuan jelas yang berada di bawah kendali kemauan subjek (sering ditanyakan saat wawancara: "Untuk apa pergi ke Jepang?").',
        examples: [
          {
            japanese: '家族(かぞく)のために、日本(にほん)で一生懸命(いっしょうけんめい)働(はたら)きます。',
            romaji: 'Kazoku no tame ni, Nihon de isshoukenmei hatarakimasu.',
            indonesian: 'Demi keluarga, saya akan bekerja sekuat tenaga di Jepang.',
          },
          {
            japanese: '自分(じぶん)の店(みせ)を持(も)つために、貯金(ちょきん)しています。',
            romaji: 'Jibun no mise o motsu tame ni, chokin shite imasu.',
            indonesian: 'Saya menabung untuk memiliki toko sendiri.',
          },
        ],
      },
      {
        pattern: '[V-辞書形 / N] のに + 使(つか)います・便利(べんり)です・かかります',
        meaning: 'Dipakai untuk / Praktis untuk / Memerlukan waktu untuk...',
        formula: 'V-辞書形 / N + のに + 使います / いいです / 便利です / 時間がかかります',
        explanation: 'Menjelaskan kegunaan benda atau sumber daya yang dibutuhkan.',
        examples: [
          {
            japanese: 'このはさみは紙(かみ)を切(き)るのに使(つか)います。',
            romaji: 'Kono hasami wa kami o kiru no ni tsukaimasu.',
            indonesian: 'Gunting ini dipakai untuk memotong kertas.',
          },
        ],
      },
    ],
  },
  {
    chapter: 43,
    level: 'N4',
    title: 'Kelihatannya / Tampak Akan (～そうです・～てきます)',
    summary: 'Dugaan visual berdasarkan penampilan/tanda yang terlihat langsung (～そうです) dan pergi lalu kembali (～てきます).',
    patterns: [
      {
        pattern: '[V-ます(stem) / Adj-i(buang い) / Adj-na] + そうです',
        meaning: 'Kelihatannya... / Sepertinya hampir akan terjadi...',
        formula: 'V-stem + そうです (hampir terjadi) | Adj-i(buang い) / Adj-na + そうです (terlihat...; いい → よさそう)',
        explanation:
          'Menyatakan kesan dari pengamatan mata langsung (bukan kabar angin Bab 47!). Contoh: 今にも雨が降りそうです (Sepertinya sebentar lagi turun hujan).',
        examples: [
          {
            japanese: 'この料理(りょうり)はとてもおいしそうですね。',
            romaji: 'Kono ryouri wa totemo oishisou desu ne.',
            indonesian: 'Masakan ini kelihatannya sangat enak ya.',
          },
          {
            japanese: 'ボタンが取(と)れそうです。',
            romaji: 'Botan ga toresou desu.',
            indonesian: 'Kancingnya kelihatannya hampir lepas.',
          },
        ],
      },
      {
        pattern: 'V-てきます',
        meaning: 'Pergi melakukan V sebentar lalu kembali ke sini',
        formula: 'V-て + きます',
        explanation: 'Dipakai saat izin keluar sebentar (beli minum, ke toilet, fotokopi) lalu kembali.',
        examples: [
          {
            japanese: 'ちょっとコーヒーを買(か)ってきます。',
            romaji: 'Chotto koohii o katte kimasu.',
            indonesian: 'Saya pergi beli kopi sebentar lalu balik ya.',
          },
        ],
      },
    ],
  },
  {
    chapter: 44,
    level: 'N4',
    title: 'Terlalu, Mudah/Sulit & Memilih (～すぎます・～やすい/にくい・～にします)',
    summary: 'Menyatakan berlebihan (～すぎます), mudah/sulit dilakukan (～やすい/にくい), membuat jadi, dan memutuskan pilihan.',
    patterns: [
      {
        pattern: '[V-stem / Adj-i(buang い) / Adj-na] + すぎます',
        meaning: 'Terlalu ... (berlebihan)',
        formula: 'V-stem / Adj-i(tanpa い) / Adj-na + すぎます',
        explanation: 'Selalu bernuansa negatif/berlebihan (terlalu banyak makan, terlalu besar, terlalu rumit).',
        examples: [
          {
            japanese: '昨日(きのう)、ご飯(はん)を食(た)べすぎました。',
            romaji: 'Kinou, gohan o tabesugimashita.',
            indonesian: 'Kemarin saya makan terlalu banyak.',
          },
        ],
      },
      {
        pattern: 'V-ます(stem) + やすい / にくい & N にします',
        meaning: 'Mudah / Sulit untuk di-V & Memutuskan memilih N',
        formula: 'V-stem + やすい (mudah) / にくい (sulit) | N + にします (pilih N)',
        explanation:
          'やすい/にくい berubah seperti kata sifat-i. N にします dipakai saat memesan menu atau mengambil keputusan.',
        examples: [
          {
            japanese: 'このペンはとても書(か)きやすいです。',
            romaji: 'Kono pen wa totemo kakiyasui desu.',
            indonesian: 'Pulpen ini sangat mudah dipakai menulis.',
          },
          {
            japanese: '昼(ひる)ご飯(はん)はカレーにします。',
            romaji: 'Hirugohan wa karee ni shimasu.',
            indonesian: 'Makan siangnya saya pilih nasi kare saja.',
          },
        ],
      },
    ],
  },
  {
    chapter: 45,
    level: 'N4',
    title: 'Apabila / Dalam Kasus & Padahal (～場合(ばあい)は・～のに)',
    summary: 'Menyatakan prosedur apabila terjadi situasi darurat/khusus (～場合は) dan kontras penuh keheranan (～のに).',
    patterns: [
      {
        pattern: '[V / Adj / N の] 場合(ばあい)は、Kalimat',
        meaning: 'Apabila terjadi kasus..., maka...',
        formula: 'V-辞書形 / V-た / V-ない / Adj-i / Adj-na な / N の + 場合は',
        explanation:
          'Lebih formal daripada ～たら — sangat sering muncul di buku peraturan perusahaan, panduan gempa, dan SOP kerja.',
        examples: [
          {
            japanese: '会社(かいしゃ)を休(やす)む場合(ばあい)は、朝(あさ)８時(はちじ)までに連絡(れんらく)してください。',
            romaji: 'Kaisha o yasumu baai wa, asa hachi-ji made ni renraku shite kudasai.',
            indonesian: 'Apabila libur/tidak masuk kerja, tolong hubungi paling lambat jam 8 pagi.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa (N / Adj-na + な) + のに、Kalimat',
        meaning: 'Padahal..., tetapi...',
        formula: 'Bentuk Biasa (Adj-na/N + な) + のに',
        explanation: 'Mengekspresikan rasa kecewa, heran, atau tidak puas karena hasil berlawanan dari dugaan.',
        examples: [
          {
            japanese: '約束(やくそく)したのに、彼(かれ)は来(き)ませんでした。',
            romaji: 'Yakusoku shita noni, kare wa kimasen deshita.',
            indonesian: 'Padahal sudah berjanji, dia tidak datang.',
          },
        ],
      },
    ],
  },
  {
    chapter: 46,
    level: 'N4',
    title: 'Baru Akan / Sedang / Baru Saja & Seharusnya (～ところ・～ばかり・～はずです)',
    summary: 'Presisi waktu aksi (～ところ vs ～ばかり) dan keyakinan logis (～はずです).',
    patterns: [
      {
        pattern: 'V-辞書形 / V-ている / V-た ところです vs V-た ばかりです',
        meaning: 'Baru akan / Sedang tepat / Baru saja (objektif) vs Baru saja (perasaan)',
        formula: 'V-辞書形 ところ (mau mulai) | V-ている ところ (sedang pas) | V-た ところ (baru detik/menit lalu) | V-た ばかり (terasa baru)',
        explanation:
          'ところです menunjuk momen tepat saat ini. ばかりです berdasarkan perasaan pembicara (boleh dipakai walau sudah 2 bulan lalu).',
        examples: [
          {
            japanese: '今(いま)から昼(ひる)ご飯(はん)を食(た)べるところです。',
            romaji: 'Ima kara hirugohan o taberu tokoro desu.',
            indonesian: 'Saya baru saja hendak makan siang sekarang.',
          },
          {
            japanese: '先月(せんげつ)、この会社(かいしゃ)に入(はい)ったばかりです。',
            romaji: 'Sengetsu, kono kaisha ni haitta bakari desu.',
            indonesian: 'Saya baru saja masuk perusahaan ini bulan lalu.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa (N の / Adj-na な) + はずです',
        meaning: 'Seharusnya / Pasti (berdasarkan alasan logis)',
        formula: 'V-Biasa / Adj-i / Adj-na な / N の + はずです',
        explanation: 'Menyatakan keyakinan kuat karena pembicara punya dasar informasi/jadwal.',
        examples: [
          {
            japanese: 'アリさんはまじめだから、試験(しけん)に合格(ごうかく)するはずです。',
            romaji: 'Ari-san wa majime dakara, shiken ni goukaku suru hazu desu.',
            indonesian: 'Karena Ari rajin, dia seharusnya lulus ujian.',
          },
        ],
      },
    ],
  },
  {
    chapter: 47,
    level: 'N4',
    title: 'Kabar Angin & Dugaan Indera (～そうです・～ようです)',
    summary: 'Mengutip berita/kabar dari sumber lain (～によると～そうです) dan dugaan berdasarkan bukti indera (～ようです).',
    patterns: [
      {
        pattern: '(N によると) Bentuk Biasa + そうです',
        meaning: 'Katanya / Menurut N, kabarnya...',
        formula: '[Sumber] によると、[Kalimat Biasa] + そうです',
        explanation:
          'Beda dengan Bab 43! Di Bab 47, di depan そうです adalah BENTUK BIASA LENGKAP (termasuk だ untuk kata benda/sifat-na) untuk mengutip berita yang didengar/dibaca.',
        examples: [
          {
            japanese: '天気予報(てんきよほう)によると、明日(あした)は晴(は)れるそうです。',
            romaji: 'Tenki-yohou ni yoru to, ashita wa hareru sou desu.',
            indonesian: 'Menurut prakiraan cuaca, katanya besok akan cerah.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa (N の / Adj-na な) + ようです',
        meaning: 'Sepertinya / Tampaknya (dugaan pribadi dari bukti indera)',
        formula: 'どうも + [V-Biasa / Adj-i / Adj-na な / N の] + ようです',
        explanation: 'Menyatakan dugaan berdasarkan suara, bau, suasana, atau bukti yang diamati sendiri.',
        examples: [
          {
            japanese: '外(そと)で誰(だれ)かの声(こえ)がします。だれか来(き)たようです。',
            romaji: 'Soto de dareka no koe ga shimasu. Dareka kita you desu.',
            indonesian: 'Di luar terdengar suara seseorang. Sepertinya ada yang datang.',
          },
        ],
      },
    ],
  },
  {
    chapter: 48,
    level: 'N4',
    title: 'Kalimat Kausatif / Menyuruh & Minta Izin Sopan (使役形・～させていただけませんか)',
    summary: 'Konjugasi bentuk kausatif (menyuruh/membiarkan/mengizinkan) serta ungkapan izin kerja super sopan ～させていただけませんか.',
    patterns: [
      {
        pattern: 'A は B を/に V-kausatif (使役形)',
        meaning: 'A menyuruh / mengizinkan / membiarkan B melakukan V',
        formula: 'G1: i→a+せます (行かせます) | G2: ます→させます (食べさせます) | させます / 来させます',
        explanation:
          'Jika V intransitif, orang B memakai を; jika V transitif (sudah ada objek を), orang B memakai に.',
        examples: [
          {
            japanese: '部長(ぶちょう)は私(わたし)に大阪(おおさか)へ出張(しゅっちょう)させました。',
            romaji: 'Buchou wa watashi ni Oosaka e shucchou sasemashita.',
            indonesian: 'Kepala bagian menugaskan saya dinas ke Osaka.',
          },
        ],
      },
      {
        pattern: 'V-kausatif(て) + いただけませんか',
        meaning: 'Bolehkah saya diizinkan untuk...? (sangat sopan di dunia kerja)',
        formula: 'V-kausatif(て) + いただけませんか',
        explanation: 'Cara paling sopan meminta izin cuti, pulang awal, atau mengambil tanggung jawab kepada atasan.',
        examples: [
          {
            japanese: '来週(らいしゅう)の金曜日(きんようび)、休(やす)ませていただけませんか。',
            romaji: 'Raishuu no kinyoubi, yasumasete itadakemasen ka.',
            indonesian: 'Bolehkah saya diizinkan libur hari Jumat minggu depan?',
          },
        ],
      },
    ],
  },
  {
    chapter: 49,
    level: 'N4',
    title: 'Bahasa Hormat — Sonkeigo (尊敬語)',
    summary: 'Meninggikan tindakan atasan, tamu, atau orang yang dihormati dengan kata kerja khusus & pola お＋V＋になります.',
    patterns: [
      {
        pattern: 'Kata Kerja Hormat Khusus & お + V-stem + になります',
        meaning: 'Meninggikan perbuatan orang lain yang dihormati (JANGAN dipakai untuk diri sendiri!)',
        formula: 'います/行きます/来ます→いらっしゃいます | 食べます/飲みます→召し上がります | 言います→おっしゃいます | します→なさいます | 見ます→ご覧になります | Umum: お+V-stem+になります',
        explanation:
          'Sonkeigo HANYA digunakan untuk membicarakan tindakan atasan, tamu, guru, atau pewawancara — dilarang keras dipakai untuk diri sendiri.',
        examples: [
          {
            japanese: '社長(しゃちょう)はもうお帰(かえ)りになりました。',
            romaji: 'Shachou wa mou okaeri ni narimashita.',
            indonesian: 'Direktur sudah pulang (hormat).',
          },
          {
            japanese: 'どうぞこちらにお掛(か)けください。',
            romaji: 'Douzo kochira ni okake kudasai.',
            indonesian: 'Silakan duduk di sebelah sini (sangat sopan).',
          },
        ],
      },
    ],
  },
  {
    chapter: 50,
    level: 'N4',
    title: 'Bahasa Merendah — Kenjougo & Sopan — Teineigo (謙譲語・丁寧語)',
    summary: 'Penutup Minna no Nihongo (Bab 50): merendahkan tindakan diri sendiri saat berbicara ke atasan/pewawancara!',
    patterns: [
      {
        pattern: 'Kata Kerja Merendah Khusus & お + V-stem + します',
        meaning: 'Merendahkan tindakan diri sendiri sebagai wujud hormat ke lawan bicara',
        formula: '行きます/来ます→参(まい)ります | います→おります | 言います→申(もう)します | します→いたします | 見ます→拝見(はいけん)します | 聞きます/行きます→伺(うかが)います | 会います→お目(め)にかかります',
        explanation:
          'Kenjougo dipakai KHUSUS untuk tindakan "saya" atau kelompok sendiri. Sangat penting untuk Mensetsu (contoh: アリと申します = Nama saya Ari; よろしくお願いいたします).',
        examples: [
          {
            japanese: 'はじめまして。インドネシアから参(まい)りましたアリと申(もう)します。',
            romaji: 'Hajimemashite. Indoneshia kara mairimashita Ari to moushimasu.',
            indonesian: 'Perkenalkan. Saya Ari yang datang dari Indonesia (sangat sopan).',
          },
          {
            japanese: '私(わたくし)がお荷物(にもつ)をお持(も)ちします。',
            romaji: 'Watakushi ga onimotsu o omochi shimasu.',
            indonesian: 'Biar saya yang membawakan barang Anda (merendah).',
          },
        ],
      },
      {
        pattern: 'Teineigo Tinggi (ございます・～でございます)',
        meaning: 'Bentuk super sopan dari あります & です',
        formula: 'あります → ございます | です → ～でございます',
        explanation: 'Dipakai dalam sambutan formal, pelayanan pelanggan, dan presentasi/wawancara resmi.',
        examples: [
          {
            japanese: 'お手洗(てあら)いはあちらでございます。',
            romaji: 'Otearai wa achira de gozaimasu.',
            indonesian: 'Toilet berada di sebelah sana (sangat sopan).',
          },
        ],
      },
    ],
  },
];
