import { ParticleGuideItem } from './types';

export const PARTICLES_GUIDE: ParticleGuideItem[] = [
  {
    id: 'wa',
    particle: 'は',
    reading: 'wa',
    level: 'N5',
    shortSummary: 'Penanda topik kalimat & kontras/perbandingan',
    overview:
      'Ditulis dengan hiragana は (ha) namun saat menjadi partikel WAJIB dibaca "wa". Fungsinya menandai topik utama yang sedang dibicarakan ("Adapun X...", "Mengenai X...") atau membandingkan dua hal secara kontras.',
    usages: [
      {
        title: '1. Menandai Topik Utama Kalimat',
        babRef: 'Bab 1',
        formula: 'Topik + は + Keterangan / Predikat',
        explanation:
          'Menunjukkan siapa atau apa yang sedang dibahas dalam kalimat. Bagian setelah は adalah informasi baru atau penjelasan tentang topik tersebut.',
        examples: [
          {
            japanese: '私(わたし)はインドネシア人(じん)です。',
            romaji: 'Watashi wa Indoneshia-jin desu.',
            indonesian: 'Saya adalah orang Indonesia.',
          },
          {
            japanese: '今日(きょう)はいい天気(てんき)ですね。',
            romaji: 'Kyou wa ii tenki desu ne.',
            indonesian: 'Hari ini cuacanya bagus ya.',
          },
        ],
      },
      {
        title: '2. Menunjukkan Kontras / Perbandingan (Tetapi)',
        babRef: 'Bab 8 / Bab 26',
        formula: 'A は ～ が、B は ～',
        explanation:
          'Dipakai untuk membandingkan dua hal yang berbeda atau menegaskan bahwa untuk X kondisinya begini (namun untuk hal lain berbeda).',
        examples: [
          {
            japanese: 'ひらがなは分(わ)かりますが、漢字(かんじ)は分(わ)かりません。',
            romaji: 'Hiragana wa wakarimasu ga, kanji wa wakarimasen.',
            indonesian: 'Hiragana saya mengerti, tetapi kanji saya tidak mengerti.',
          },
          {
            japanese: 'お酒(さけ)は飲(の)みません。',
            romaji: 'Osake wa nomimasen.',
            indonesian: 'Kalau alkohol saya tidak minum (minuman lain mungkin minum).',
          },
        ],
      },
      {
        title: '3. Menggantikan を untuk Penekanan / Topikalisasi Objek',
        babRef: 'Bab 17',
        formula: 'Objek + は + Kata Kerja',
        explanation:
          'Saat objek diletakkan di awal kalimat sebagai topik pembicaraan (sering di kalimat negatif atau perintah), partikel を berubah menjadi は.',
        examples: [
          {
            japanese: 'ここに荷物(にもつ)は置(お)かないでください。',
            romaji: 'Koko ni nimotsu wa okanaide kudasai.',
            indonesian: 'Tolong jangan meletakkan barang di sini.',
          },
        ],
      },
    ],
    comparisonNote: {
      title: 'Perbedaan は (wa) vs が (ga)',
      detail:
        'は menyorot informasi SETELAH は (mis. 私は学生です = fokus pada "mahasiswa"). が menyorot kata SEBELUM が sebagai subjek/jawaban spesifik (mis. 誰が来ましたか → 田中さんが来ました = fokus pada "Tanaka"). Selain itu, kata tanya (誰, 何, どこ) sebagai subjek WAJIB memakai が, tidak boleh は.',
    },
  },
  {
    id: 'ga',
    particle: 'が',
    reading: 'ga',
    level: 'N5',
    shortSummary: 'Subjek penekanan, objek suka/bisa/ada, dan kata sambung "tetapi"',
    overview:
      'Partikel が menandai subjek yang menjadi fokus informasi baru, menjadi pasangan wajib kata sifat/kerja perasaan & kemampuan (好き, 分かります, できます, 欲しい), keberadaan (あります/います), serta dapat menghubungkan dua kalimat bermakna "tetapi".',
    usages: [
      {
        title: '1. Pasangan Kata Suka, Benci, Pandai, Paham, Punya, Ingin, Bisa',
        babRef: 'Bab 9, 13, 18, 27',
        formula: 'Orang は + Objek + が + 好き / 分かります / 欲しい / できます / V-potensial',
        explanation:
          'Dalam bahasa Jepang, objek dari kata sifat emosi/kemahiran dan kata kerja kemampuan memakai が (bukan を).',
        examples: [
          {
            japanese: '私(わたし)は日本料理(にほんりょうり)が好(す)きです。',
            romaji: 'Watashi wa Nihon-ryouri ga suki desu.',
            indonesian: 'Saya suka masakan Jepang.',
          },
          {
            japanese: '車(くるま)を運転(うんてん)することができます。',
            romaji: 'Kuruma o unten suru koto ga dekimasu.',
            indonesian: 'Saya bisa menyetir mobil.',
          },
          {
            japanese: '漢字(かんじ)が読(よ)めます。',
            romaji: 'Kanji ga yomemasu.',
            indonesian: 'Saya bisa membaca kanji.',
          },
        ],
      },
      {
        title: '2. Menandai Keberadaan Benda/Makhluk & Fenomena Alam',
        babRef: 'Bab 10, 14, 29',
        formula: 'Tempat に + Benda/Orang + が + あります / います / Kata Kerja Intransitif',
        explanation:
          'Digunakan untuk menyatakan benda/orang yang ada di suatu tempat, fenomena alam (hujan turun), atau keadaan hasil (jendela terbuka).',
        examples: [
          {
            japanese: '部屋(へや)に猫(ねこ)がいます。',
            romaji: 'Heya ni neko ga imasu.',
            indonesian: 'Di kamar ada kucing.',
          },
          {
            japanese: '今(いま)、雨(あめ)が降(ふ)っています。',
            romaji: 'Ima, ame ga futte imasu.',
            indonesian: 'Sekarang sedang turun hujan.',
          },
        ],
      },
      {
        title: '3. Subjek dengan Kata Tanya & Subjek Anak Kalimat',
        babRef: 'Bab 22',
        formula: '誰(だれ) / 何(なに) + が ～ か | [Subjek + が + V] + Kata Benda',
        explanation:
          'Kata tanya yang berfungsi sebagai subjek selalu memakai が. Dalam anak kalimat yang menerangkan kata benda, subjeknya juga memakai が (bukan は).',
        examples: [
          {
            japanese: 'これは母(はは)が作(つく)った料理(りょうり)です。',
            romaji: 'Kore wa haha ga tsukutta ryouri desu.',
            indonesian: 'Ini adalah masakan yang dibuat ibu.',
          },
        ],
      },
      {
        title: '4. Penghubung Kalimat "Tetapi" atau Pembuka Sopan',
        babRef: 'Bab 8, 14',
        formula: 'Kalimat 1 + が、Kalimat 2',
        explanation:
          'Menghubungkan dua klausa berlawanan ("tetapi") atau melembutkan pembukaan permintaan (失礼ですが, すみませんが).',
        examples: [
          {
            japanese: '日本語(にほんご)は難(むずか)しいですが、面白(おもしろ)いです。',
            romaji: 'Nihongo wa muzukashii desu ga, omoshiroi desu.',
            indonesian: 'Bahasa Jepang sulit, tetapi menarik.',
          },
        ],
      },
    ],
  },
  {
    id: 'o',
    particle: 'を',
    reading: 'o (wo)',
    level: 'N5',
    shortSummary: 'Objek langsung tindakan & tempat dilalui/ditinggalkan',
    overview:
      'Ditulis dengan hiragana を (wo) dan dilafalkan "o". Fungsi utamanya menandai objek yang dikenai langsung oleh kata kerja transitif, serta tempat yang dilintasi atau ditinggalkan.',
    usages: [
      {
        title: '1. Menandai Objek Langsung Kata Kerja Transitif',
        babRef: 'Bab 6',
        formula: 'Objek + を + Kata Kerja Transitif',
        explanation:
          'Menunjukkan benda atau kegiatan yang langsung dikenai tindakan (makan, minum, membaca, membeli, melakukan).',
        examples: [
          {
            japanese: '毎朝(まいあさ)コーヒーを飲(の)みます。',
            romaji: 'Maiasa koohii o nomimasu.',
            indonesian: 'Setiap pagi saya minum kopi.',
          },
          {
            japanese: '日本語(にほんご)を勉強(べんきょう)します。',
            romaji: 'Nihongo o benkyou shimasu.',
            indonesian: 'Saya belajar bahasa Jepang.',
          },
        ],
      },
      {
        title: '2. Menandai Tempat yang Dilalui / Diseberangi / Ditinggalkan',
        babRef: 'Bab 13, 14, 16, 23',
        formula: 'Tempat + を + 歩(ある)きます / 渡(わた)ります / 散歩(さんぽ)します / 出(で)ます / 降(お)ります',
        explanation:
          'Untuk kata kerja gerak yang melewati ruang (berjalan di taman, menyeberang jembatan) atau meninggalkan titik (keluar rumah, turun kereta, lulus sekolah), gunakan を.',
        examples: [
          {
            japanese: '公園(こうえん)を散歩(さんぽ)します。',
            romaji: 'Kouen o sanpo shimasu.',
            indonesian: 'Jalan-jalan melintasi taman.',
          },
          {
            japanese: '渋谷(しぶや)で電車(でんしゃ)を降(お)ります。',
            romaji: 'Shibuya de densha o orimasu.',
            indonesian: 'Turun dari kereta di Shibuya.',
          },
        ],
      },
    ],
  },
  {
    id: 'ni',
    particle: 'に',
    reading: 'ni',
    level: 'N5–N4',
    shortSummary: 'Waktu spesifik, lokasi keberadaan, arah tujuan, penerima & frekuensi',
    overview:
      'Salah satu partikel paling serbaguna di bahasa Jepang! Inti makna に adalah "titik target" — bisa titik waktu, titik lokasi menetap, orang tujuan, maupun tujuan kegiatan.',
    usages: [
      {
        title: '1. Penanda Titik Waktu Spesifik (Jam, Tanggal, Hari, Bulan, Tahun)',
        babRef: 'Bab 4',
        formula: 'Waktu Angka/Hari + に + Kata Kerja',
        explanation:
          'Dipakai untuk waktu yang spesifik bernomor/bernama (jam 6, hari Senin, tanggal 5). JANGAN dipakai pada waktu relatif seperti 今日 (hari ini), 明日 (besok), 毎日 (setiap hari), 今朝 (tadi pagi).',
        examples: [
          {
            japanese: '毎朝(まいあさ)６時(ろくじ)に起(お)きます。',
            romaji: 'Maiasa roku-ji ni okimasu.',
            indonesian: 'Setiap pagi saya bangun pada pukul 6.',
          },
          {
            japanese: '来月(らいげつ)の５日(いつか)に日本(にほん)へ行(い)きます。',
            romaji: 'Raigetsu no itsuka ni Nihon e ikimasu.',
            indonesian: 'Tanggal 5 bulan depan saya pergi ke Jepang.',
          },
        ],
      },
      {
        title: '2. Lokasi Keberadaan Statis & Tempat Menetap',
        babRef: 'Bab 10, 15',
        formula: 'Tempat + に + あります / います / 住(す)んでいます / 置(お)きます',
        explanation:
          'Menunjukkan lokasi di mana benda/orang berada atau menetap (bukan tempat berlangsungnya aktivitas aktif).',
        examples: [
          {
            japanese: '机(つくえ)の上(うえ)に辞書(じしょ)があります。',
            romaji: 'Tsukue no ue ni jisho ga arimasu.',
            indonesian: 'Di atas meja ada kamus.',
          },
          {
            japanese: '今(いま)、東京(とうきょう)に住(す)んでいます。',
            romaji: 'Ima, Toukyou ni sunde imasu.',
            indonesian: 'Sekarang saya tinggal di Tokyo.',
          },
        ],
      },
      {
        title: '3. Penerima atau Lawan Aksi (Kepada / Dari)',
        babRef: 'Bab 6, 7, 24',
        formula: 'Orang + に + あげます / 教(おし)えます / 会(あ)います / もらいます / 聞(き)きます',
        explanation:
          'Menandai orang yang menerima tindakan (memberi, mengajar, bertemu, menelepon) atau sumber saat menerima/meminjam/belajar.',
        examples: [
          {
            japanese: '友達(ともだち)にプレゼントをあげました。',
            romaji: 'Tomodachi ni purezento o agemashita.',
            indonesian: 'Saya memberi hadiah kepada teman.',
          },
          {
            japanese: '先生(せんせい)に日本語(にほんご)を習(なら)います。',
            romaji: 'Sensei ni Nihongo o naraimasu.',
            indonesian: 'Saya belajar bahasa Jepang kepada guru.',
          },
        ],
      },
      {
        title: '4. Tujuan Pergi/Datang & Titik Masuk/Naik',
        babRef: 'Bab 13, 14, 16',
        formula: 'Tempat へ [V-stem / N] に 行(い)きます | 電車(でんしゃ) に 乗(の)ります / 部屋(へや) に 入(はい)ります',
        explanation:
          'Menyatakan maksud pergi ke suatu tempat, serta target saat naik kendaraan atau masuk ruangan.',
        examples: [
          {
            japanese: 'デパートへ靴(くつ)を買(か)いに行(い)きます。',
            romaji: 'Depaato e kutsu o kai ni ikimasu.',
            indonesian: 'Pergi ke department store untuk membeli sepatu.',
          },
          {
            japanese: '毎日(まいにち)バスに乗(の)ります。',
            romaji: 'Mainichi basu ni norimasu.',
            indonesian: 'Setiap hari saya naik bus.',
          },
        ],
      },
      {
        title: '5. Frekuensi dalam Rentang Waktu & Pelaku Kalimat Pasif',
        babRef: 'Bab 11, 37',
        formula: 'Durasi + に + ～回(かい) | Subjek は Pelaku に V-pasif',
        explanation:
          'Menunjukkan berapa kali dalam periode waktu tertentu, serta menandai pelaku ("oleh") pada kalimat pasif.',
        examples: [
          {
            japanese: '１週間(いっしゅうかん)に２回(にかい)運動(うんどう)します。',
            romaji: 'Isshuukan ni nikai undou shimasu.',
            indonesian: 'Saya berolahraga 2 kali dalam seminggu.',
          },
          {
            japanese: '部長(ぶちょう)に褒(ほ)められました。',
            romaji: 'Buchou ni homeraremashita.',
            indonesian: 'Saya dipuji oleh kepala bagian.',
          },
        ],
      },
    ],
    comparisonNote: {
      title: 'Perbedaan に (ni) vs で (de) untuk Tempat',
      detail:
        'に dipakai untuk keberadaan statis (あります / います / 住んでいます) dan titik akhir gerakan (入ります / 座ります). で dipakai untuk tempat berlangsungnya AKTIVITAS dinamis (食べます / 勉強します / 働きます). Contoh: 図書館にいます (berada di perpus) vs 図書館で勉強します (belajar di perpus).',
    },
  },
  {
    id: 'de',
    particle: 'で',
    reading: 'de',
    level: 'N5–N4',
    shortSummary: 'Tempat aktivitas, alat/kendaraan/bahasa, total & penyebab kejadian',
    overview:
      'Partikel で menunjukkan "di mana suatu kegiatan dilakukan" atau "dengan sarana/cara apa" sesuatu terjadi. Sangat sering dipakai dalam percakapan sehari-hari!',
    usages: [
      {
        title: '1. Tempat Terjadinya Aktivitas / Acara',
        babRef: 'Bab 6, 21',
        formula: 'Tempat + で + Kata Kerja Aktivitas',
        explanation:
          'Menandai lokasi di mana aksi berlangsung (makan di kantin, bekerja di pabrik, belanja di supermarket, ada konser di gedung).',
        examples: [
          {
            japanese: '食堂(しょくどう)で昼(ひる)ご飯(はん)を食(た)べます。',
            romaji: 'Shokudou de hirugohan o tabemasu.',
            indonesian: 'Saya makan siang di kantin.',
          },
          {
            japanese: '日本(にほん)の工場(こうじょう)で働(はたら)きたいです。',
            romaji: 'Nihon no koujou de hatarakitai desu.',
            indonesian: 'Saya ingin bekerja di pabrik di Jepang.',
          },
        ],
      },
      {
        title: '2. Sarana, Kendaraan, Alat, atau Bahasa ("Dengan / Menggunakan")',
        babRef: 'Bab 5, 7',
        formula: 'Kendaraan / Alat / Bahasa + で + Kata Kerja',
        explanation:
          'Menunjukkan alat bantu, transportasi (kecuali jalan kaki memakai 歩いて tanpa で), atau bahasa yang dipakai.',
        examples: [
          {
            japanese: '電車(でんしゃ)で会社(かいしゃ)へ行(い)きます。',
            romaji: 'Densha de kaisha e ikimasu.',
            indonesian: 'Saya pergi ke perusahaan dengan kereta.',
          },
          {
            japanese: '箸(はし)でご飯(はん)を食(た)べます。',
            romaji: 'Hashi de gohan o tabemasu.',
            indonesian: 'Saya makan nasi dengan sumpit.',
          },
          {
            japanese: '日本語(にほんご)でレポートを書(か)きます。',
            romaji: 'Nihongo de repooto o kakimasu.',
            indonesian: 'Saya menulis laporan dalam bahasa Jepang.',
          },
        ],
      },
      {
        title: '3. Ruang Lingkup Superlatif, Batas Total & Bahan Baku',
        babRef: 'Bab 11, 12, 37',
        formula: 'Kategori で 一番(いちばん) | 全部(ぜんぶ)で / 一人(ひとり)で | Bahan で 作(つく)られます',
        explanation:
          'Dipakai untuk cakupan "di antara...", jumlah total ("semuanya", "sendirian"), dan bahan pembuat yang bentuk fisiknya masih terlihat (kayu, kertas).',
        examples: [
          {
            japanese: 'スポーツでサッカーが一番(いちばん)好(す)きです。',
            romaji: 'Supootsu de sakkaa ga ichiban suki desu.',
            indonesian: 'Di antara olahraga, saya paling suka sepak bola.',
          },
          {
            japanese: '全部(ぜんぶ)で５００円(ごひゃくえん)です。',
            romaji: 'Zenbu de gohyaku-en desu.',
            indonesian: 'Semuanya 500 yen.',
          },
        ],
      },
      {
        title: '4. Penyebab Kejadian / Bencana / Sakit',
        babRef: 'Bab 39',
        formula: 'Kata Benda (Bencana/Sakit/Kecelakaan) + で + Akibat',
        explanation:
          'Menunjukkan penyebab berupa kata benda (kecelakaan, topan, demam, gempa).',
        examples: [
          {
            japanese: '事故(じこ)で電車(でんしゃ)が遅(おく)れました。',
            romaji: 'Jiko de densha ga okuremashita.',
            indonesian: 'Kereta terlambat karena kecelakaan.',
          },
        ],
      },
    ],
    comparisonNote: {
      title: 'Jebakan Umum Partikel で',
      detail:
        'Untuk "jalan kaki", JANGAN katakan 歩いてで — langsung 歩いて行きます. Untuk bahasa, selalu pakai で (日本語で話します). Dan untuk lokasi keberadaan (ada/tinggal), pakai に bukan で!',
    },
  },
  {
    id: 'e',
    particle: 'へ',
    reading: 'e',
    level: 'N5',
    shortSummary: 'Penanda arah tujuan perpindahan ("ke")',
    overview:
      'Ditulis dengan hiragana へ (he) namun sebagai partikel WAJIB dibaca "e". Khusus dipakai bersama kata kerja perpindahan untuk menunjukkan arah tujuan.',
    usages: [
      {
        title: 'Arah Tujuan Pergi, Datang, Pulang',
        babRef: 'Bab 5',
        formula: 'Tempat + へ + 行(い)きます / 来(き)ます / 帰(かえ)ります',
        explanation:
          'Menekankan arah menuju suatu tempat. Dalam banyak situasi bisa digantikan に, tetapi へ terasa lebih lembut dan fokus pada arah perjalanan.',
        examples: [
          {
            japanese: '来年(らいねん)、日本(にほん)へ行(い)きます。',
            romaji: 'Rainen, Nihon e ikimasu.',
            indonesian: 'Tahun depan saya akan pergi ke Jepang.',
          },
          {
            japanese: '毎日(まいにち)６時(ろくじ)に家(うち)へ帰(かえ)ります。',
            romaji: 'Mainichi roku-ji ni uchi e kaerimasu.',
            indonesian: 'Setiap hari pukul 6 saya pulang ke rumah.',
          },
        ],
      },
    ],
  },
  {
    id: 'no',
    particle: 'の',
    reading: 'no',
    level: 'N5–N4',
    shortSummary: 'Penghubung 2 kata benda (kepemilikan, afiliasi, isi) & nominalisasi',
    overview:
      'Partikel の menghubungkan dua kata benda (N1 の N2, di mana N1 menerangkan N2), menggantikan kata benda yang sudah disebut, atau mengubah kata kerja menjadi kata benda (Bab 38).',
    usages: [
      {
        title: '1. Kepemilikan, Afiliasi, Isi, atau Buatan Negara',
        babRef: 'Bab 1, 2, 3',
        formula: 'N1 (Penerang) + の + N2 (Inti)',
        explanation:
          'Urutannya terbalik dari bahasa Indonesia! Kata utama ada di BELAKANG の (contoh: 私の本 = buku saya; 日本語の先生 = guru bahasa Jepang).',
        examples: [
          {
            japanese: 'これは私(わたし)の傘(かさ)です。',
            romaji: 'Kore wa watashi no kasa desu.',
            indonesian: 'Ini adalah payung saya.',
          },
          {
            japanese: 'トヨタは日本(にほん)の会社(かいしゃ)です。',
            romaji: 'Toyota wa Nihon no kaisha desu.',
            indonesian: 'Toyota adalah perusahaan Jepang.',
          },
        ],
      },
      {
        title: '2. Nominalisasi Kata Kerja (Mengubah V menjadi "Hal melakukan V")',
        babRef: 'Bab 38',
        formula: 'V-辞書形(じしょけい) + のは / のが / のを',
        explanation:
          'Mengubah frasa kata kerja menjadi kata benda agar bisa menjadi subjek atau objek (mirip こと, tetapi の lebih natural untuk kata kerja perasaan/persepsi seperti 好き, 上手, 忘れる).',
        examples: [
          {
            japanese: '料理(りょうり)を作(つく)るのが好(す)きです。',
            romaji: 'Ryouri o tsukuru no ga suki desu.',
            indonesian: 'Saya suka memasak.',
          },
          {
            japanese: '鍵(かぎ)を閉(し)めるのを忘(わす)れました。',
            romaji: 'Kagi o shimeru no o wasuremashita.',
            indonesian: 'Saya lupa mengunci pintu.',
          },
        ],
      },
    ],
  },
  {
    id: 'to',
    particle: 'と',
    reading: 'to',
    level: 'N5',
    shortSummary: '"Dan" (daftar lengkap), "bersama", kutipan, & kondisi pasti',
    overview:
      'Partikel と memiliki empat peran penting dari Bab 4 hingga Bab 23: menggabungkan kata benda secara lengkap, menyatakan partner kegiatan, mengutip ucapan/pikiran, dan menyatakan hubungan sebab-akibat otomatis.',
    usages: [
      {
        title: '1. "Dan" (Daftar Lengkap Kata Benda)',
        babRef: 'Bab 4',
        formula: 'N1 + と + N2',
        explanation:
          'Hanya dipakai untuk menghubungkan KATA BENDA (tidak bisa menghubungkan dua kata sifat atau kalimat) dan menyebutkan seluruh itemnya.',
        examples: [
          {
            japanese: '銀行(ぎんこう)の休(やす)みは土曜日(どようび)と日曜日(にちようび)です。',
            romaji: 'Ginkou no yasumi wa doyoubi to nichiyoubi desu.',
            indonesian: 'Hari libur bank adalah hari Sabtu dan Minggu.',
          },
        ],
      },
      {
        title: '2. "Bersama" (Partner Kegiatan)',
        babRef: 'Bab 5',
        formula: 'Orang + と + Kata Kerja',
        explanation: 'Menunjukkan dengan siapa aktivitas dilakukan.',
        examples: [
          {
            japanese: '家族(かぞく)と日本(にほん)へ旅行(りょこう)しました。',
            romaji: 'Kazoku to Nihon e ryokou shimashita.',
            indonesian: 'Saya berwisata ke Jepang bersama keluarga.',
          },
        ],
      },
      {
        title: '3. Penanda Kutipan Pikiran / Ucapan',
        babRef: 'Bab 21',
        formula: 'Kalimat Biasa + と + 思(おも)います / 言(い)います',
        explanation: 'Mengutip pendapat ("saya pikir bahwa...") atau perkataan seseorang.',
        examples: [
          {
            japanese: '日本(にほん)は安全(あんぜん)な国(くに)だと思(おも)います。',
            romaji: 'Nihon wa anzen na kuni da to omoimasu.',
            indonesian: 'Saya pikir Jepang adalah negara yang aman.',
          },
        ],
      },
      {
        title: '4. Kondisi Pasti / Otomatis ("Kalau / Setiap Kali")',
        babRef: 'Bab 23',
        formula: 'V-辞書形 + と、Hasil Pasti',
        explanation:
          'Dipakai untuk hukum alam, cara kerja mesin, dan petunjuk jalan (hasil di belakang pasti terjadi dan tidak boleh berupa perintah/keinginan).',
        examples: [
          {
            japanese: 'このボタンを押(お)すと、お釣(つ)りが出(で)ます。',
            romaji: 'Kono botan o osu to, otsuri ga demasu.',
            indonesian: 'Kalau menekan tombol ini, kembaliannya keluar.',
          },
        ],
      },
    ],
  },
  {
    id: 'mo',
    particle: 'も',
    reading: 'mo',
    level: 'N5',
    shortSummary: '"Juga" & penegas total (tidak satupun / sebanyak...)',
    overview:
      'Partikel も berarti "juga" ketika menggantikan は/が/を, dan juga membentuk ungkapan penegas total bersama kata tanya (何も, 誰も, どこも).',
    usages: [
      {
        title: '1. Menyatakan "Juga"',
        babRef: 'Bab 1',
        formula: 'N + も + Predikat sama',
        explanation:
          'Langsung menggantikan は, が, atau を (JANGAN ditulis はも atau をも!).',
        examples: [
          {
            japanese: 'アリさんは学生(がくせい)です。ブディさんも学生(がくせい)です。',
            romaji: 'Ari-san wa gakusei desu. Budi-san mo gakusei desu.',
            indonesian: 'Ari adalah siswa. Budi juga siswa.',
          },
        ],
      },
      {
        title: '2. Penegas Negatif Total ("Sama Sekali Tidak...")',
        babRef: 'Bab 5, 6, 10',
        formula: 'Kata Tanya (何/誰/どこ) + も + Bentuk Negatif',
        explanation:
          'Menggabungkan kata tanya dengan も + kalimat negatif menghasilkan arti "tidak apa-apa / tidak siapa-siapa / tidak ke mana-mana".',
        examples: [
          {
            japanese: '昨日(きのう)、どこも行(い)きませんでした。',
            romaji: 'Kinou, doko mo ikimasen deshita.',
            indonesian: 'Kemarin saya tidak pergi ke mana-mana.',
          },
          {
            japanese: '今朝(けさ)、何(なに)も食(た)べませんでした。',
            romaji: 'Kesa, nani mo tabemasen deshita.',
            indonesian: 'Tadi pagi saya tidak makan apa-apa.',
          },
        ],
      },
    ],
  },
  {
    id: 'ka',
    particle: 'か',
    reading: 'ka',
    level: 'N5–N4',
    shortSummary: 'Kalimat tanya, pilihan "atau", dan pertanyaan tak langsung',
    overview:
      'Selain menjadi tanda tanya di akhir kalimat sopan, か juga berarti "atau" di antara dua pilihan dan menandai anak kalimat tanya di Bab 40.',
    usages: [
      {
        title: '1. Penanda Kalimat Tanya & Pilihan "Atau"',
        babRef: 'Bab 1, 2, 34',
        formula: 'Kalimat + か | A か B か',
        explanation: 'Mengubah pernyataan menjadi pertanyaan atau menawarkan dua pilihan.',
        examples: [
          {
            japanese: 'コーヒーか紅茶(こうちゃ)を飲(の)みます。',
            romaji: 'Koohii ka koucha o nomimasu.',
            indonesian: 'Saya minum kopi atau teh.',
          },
        ],
      },
      {
        title: '2. Pertanyaan Tertanam ("Apakah... / ...atau tidak")',
        babRef: 'Bab 40',
        formula: 'Kalimat Biasa + か (どうか) + 分(わ)かりません / 知(し)っていますか',
        explanation:
          'Memasukkan kalimat tanya ke dalam kalimat yang lebih besar (pakai かどうか jika tidak ada kata tanya).',
        examples: [
          {
            japanese: '明日(あした)雨(あめ)が降(ふ)るかどうか分(わ)かりません。',
            romaji: 'Ashita ame ga furu ka dou ka wakarimasen.',
            indonesian: 'Saya tidak tahu apakah besok turun hujan atau tidak.',
          },
        ],
      },
    ],
  },
  {
    id: 'kara',
    particle: 'から',
    reading: 'kara',
    level: 'N5',
    shortSummary: 'Titik awal ("dari"), alasan ("karena"), & urutan ("setelah")',
    overview:
      'Partikel から sangat penting dan muncul sejak Bab 4 hingga Bab 16 dengan tiga makna utama yang harus dibedakan dari konteks sambungannya.',
    usages: [
      {
        title: '1. Titik Awal Waktu atau Tempat ("Dari")',
        babRef: 'Bab 4',
        formula: 'Waktu/Tempat + から',
        explanation:
          'Menunjukkan waktu atau tempat dimulainya sesuatu. Sering berpasangan dengan まで ("sampai").',
        examples: [
          {
            japanese: '仕事(しごと)は８時(はちじ)から５時(ごじ)までです。',
            romaji: 'Shigoto wa hachi-ji kara go-ji made desu.',
            indonesian: 'Pekerjaan dari jam 8 sampai jam 5.',
          },
          {
            japanese: 'インドネシアから来(き)ました。',
            romaji: 'Indoneshia kara kimashita.',
            indonesian: 'Saya datang dari Indonesia.',
          },
        ],
      },
      {
        title: '2. Menyatakan Alasan / Sebab ("Karena")',
        babRef: 'Bab 9',
        formula: 'Kalimat Alasan + から、Kalimat Akibat',
        explanation:
          'Meletakkan alasan di depan から, lalu diikuti akibat/kesimpulan di belakangnya.',
        examples: [
          {
            japanese: '時間(じかん)がありませんから、タクシーで行(い)きます。',
            romaji: 'Jikan ga arimasen kara, takushii de ikimasu.',
            indonesian: 'Karena tidak ada waktu, saya pergi naik taksi.',
          },
        ],
      },
      {
        title: '3. Urutan Aksi ("Setelah Selesai V1, Lalu V2")',
        babRef: 'Bab 16',
        formula: 'V1-て + から、V2',
        explanation:
          'Menekankan bahwa aksi V1 selesai lebih dulu, baru kemudian melakukan V2.',
        examples: [
          {
            japanese: '手(て)を洗(あら)ってから、ご飯(はん)を食(た)べます。',
            romaji: 'Te o aratte kara, gohan o tabemasu.',
            indonesian: 'Setelah mencuci tangan, saya makan.',
          },
        ],
      },
    ],
  },
  {
    id: 'made-madeni',
    particle: 'まで・までに',
    reading: 'made / made ni',
    level: 'N5',
    shortSummary: 'Batas akhir berkelanjutan ("sampai") vs batas tenggat ("paling lambat")',
    overview:
      'Dua partikel yang sering tertukar oleh pemula! まで menyatakan kegiatan yang TERUS berlangsung hingga titik waktu tertentu, sedangkan までに menyatakan DEADLINE (tenggat waktu selesai).',
    usages: [
      {
        title: '1. まで (Sampai — Aktivitas Berlangsung Terus)',
        babRef: 'Bab 4',
        formula: 'Waktu/Tempat + まで + Aksi Berkelanjutan',
        explanation:
          'Menunjukkan batas akhir ruang atau waktu di mana kegiatan berlangsung terus-menerus hingga titik tersebut.',
        examples: [
          {
            japanese: '午後(ごご)５時(ごじ)まで働(はたら)きます。',
            romaji: 'Gogo go-ji made hatarakimasu.',
            indonesian: 'Saya bekerja terus sampai jam 5 sore.',
          },
          {
            japanese: '家(うち)から駅(えき)まで歩(ある)いて１０分(じゅっぷん)かかります。',
            romaji: 'Uchi kara eki made aruite juppun kakarimasu.',
            indonesian: 'Dari rumah sampai stasiun jalan kaki butuh 10 menit.',
          },
        ],
      },
      {
        title: '2. までに (Paling Lambat / Sebelum Tenggat Waktu)',
        babRef: 'Bab 17',
        formula: 'Batas Waktu + までに + Aksi Selesai Sekali',
        explanation:
          'Menyatakan tenggat waktu maksimal sebuah tindakan harus sudah selesai dilakukan (bisa selesai kapan saja sebelum batas itu).',
        examples: [
          {
            japanese: '土曜日(どようび)までにこの本(ほん)を返(かえ)さなければなりません。',
            romaji: 'Doyoubi made ni kono hon o kaesanakereba narimasen.',
            indonesian: 'Buku ini harus dikembalikan paling lambat hari Sabtu.',
          },
        ],
      },
    ],
    comparisonNote: {
      title: 'Cara Mudah Membedakan まで vs までに',
      detail:
        '５時まで勉強します = belajar terus-terusan dari sekarang sampai jam 5. ５時までにレポートを出します = mengumpulkan laporan paling lambat jam 5 (jam 3 atau jam 4 pun boleh dikumpulkan).',
    },
  },
  {
    id: 'ya-nado',
    particle: 'や・など',
    reading: 'ya ... nado',
    level: 'N5',
    shortSummary: 'Menyebutkan sebagian contoh ("...dan lain-lain")',
    overview:
      'Berbeda dengan と yang menyebutkan daftar lengkap, や (sering ditutup など) dipakai saat kamu hanya menyebutkan 2–3 contoh perwakilan dari banyak benda lainnya.',
    usages: [
      {
        title: 'Menyebutkan Contoh Perwakilan Kata Benda',
        babRef: 'Bab 10',
        formula: 'N1 + や + N2 + (など)',
        explanation:
          'Bermakna "seperti N1, N2, dan lain-lain" (masih ada benda lain yang tidak disebutkan).',
        examples: [
          {
            japanese: 'かばんの中(なか)に本(ほん)やノートなどがあります。',
            romaji: 'Kaban no naka ni hon ya nooto nado ga arimasu.',
            indonesian: 'Di dalam tas ada buku, buku catatan, dan lain-lain.',
          },
        ],
      },
    ],
  },
  {
    id: 'yori-hodo',
    particle: 'より・ほど',
    reading: 'yori / hodo',
    level: 'N5–N4',
    shortSummary: 'Perbandingan ("daripada") & tingkat/kira-kira ("sekitar / semakin")',
    overview:
      'より menjadi standar perbandingan di Bab 12, sedangkan ほど menyatakan tingkat/perkiraan dan pola "semakin... semakin..." di Bab 35.',
    usages: [
      {
        title: '1. より (Lebih ... Daripada)',
        babRef: 'Bab 12',
        formula: 'N1 は N2 より + Kata Sifat です',
        explanation: 'Menunjukkan N1 memiliki sifat lebih tinggi daripada N2.',
        examples: [
          {
            japanese: '新幹線(しんかんせん)はバスより速(はや)いです。',
            romaji: 'Shinkansen wa basu yori hayai desu.',
            indonesian: 'Shinkansen lebih cepat daripada bus.',
          },
        ],
      },
      {
        title: '2. ほど (Kira-kira / Semakin... Semakin...)',
        babRef: 'Bab 30, 35',
        formula: 'V-ば V-辞書形 + ほど | Jumlah + ほど',
        explanation:
          'Dipakai untuk perkiraan jumlah sopan (sekitar) atau perbandingan progresif ("semakin dipelajari semakin menarik").',
        examples: [
          {
            japanese: '日本語(にほんご)は勉強(べんきょう)すればするほど面白(おもしろ)いです。',
            romaji: 'Nihongo wa benkyou sureba suru hodo omoshiroi desu.',
            indonesian: 'Bahasa Jepang semakin dipelajari semakin menarik.',
          },
        ],
      },
    ],
  },
  {
    id: 'ne-yo',
    particle: 'ね・よ',
    reading: 'ne / yo',
    level: 'N5',
    shortSummary: 'Partikel akhir percakapan: konfirmasi ramah (ね) & info baru (よ)',
    overview:
      'Partikel akhir ini membuat bahasa Jepang terdengar jauh lebih natural dan ramah seperti penutur asli.',
    usages: [
      {
        title: '1. ね ("...ya / ...kan?") — Empati & Konfirmasi',
        babRef: 'Bab 4',
        formula: 'Kalimat + ね',
        explanation:
          'Mengajak lawan bicara setuju atau menunjukkan rasa simpati/pengertian.',
        examples: [
          {
            japanese: '毎日(まいにち)残業(ざんぎょう)ですか。大変(たいへん)ですね。',
            romaji: 'Mainichi zangyou desu ka. Taihen desu ne.',
            indonesian: 'Lembur setiap hari? Berat sekali ya.',
          },
        ],
      },
      {
        title: '2. よ ("Lho / lho ya") — Memberi Informasi Baru / Menegaskan',
        babRef: 'Bab 5',
        formula: 'Kalimat + よ',
        explanation:
          'Memberi tahu sesuatu yang belum diketahui lawan bicara atau memberi saran ramah.',
        examples: [
          {
            japanese: 'このラーメンはとてもおいしいですよ。',
            romaji: 'Kono raamen wa totemo oishii desu yo.',
            indonesian: 'Ramen ini sangat enak lho.',
          },
        ],
      },
    ],
  },
  {
    id: 'dake-shika',
    particle: 'だけ・しか',
    reading: 'dake / shika',
    level: 'N5–N4',
    shortSummary: 'Pembatas "hanya": netral (だけ) vs bernuansa sedikit/negatif (しか)',
    overview:
      'Keduanya berarti "hanya", tetapi aturan tata bahasa dan nuansa perasaannya sangat berbeda!',
    usages: [
      {
        title: '1. だけ (Hanya — Netral, Diikuti Positif)',
        babRef: 'Bab 11',
        formula: 'N / Jumlah + だけ + Kalimat Positif',
        explanation: 'Menyatakan batasan secara objektif/netral.',
        examples: [
          {
            japanese: '休(やす)みは日曜日(にちようび)だけです。',
            romaji: 'Yasumi wa nichiyoubi dake desu.',
            indonesian: 'Hari liburnya hanya hari Minggu.',
          },
        ],
      },
      {
        title: '2. しか (Hanya / Cuma — WAJIB Diikuti Negatif)',
        babRef: 'Bab 27',
        formula: 'N / Jumlah + しか + Bentuk Negatif (～ません / ～ない)',
        explanation:
          'Menekankan rasa "sedikit sekali / cuma segitu". Kalimat di belakangnya WAJIB bentuk negatif!',
        examples: [
          {
            japanese: 'ひらがなしか書(か)けません。',
            romaji: 'Hiragana shika kakemasen.',
            indonesian: 'Saya cuma bisa menulis hiragana (yang lain tidak bisa).',
          },
        ],
      },
    ],
  },
  {
    id: 'node',
    particle: 'ので',
    reading: 'node',
    level: 'N4',
    shortSummary: 'Penanda alasan yang lebih sopan & objektif ("karena")',
    overview:
      'Mirip dengan から ("karena"), tetapi ので terasa jauh lebih halus, sopan, dan objektif sehingga sangat dianjurkan saat meminta izin, meminta maaf, atau wawancara kerja (Mensetsu).',
    usages: [
      {
        title: 'Menyatakan Alasan Secara Sopan & Objektif',
        babRef: 'Bab 39',
        formula: 'Bentuk Biasa (N / Adj-na + な) + ので、Kalimat',
        explanation:
          'Perhatikan sambungannya: Kata Benda & Kata Sifat-na WAJIB ditambah な sebelum ので (bukan だので!).',
        examples: [
          {
            japanese: '用事(ようじ)があるので、お先(さき)に失礼(しつれい)します。',
            romaji: 'Youji ga aru node, osaki ni shitsurei shimasu.',
            indonesian: 'Karena ada urusan, saya permisi pulang duluan.',
          },
          {
            japanese: '日本語(にほんご)が好(す)きなので、毎日(まいにち)勉強(べんきょう)しています。',
            romaji: 'Nihongo ga suki na node, mainichi benkyou shite imasu.',
            indonesian: 'Karena suka bahasa Jepang, saya belajar setiap hari.',
          },
        ],
      },
    ],
  },
  {
    id: 'noni',
    particle: 'のに',
    reading: 'noni',
    level: 'N4',
    shortSummary: '"Padahal..." (kecewa/heran) & "Untuk kegunaan..."',
    overview:
      'の + に muncul di dua bab N4 dengan arti yang berbeda jauh — sangat penting dikenali dari konteks kalimatnya!',
    usages: [
      {
        title: '1. "Padahal / Meskipun" (Bernuansa Heran atau Kecewa)',
        babRef: 'Bab 45',
        formula: 'Bentuk Biasa (N / Adj-na + な) + のに、Hasil Tak Terduga',
        explanation:
          'Menunjukkan fakta di belakang bertolak belakang dari harapan yang wajar berdasarkan kalimat depan.',
        examples: [
          {
            japanese: '一生懸命(いっしょうけんめい)勉強(べんきょう)したのに、試験(しけん)に不合格(ふごうかく)でした。',
            romaji: 'Isshoukenmei benkyou shita noni, shiken ni fugoukaku deshita.',
            indonesian: 'Padahal sudah belajar sekuat tenaga, ternyata tidak lulus ujian.',
          },
        ],
      },
      {
        title: '2. "Untuk Kegunaan / Memerlukan Waktu/Biaya"',
        babRef: 'Bab 42',
        formula: 'V-辞書形 / N + のに + 便利(べんり)です / 使(つか)います / かかります',
        explanation: 'Menjelaskan fungsi alat atau waktu/biaya yang dibutuhkan untuk suatu tujuan.',
        examples: [
          {
            japanese: 'このアプリは会話(かいわ)を練習(れんしゅう)するのに便利(べんり)です。',
            romaji: 'Kono apuri wa kaiwa o renshuu suru noni benri desu.',
            indonesian: 'Aplikasi ini praktis untuk melatih percakapan.',
          },
        ],
      },
    ],
  },
  {
    id: 'kedo',
    particle: 'けど・けれども',
    reading: 'kedo / keredomo',
    level: 'N5–N4',
    shortSummary: '"Tetapi" & penghalus pembukaan kalimat dalam percakapan',
    overview:
      'Versi percakapan lisan dari が. Sangat sering terdengar dalam obrolan sehari-hari maupun saat bertanya dengan sopan di Jepang.',
    usages: [
      {
        title: 'Penghubung Kontras & Pengantar Sopan',
        babRef: 'Bab 20, 26',
        formula: 'Kalimat 1 + けど / んですが、Kalimat 2',
        explanation:
          'Dipakai untuk menyambung dua hal berlawanan atau membuka topik/permintaan agar tidak terdengar terlalu langsung.',
        examples: [
          {
            japanese: '日本(にほん)の生活(せいかつ)は大変(たいへん)だけど、楽(たの)しいです。',
            romaji: 'Nihon no seikatsu wa taihen da kedo, tanoshii desu.',
            indonesian: 'Hidup di Jepang berat, tapi menyenangkan.',
          },
        ],
      },
    ],
  },
  {
    id: 'temo-demo',
    particle: 'ても・でも',
    reading: 'temo / demo',
    level: 'N5–N4',
    shortSummary: '"Walaupun / meskipun" & "kapanpun / siapapun / apapun"',
    overview:
      'Membentuk kalimat kontras hipotetis ("meskipun terjadi X, tetap Y") serta kata tak tentu menyeluruh.',
    usages: [
      {
        title: '1. "Walaupun / Meskipun" (～ても)',
        babRef: 'Bab 25',
        formula: 'V-て / Adj-i(くて) / Adj-na・N(で) + も、Kalimat',
        explanation:
          'Menunjukkan hasil tetap sama walaupun kondisi tertentu terjadi.',
        examples: [
          {
            japanese: '雨(あめ)が降(ふ)っても、会社(かいしゃ)へ行(い)きます。',
            romaji: 'Ame ga futte mo, kaisha e ikimasu.',
            indonesian: 'Walaupun hujan turun, saya tetap pergi ke perusahaan.',
          },
        ],
      },
      {
        title: '2. "Kapanpun / Dimanapun / Siapapun / Apapun"',
        babRef: 'Bab 26',
        formula: 'いつ / どこ / だれ / なん + でも',
        explanation: 'Menyatakan kebebasan penuh tanpa pengecualian.',
        examples: [
          {
            japanese: '分(わ)からないことがあったら、いつでも聞(き)いてください。',
            romaji: 'Wakaranai koto ga attara, itsudemo kiite kudasai.',
            indonesian: 'Kalau ada yang tidak dimengerti, silakan tanya kapan saja.',
          },
        ],
      },
    ],
  },
  {
    id: 'nagara',
    particle: 'ながら',
    reading: 'nagara',
    level: 'N4',
    shortSummary: '"Sambil" melakukan dua aksi bersamaan',
    overview:
      'Menghubungkan dua kata kerja yang dilakukan secara serentak oleh subjek yang sama; aksi utama berada di kata kerja belakang.',
    usages: [
      {
        title: 'Melakukan V2 Sambil V1',
        babRef: 'Bab 28',
        formula: 'V1-ます(buang ます) + ながら + V2 (Aksi Utama)',
        explanation:
          'V1 adalah aksi sampingan, sedangkan V2 adalah aksi utama yang sedang difokuskan.',
        examples: [
          {
            japanese: '音楽(おんがく)を聞(き)きながら、掃除(そうじ)します。',
            romaji: 'Ongaku o kikinagara, souji shimasu.',
            indonesian: 'Saya bersih-bersih sambil mendengarkan musik.',
          },
        ],
      },
    ],
  },
  {
    id: 'bakari',
    particle: 'ばかり',
    reading: 'bakari',
    level: 'N4',
    shortSummary: '"Baru saja" (secara perasaan) & "melulu"',
    overview:
      'Dipakai bersama bentuk V-た di Bab 46 untuk mengungkapkan bahwa suatu kejadian terasa masih sangat baru bagi pembicara (meski sudah lewat beberapa hari atau bulan).',
    usages: [
      {
        title: 'V-た ばかりです ("Baru Saja...")',
        babRef: 'Bab 46',
        formula: 'V-た + ばかりです',
        explanation:
          'Berbeda dengan V-たところです (baru beberapa detik/menit lalu), V-たばかりです bersifat subjektif — boleh dipakai untuk kejadian 1 bulan lalu jika terasa masih baru.',
        examples: [
          {
            japanese: '先月(せんげつ)、日本(にほん)へ来(き)たばかりです。',
            romaji: 'Sengetsu, Nihon e kita bakari desu.',
            indonesian: 'Saya baru saja datang ke Jepang bulan lalu.',
          },
        ],
      },
    ],
  },
];
