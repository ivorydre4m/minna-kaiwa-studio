import { ChapterBunpouGuide } from './types';

export const BUNPOU_DETAILS_1_TO_25: ChapterBunpouGuide[] = [
  {
    chapter: 1,
    level: 'N5',
    title: 'Perkenalan Diri (はじめまして)',
    summary: 'Dasar kalimat kata benda bentuk sopan (です / じゃありません / ですか), partikel は, も, の.',
    patterns: [
      {
        pattern: 'N1 は N2 です',
        meaning: 'N1 adalah N2',
        formula: '[Subjek/Topik] + は + [Kata Benda] + です',
        explanation:
          'Pola paling dasar dalam bahasa Jepang untuk memperkenalkan nama, pekerjaan, kebangsaan, atau status secara sopan. Partikel は dibaca "wa", dan です menunjukkan kesopanan.',
        examples: [
          {
            japanese: '私(わたし)はアリです。',
            romaji: 'Watashi wa Ari desu.',
            indonesian: 'Saya adalah Ari.',
          },
          {
            japanese: 'ミラーさんは会社員(かいしゃいん)です。',
            romaji: 'Miraa-san wa kaishain desu.',
            indonesian: 'Saudara Miller adalah pegawai perusahaan.',
          },
        ],
      },
      {
        pattern: 'N1 は N2 じゃありません / ではありません',
        meaning: 'N1 bukan N2',
        formula: '[Topik] + は + [Kata Benda] + じゃありません (lisan) / ではありません (formal)',
        explanation:
          'Bentuk negatif sopan dari です. じゃありません lebih sering dipakai dalam percakapan sehari-hari, sedangkan ではありません lebih resmi (misalnya saat wawancara atau tulisan).',
        examples: [
          {
            japanese: '私(わたし)は医者(いしゃ)じゃありません。学生(がくせい)です。',
            romaji: 'Watashi wa isha ja arimasen. Gakusei desu.',
            indonesian: 'Saya bukan dokter. Saya siswa.',
          },
        ],
      },
      {
        pattern: 'N1 は N2 ですか',
        meaning: 'Apakah N1 adalah N2?',
        formula: 'Kalimat + か (dengan intonasi naik di akhir)',
        explanation:
          'Menambahkan か di akhir kalimat langsung mengubah pernyataan menjadi pertanyaan tanpa mengubah urutan kata.',
        examples: [
          {
            japanese: 'あなたはインドネシア人(じん)ですか。',
            romaji: 'Anata wa Indoneshia-jin desu ka.',
            indonesian: 'Apakah Anda orang Indonesia?',
          },
        ],
      },
      {
        pattern: 'N も / N1 の N2',
        meaning: 'N juga / Kepemilikan & afiliasi',
        formula: 'N + も + ... | [Instansi/Pemilik] + の + [Status/Benda]',
        explanation:
          'Partikel も menggantikan は jika keterangannya sama dengan kalimat sebelumnya. Partikel の menghubungkan dua kata benda di mana N1 menerangkan afiliasi N2.',
        examples: [
          {
            japanese: 'アリさんも東京大学(とうきょうだいがく)の学生(がくせい)です。',
            romaji: 'Ari-san mo Toukyou Daigaku no gakusei desu.',
            indonesian: 'Ari juga mahasiswa Universitas Tokyo.',
          },
        ],
      },
    ],
  },
  {
    chapter: 2,
    level: 'N5',
    title: 'Kata Tunjuk Benda (これ・それ・あれ / この・その・あの)',
    summary: 'Membedakan kata tunjuk benda berdasarkan jarak (dekat pembicara, dekat lawan bicara, jauh dari keduanya) serta pilihan S1 か S2 か.',
    patterns: [
      {
        pattern: 'これ / それ / あれ は N です',
        meaning: 'Ini / Itu (dekat lawan) / Itu (jauh) adalah N',
        formula: 'これ (dekat saya) / それ (dekat kamu) / あれ (jauh dari kita) + は + N です',
        explanation:
          'Digunakan untuk menunjuk benda secara mandiri TANPA diikuti kata benda langsung di belakangnya.',
        note: 'これ/それ/あれ langsung diikuti partikel は/が/を, TIDAK BOLEH langsung diikuti kata benda (salah: これ本 → benar: この本).',
        examples: [
          {
            japanese: 'これは辞書(じしょ)です。',
            romaji: 'Kore wa jisho desu.',
            indonesian: 'Ini adalah kamus.',
          },
          {
            japanese: 'それは何(なん)ですか。',
            romaji: 'Sore wa nan desu ka.',
            indonesian: 'Itu (yang dekat kamu) apa?',
          },
        ],
      },
      {
        pattern: 'この / その / あの + Kata Benda',
        meaning: 'N ini / N itu (dekat lawan) / N itu (jauh)',
        formula: 'この / その / あの + N + は + Keterangan',
        explanation:
          'WAJIB langsung diikuti kata benda di belakangnya! Digunakan saat nama benda sudah disebut bersama kata tunjuknya (mis. "buku ini", "tas itu").',
        note: 'Bedanya: これ (ini [sendirian]) vs この本 (buku ini). その selalu menunjuk benda yang dekat lawan bicara atau baru saja disebutkan.',
        examples: [
          {
            japanese: 'この本(ほん)は私(わたし)のです。',
            romaji: 'Kono hon wa watashi no desu.',
            indonesian: 'Buku ini milik saya.',
          },
          {
            japanese: 'そのかばんはだれのですか。',
            romaji: 'Sono kaban wa dare no desu ka.',
            indonesian: 'Tas itu milik siapa?',
          },
          {
            japanese: 'あの車(くるま)は田中(たなか)さんのです。',
            romaji: 'Ano kuruma wa Tanaka-san no desu.',
            indonesian: 'Mobil yang di sana itu milik Tanaka.',
          },
        ],
      },
      {
        pattern: 'S1 か、S2 か (Pilihan) & そうです / ちがいます',
        meaning: 'Apakah S1 atau S2? / Betul / Bukan',
        formula: 'N1 ですか、N2 ですか',
        explanation:
          'Digunakan untuk menanyakan pilihan di antara dua kemungkinan. Untuk menjawab pertanyaan ya/tidak tentang kata benda, gunakan はい、そうです (ya, betul) atau いいえ、ちがいます (bukan/salah).',
        examples: [
          {
            japanese: 'これは「１」ですか、「７」ですか。',
            romaji: 'Kore wa "ichi" desu ka, "nana" desu ka.',
            indonesian: 'Ini angka "1" atau "7"?',
          },
        ],
      },
    ],
  },
  {
    chapter: 3,
    level: 'N5',
    title: 'Kata Tunjuk Tempat & Harga (ここ・そこ・あそこ / こちら)',
    summary: 'Menunjuk tempat, menanyakan lokasi & asal negara/perusahaan, menanyakan harga, dan meminta barang.',
    patterns: [
      {
        pattern: 'ここ / そこ / あそこ / どこ (Sopan: こちら・そちら・あちら・どちら)',
        meaning: 'Di sini / Di situ / Di sana / Di mana',
        formula: 'Tempat (ここ/そこ/あそこ) は N です | N は Tempat です',
        explanation:
          'Menunjukkan lokasi ruang. Bentuk こちら/そちら/あちら/どちら adalah versi lebih sopan untuk arah, tempat, sekaligus dipakai menanyakan negara/perusahaan asal (お国はどちらですか).',
        examples: [
          {
            japanese: 'お手洗(てあら)いはあそこです。',
            romaji: 'Otearai wa asoko desu.',
            indonesian: 'Toiletnya ada di sana.',
          },
          {
            japanese: 'お国(くに)はどちらですか。',
            romaji: 'Okuni wa dochira desu ka.',
            indonesian: 'Negara asal Anda dari mana? (sopan)',
          },
        ],
      },
      {
        pattern: 'いくらですか & ～をください',
        meaning: 'Berapa harganya? & Tolong berikan ~',
        formula: 'N は いくらですか | N を ください',
        explanation:
          'Pola belanja dasar di toko Jepang untuk menanyakan harga barang dan memesan/membeli barang.',
        examples: [
          {
            japanese: 'この靴(くつ)はいくらですか。',
            romaji: 'Kono kutsu wa ikura desu ka.',
            indonesian: 'Sepatu ini berapa harganya?',
          },
          {
            japanese: 'じゃ、これをください。',
            romaji: 'Ja, kore o kudasai.',
            indonesian: 'Kalau begitu, tolong berikan yang ini.',
          },
        ],
      },
    ],
  },
  {
    chapter: 4,
    level: 'N5',
    title: 'Waktu, Kata Kerja Sopan & Rentang (～ます・～から～まで)',
    summary: 'Konjugasi kata kerja sopan (sekarang, negatif, lampau), titik waktu に, dan rentang から～まで.',
    patterns: [
      {
        pattern: 'V-ます / V-ません / V-ました / V-ませんでした',
        meaning: 'Melakukan / Tidak / Sudah / Tidak (lampau)',
        formula: 'Positif: ～ます | Negatif: ～ません | Lampau: ～ました | Lampau Negatif: ～ませんでした',
        explanation:
          '4 bentuk dasar kata kerja sopan (Teineigo). Bentuk ～ます dipakai untuk kebiasaan sekarang sekaligus rencana masa depan.',
        examples: [
          {
            japanese: '毎日(まいにち)日本語(にほんご)を勉強(べんきょう)します。',
            romaji: 'Mainichi Nihongo o benkyou shimasu.',
            indonesian: 'Setiap hari saya belajar bahasa Jepang.',
          },
          {
            japanese: '昨日(きのう)は勉強(べんきょう)しませんでした。',
            romaji: 'Kinou wa benkyou shimasen deshita.',
            indonesian: 'Kemarin saya tidak belajar.',
          },
        ],
      },
      {
        pattern: 'N1 から N2 まで',
        meaning: 'Dari N1 sampai N2',
        formula: '[Waktu/Tempat Awal] + から + [Waktu/Tempat Akhir] + まで (+ です / Kata Kerja)',
        explanation:
          'Menunjukkan rentang awal (から = dari) hingga batas akhir (まで = sampai) untuk jam buka, hari kerja, jam belajar, maupun jarak tempat. Keduanya juga bisa dipakai sendiri-sendiri (mis. ９時から = mulai jam 9).',
        note: 'Bisa langsung ditutup です (９時から５時までです) atau diikuti kata kerja (９時から５時まで働きます).',
        examples: [
          {
            japanese: '日本語(にほんご)の勉強(べんきょう)は朝(あさ)８時(はちじ)から午後(ごご)４時(よじ)までです。',
            romaji: 'Nihongo no benkyou wa asa hachi-ji kara gogo yo-ji made desu.',
            indonesian: 'Belajar bahasa Jepang dari jam 8 pagi sampai jam 4 sore.',
          },
          {
            japanese: '月曜日(げつようび)から金曜日(きんようび)まで働(はたら)きます。',
            romaji: 'Getsuyoubi kara kinyoubi made hatarakimasu.',
            indonesian: 'Saya bekerja dari hari Senin sampai hari Jumat.',
          },
        ],
      },
      {
        pattern: 'Waktu に V-ます',
        meaning: 'Melakukan V pada waktu...',
        formula: '[Jam / Hari / Tanggal spesifik] + に + V-ます',
        explanation:
          'Partikel に menandai titik waktu pasti. Tidak digunakan pada 今日, 明日, 昨日, 毎日, 毎朝.',
        examples: [
          {
            japanese: '毎晩(まいばん)１１時(じゅういちじ)に寝(ね)ます。',
            romaji: 'Maiban juuichi-ji ni nemasu.',
            indonesian: 'Setiap malam saya tidur pukul 11.',
          },
        ],
      },
    ],
  },
  {
    chapter: 5,
    level: 'N5',
    title: 'Perpindahan, Transportasi & Partner (へ・で・と)',
    summary: 'Kata kerja pergi/datang/pulang, sarana transportasi, melakukan kegiatan bersama orang lain, dan kapan (いつ).',
    patterns: [
      {
        pattern: 'Tempat へ 行(い)きます / 来(き)ます / 帰(かえ)ります',
        meaning: 'Pergi / Datang / Pulang ke Tempat',
        formula: '[Tempat Tujuan] + へ (dibaca "e") + 行きます / 来ます / 帰ります',
        explanation:
          'Menyatakan perpindahan menuju suatu lokasi. Untuk "tidak pergi ke mana-mana", gunakan どこ [へ] も 行きません.',
        examples: [
          {
            japanese: '明日(あした)、東京(とうきょう)へ行(い)きます。',
            romaji: 'Ashita, Toukyou e ikimasu.',
            indonesian: 'Besok saya akan pergi ke Tokyo.',
          },
        ],
      },
      {
        pattern: 'Kendaraan で / Orang と',
        meaning: 'Naik kendaraan... / Bersama orang...',
        formula: '[Kendaraan] + で + 行きます | [Orang] + と + V-ます',
        explanation:
          'で menandai sarana transportasi (バスで, 電車で, 自転車で), kecuali jalan kaki langsung 歩いて (tanpa で). と menandai partner, sedangkan sendirian memakai 一人で (tanpa と).',
        examples: [
          {
            japanese: '友達(ともだち)と新幹線(しんかんせん)で京都(きょうと)へ行(い)きました。',
            romaji: 'Tomodachi to Shinkansen de Kyouto e ikimashita.',
            indonesian: 'Saya pergi ke Kyoto naik Shinkansen bersama teman.',
          },
        ],
      },
    ],
  },
  {
    chapter: 6,
    level: 'N5',
    title: 'Objek Langsung, Tempat Aktivitas & Ajakan (を・で・ませんか・ましょう)',
    summary: 'Kata kerja transitif dengan を, lokasi aktivitas で, serta mengajak secara sopan (～ませんか / ～ましょう).',
    patterns: [
      {
        pattern: 'Objek を V-ます & Tempat で V-ます',
        meaning: 'Melakukan V terhadap Objek di Tempat',
        formula: '[Tempat] + で + [Objek] + を + V-ます',
        explanation:
          'Partikel で menandai tempat berlangsungnya aktivitas, dan を menandai benda/kegiatan yang dikenai aksi.',
        examples: [
          {
            japanese: 'スーパーで野菜(やさい)と果物(くだもの)を買(か)います。',
            romaji: 'Suupaa de yasai to kudamono o kaimasu.',
            indonesian: 'Saya membeli sayur dan buah di supermarket.',
          },
        ],
      },
      {
        pattern: 'V-ませんか vs V-ましょう',
        meaning: 'Maukah ~? (Ajakan sopan) vs Ayo ~! (Ajakan langsung)',
        formula: 'V-ます → V-ませんか (menanyakan kesediaan) | V-ましょう (mengajak / menyetujui)',
        explanation:
          'V-ませんか lebih halus karena menghargai pilihan lawan bicara. V-ましょう dipakai saat mengajak langsung atau menjawab setuju (ええ、食べましょう!).',
        examples: [
          {
            japanese: '一緒(いっしょ)に昼(ひる)ご飯(はん)を食(た)べませんか。',
            romaji: 'Issho ni hirugohan o tabemasen ka.',
            indonesian: 'Maukah makan siang bersama?',
          },
          {
            japanese: 'ええ、食(た)べましょう。',
            romaji: 'Ee, tabemashou.',
            indonesian: 'Ya, ayo makan!',
          },
        ],
      },
    ],
  },
  {
    chapter: 7,
    level: 'N5',
    title: 'Alat, Memberi & Menerima (で・あげます・もらいます・もう)',
    summary: 'Menggunakan alat/bahasa, arah memberi dan menerima benda/ilmu, serta "sudah / belum".',
    patterns: [
      {
        pattern: 'Alat / Bahasa で V-ます',
        meaning: 'Melakukan V menggunakan alat / dalam bahasa...',
        formula: '[Alat / Bahasa] + で + V-ます',
        explanation: 'Menyatakan instrumen atau media bahasa yang dipakai.',
        examples: [
          {
            japanese: 'パソコンでメールを書(か)きます。',
            romaji: 'Pasokon de meeru o kakimasu.',
            indonesian: 'Saya menulis email dengan laptop.',
          },
        ],
      },
      {
        pattern: 'Orang に N を あげます / もらいます',
        meaning: 'Memberi kepada / Menerima dari',
        formula: '[Penerima] に N を あげます / 貸(か)します / 教(おし)えます | [Pemberi] に(から) N を もらいます / 借(か)ります / 習(なら)います',
        explanation:
          'あげます dipakai saat saya/orang lain memberi ke pihak luar (TIDAK boleh dipakai saat orang memberi kepada "saya" — itu memakai くれます di Bab 24!). もらいます dipakai saat subjek menerima dari orang lain.',
        examples: [
          {
            japanese: '誕生(たんじょう)日(び)に母(はは)に花(はな)をあげました。',
            romaji: 'Tanjoubi ni haha ni hana o agemashita.',
            indonesian: 'Pada hari ulang tahun, saya memberi bunga kepada ibu.',
          },
          {
            japanese: '友達(ともだち)に日本語(にほんご)の本(ほん)を借(か)りました。',
            romaji: 'Tomodachi ni Nihongo no hon o karimashita.',
            indonesian: 'Saya meminjam buku bahasa Jepang dari teman.',
          },
        ],
      },
      {
        pattern: 'もう V-ましたか → はい、もう V-ました / いいえ、まだです',
        meaning: 'Apakah sudah ~? → Ya sudah / Belum',
        formula: 'もう + V-ました (sudah) | いいえ、まだです (belum)',
        explanation: 'Jangan jawab "いいえ、食べませんでした" untuk pertanyaan もう — jawaban yang tepat adalah いいえ、まだです.',
        examples: [
          {
            japanese: 'もう昼(ひる)ご飯(はん)を食(た)べましたか。— いいえ、まだです。',
            romaji: 'Mou hirugohan o tabemashita ka. — Iie, mada desu.',
            indonesian: 'Apakah sudah makan siang? — Belum.',
          },
        ],
      },
    ],
  },
  {
    chapter: 8,
    level: 'N5',
    title: 'Kata Sifat-i & Kata Sifat-na (い形容詞・な形容詞)',
    summary: 'Aturan konjugasi positif/negatif kata sifat-i dan kata sifat-na, menerangkan kata benda, serta とても / あまり.',
    patterns: [
      {
        pattern: 'Kata Sifat-na (～です / ～じゃありません / ～な N)',
        meaning: 'Sifat golongan-na (きれい, 静か, 元気, 有名, 便利, 親切)',
        formula: 'Positif: Adj-na です | Negatif: Adj-na じゃありません | Sebelum N: Adj-na + な + N',
        explanation:
          'Walaupun きれい dan ゆうめい berakhiran huruf い, keduanya adalah kata sifat-NA! Saat menerangkan kata benda di belakangnya, wajib diselipkan な.',
        examples: [
          {
            japanese: '京都(きょうと)は静(しず)かな町(まち)です。',
            romaji: 'Kyouto wa shizuka na machi desu.',
            indonesian: 'Kyoto adalah kota yang tenang.',
          },
        ],
      },
      {
        pattern: 'Kata Sifat-i (～いです / ～くないです / ～い N)',
        meaning: 'Sifat golongan-i (大きい, 暑い, 難しい, おいしい, いい)',
        formula: 'Positif: Adj-i です | Negatif: buang い + くないです (Pengecualian: いい → よくないです)',
        explanation:
          'Saat menerangkan kata benda langsung ditempelkan tanpa な. Untuk negasi, huruf い terakhir berubah menjadi くないです.',
        note: 'あまり ("tidak begitu") WAJIB diikuti bentuk negatif! Contoh: あまり高くないです (tidak begitu mahal).',
        examples: [
          {
            japanese: '今日(きょう)はあまり暑(あつ)くないです。',
            romaji: 'Kyou wa amari atsukunai desu.',
            indonesian: 'Hari ini tidak begitu panas.',
          },
        ],
      },
      {
        pattern: 'どうですか / どんな N ですか / S1 が、S2',
        meaning: 'Bagaimana? / N yang seperti apa? / ...tetapi...',
        formula: 'N は どうですか | どんな + N ですか',
        explanation:
          'どうですか menanyakan kesan umum; どんな selalu diikuti kata benda untuk menanyakan jenis/sifat spesifik.',
        examples: [
          {
            japanese: '日本(にほん)の生活(せいかつ)はどうですか。— 忙(いそが)しいですが、楽(たの)しいです。',
            romaji: 'Nihon no seikatsu wa dou desu ka. — Isogashii desu ga, tanoshii desu.',
            indonesian: 'Bagaimana kehidupan di Jepang? — Sibuk, tetapi menyenangkan.',
          },
        ],
      },
    ],
  },
  {
    chapter: 9,
    level: 'N5',
    title: 'Kesukaan, Kemahiran & Alasan (が好(す)き・上手(じょうず)・～から)',
    summary: 'Menggunakan partikel が untuk suka/benci/pandai/mengerti/punya, tingkat kemampuan, dan alasan ～から.',
    patterns: [
      {
        pattern: 'N が 好(す)き / 嫌(きら)い / 上手(じょうず) / 下手(へた) / 分(わ)かります / あります',
        meaning: 'Suka / Benci / Pandai / Tidak pandai / Mengerti / Mempunyai N',
        formula: 'Orang は + N + が + 好きです / 分かります / あります',
        explanation:
          'Semua objek kesukaan, kemampuan, kepemilikan waktu/uang menggunakan partikel が.',
        examples: [
          {
            japanese: '日本語(にほんご)が少(すこ)し分(わ)かります。',
            romaji: 'Nihongo ga sukoshi wakarimasu.',
            indonesian: 'Saya mengerti bahasa Jepang sedikit.',
          },
          {
            japanese: '細(こま)かいお金(かね)がありません。',
            romaji: 'Komakai okane ga arimasen.',
            indonesian: 'Saya tidak punya uang receh.',
          },
        ],
      },
      {
        pattern: 'S1 から、S2 & どうしてですか',
        meaning: 'Karena S1, maka S2 / Mengapa?',
        formula: '[Alasan] + から、[Akibat/Kesimpulan]',
        explanation:
          'Menjelaskan sebab-akibat. Jika menjawab pertanyaan どうしてですか ("Kenapa?"), tutup kalimat alasan dengan ～からです.',
        examples: [
          {
            japanese: '明日(あした)試験(しけん)がありますから、今晩(こんばん)勉強(べんきょう)します。',
            romaji: 'Ashita shiken ga arimasu kara, konban benkyou shimasu.',
            indonesian: 'Karena besok ada ujian, malam ini saya belajar.',
          },
        ],
      },
    ],
  },
  {
    chapter: 10,
    level: 'N5',
    title: 'Keberadaan & Posisi (あります・います・上/下/前/後)',
    summary: 'Membedakan あります (benda mati) vs います (makhluk hidup), letak benda, dan partikel や～など.',
    patterns: [
      {
        pattern: 'Tempat に N が あります / います',
        meaning: 'Di Tempat ada N',
        formula: '[Tempat] + に + [Benda Mati] が あります | [Makhluk Hidup] が います',
        explanation:
          'あります dipakai untuk benda mati, tanaman, dan acara; います khusus untuk manusia dan hewan. Jika N dijadikan topik di depan: N は Tempat に あります/います.',
        examples: [
          {
            japanese: '事務所(じむしょ)に田中(たなか)さんがいます。',
            romaji: 'Jimusho ni Tanaka-san ga imasu.',
            indonesian: 'Di kantor ada saudara Tanaka.',
          },
          {
            japanese: '銀行(ぎんこう)は駅(えき)の近(ちか)くにあります。',
            romaji: 'Ginkou wa eki no chikaku ni arimasu.',
            indonesian: 'Bank ada di dekat stasiun.',
          },
        ],
      },
      {
        pattern: 'N1 の Posisi に N2 が あります / います',
        meaning: 'Di [atas/bawah/depan/belakang/sebelah/dalam] N1 ada N2',
        formula: 'N1 + の + (上/下/前/後ろ/右/左/中/外/隣/近く/間) + に + N2 が あります/います',
        explanation: 'Menjelaskan posisi relatif suatu benda/bangunan secara detail.',
        examples: [
          {
            japanese: 'ポストは郵便局(ゆうびんきょく)の前(まえ)にあります。',
            romaji: 'Posuto wa yuubinkyoku no mae ni arimasu.',
            indonesian: 'Kotak surat ada di depan kantor pos.',
          },
        ],
      },
    ],
  },
  {
    chapter: 11,
    level: 'N5',
    title: 'Kata Bantu Bilangan & Durasi (いくつ・～人・～時間・かかります)',
    summary: 'Satuan hitung Jepang, frekuensi ～に～回, durasi waktu/biaya (かかります), dan pembatas ～だけ.',
    patterns: [
      {
        pattern: 'Kata Bantu Bilangan (ひとつ～とお / ～人 / ～台 / ～枚 / ～回)',
        meaning: 'Menghitung benda umum, orang, mesin, benda tipis, dan frekuensi',
        formula: 'Objek を [Jumlah + Satuan] V-ます (tanpa partikel setelah satuan)',
        explanation:
          'Kata bilangan diletakkan tepat sebelum kata kerja tanpa partikel. ひとり (1 orang), ふたり (2 orang), さんにん (3 orang~).',
        examples: [
          {
            japanese: 'りんごを４(よっ)つ買(か)いました。',
            romaji: 'Ringo o yottsu kaimashita.',
            indonesian: 'Saya membeli 4 buah apel.',
          },
          {
            japanese: '家族(かぞく)は５人(ごにん)います。',
            romaji: 'Kazoku wa gonin imasu.',
            indonesian: 'Keluarga saya ada 5 orang.',
          },
        ],
      },
      {
        pattern: 'Durasi かかります & Periode に ～回',
        meaning: 'Memerlukan waktu/biaya... & Frekuensi per periode',
        formula: 'Tempat から Tempat まで [Durasi/Biaya] かかります | [Periode] に [Jumlah]回 V-ます',
        explanation:
          'かかります menyatakan waktu tempuh atau uang yang diperlukan (tanpa partikel に setelah durasi).',
        examples: [
          {
            japanese: 'インドネシアから日本(にほん)まで飛行機(ひこうき)で７時間(ななじかん)ぐらいかかります。',
            romaji: 'Indoneshia kara Nihon made hikouki de nanajikan gurai kakarimasu.',
            indonesian: 'Dari Indonesia ke Jepang naik pesawat memerlukan sekitar 7 jam.',
          },
        ],
      },
    ],
  },
  {
    chapter: 12,
    level: 'N5',
    title: 'Bentuk Lampau Kata Sifat & Perbandingan (～より・どちら・一番)',
    summary: 'Konjugasi lampau kata benda/sifat-na/sifat-i serta 3 pola perbandingan dan superlatif.',
    patterns: [
      {
        pattern: 'Bentuk Lampau Kata Benda, Sifat-na & Sifat-i',
        meaning: 'Dulu / Kemarin bersifat...',
        formula: 'N/Adj-na: ～でした / ～じゃありませんでした | Adj-i: buang い + ～かったです / ～くなかったです',
        explanation:
          'Pengecualian penting: いい (bagus) → よかった です (lampau positif) / よくなかった です (lampau negatif).',
        examples: [
          {
            japanese: '昨日(きのう)の天気(てんき)はとてもよかったです。',
            romaji: 'Kinou no tenki wa totemo yokatta desu.',
            indonesian: 'Cuaca kemarin sangat bagus.',
          },
        ],
      },
      {
        pattern: 'N1 は N2 より Adj / N1 と N2 と どちらが Adj / Kategori で 一番(いちばん)',
        meaning: 'Lebih dari / Mana yang lebih / Yang paling',
        formula: 'N1 は N2 より Adj | N1 と N2 と どちらが Adj ですか → N のほうが Adj | Kategori で 何/どこ が 一番 Adj',
        explanation:
          'Tiga tingkat perbandingan lengkap: membandingkan langsung (より), memilih di antara 2 hal (どちら → ～のほうが), dan paling unggul di antara 3+ hal (一番).',
        examples: [
          {
            japanese: '日本(にほん)はインドネシアより寒(さむ)いです。',
            romaji: 'Nihon wa Indoneshia yori samui desu.',
            indonesian: 'Jepang lebih dingin daripada Indonesia.',
          },
          {
            japanese: '季節(きせつ)で春(はる)が一番(いちばん)好(す)きです。',
            romaji: 'Kisetsu de haru ga ichiban suki desu.',
            indonesian: 'Di antara musim, saya paling suka musim semi.',
          },
        ],
      },
    ],
  },
  {
    chapter: 13,
    level: 'N5',
    title: 'Keinginan & Tujuan Pergi (欲(ほ)しい・～たい・～に行(い)きます)',
    summary: 'Menyatakan ingin benda (欲しい), ingin melakukan aksi (～たい), dan pergi untuk tujuan tertentu.',
    patterns: [
      {
        pattern: 'N が 欲(ほ)しいです & V-ます(stem) + たいです',
        meaning: 'Ingin benda N / Ingin melakukan V',
        formula: 'N + が + 欲しいです | Objek を/が + V-stem + たいです',
        explanation:
          '欲しい khusus untuk menginginkan BENDA (kata sifat-i, negatif: 欲しくない). V-たい untuk menginginkan AKSI (juga berubah seperti kata sifat-i: 食べたくない, 食べたかった).',
        note: 'Keduanya hanya dipakai untuk keinginan pembicara ("saya") atau bertanya langsung ke lawan bicara ("kamu"), tidak untuk orang ketiga.',
        examples: [
          {
            japanese: '新(あたら)しいパソコンが欲(ほ)しいです。',
            romaji: 'Atarashii pasokon ga hoshii desu.',
            indonesian: 'Saya ingin laptop baru.',
          },
          {
            japanese: '日本(にほん)で働(はたら)きたいです。',
            romaji: 'Nihon de hatarakitai desu.',
            indonesian: 'Saya ingin bekerja di Jepang.',
          },
        ],
      },
      {
        pattern: 'Tempat へ [V-stem / N] に 行(い)きます・来(き)ます・帰(かえ)ります',
        meaning: 'Pergi / datang / pulang ke Tempat untuk tujuan...',
        formula: 'Tempat へ + [V-ます(buang ます) atau Kata Benda Aksi] + に + 行きます/来ます/帰ります',
        explanation: 'Menyatakan maksud spesifik dari perjalanan.',
        examples: [
          {
            japanese: '日本(にほん)へ仕事(しごと)の勉強(べんきょう)に来(き)ました。',
            romaji: 'Nihon e shigoto no benkyou ni kimashita.',
            indonesian: 'Saya datang ke Jepang untuk belajar pekerjaan.',
          },
          {
            japanese: '京都(きょうと)へ桜(さくら)を見(み)に行(い)きます。',
            romaji: 'Kyouto e sakura o mi ni ikimasu.',
            indonesian: 'Saya pergi ke Kyoto untuk melihat sakura.',
          },
        ],
      },
    ],
  },
  {
    chapter: 14,
    level: 'N5',
    title: 'Bentuk-Te, Permintaan & Sedang Berlangsung (～てください・～ています)',
    summary: 'Salah satu bab terpenting N5: konjugasi Bentuk-Te (V-て), meminta tolong, menawarkan bantuan, dan aksi sedang berlangsung.',
    patterns: [
      {
        pattern: 'Aturan Perubahan Bentuk-Te (V-て)',
        meaning: 'Kunci untuk puluhan pola kalimat Jepang selanjutnya',
        formula: 'Grup 1: い/ち/り→って, み/び/に→んで, き→いて (例外: 行って), ぎ→いで, し→して | Grup 2: ます→て | Grup 3: します→して, 来ます→来て',
        explanation:
          'Wajib dikuasai karena dipakai di Bab 14, 15, 16, 24, 29, 30, 40, dan seterusnya.',
        examples: [
          {
            japanese: '書(か)きます → 書(か)いて ｜ 飲(の)みます → 飲(の)んで ｜ 食(た)べます → 食(た)べて',
            romaji: 'kakimasu -> kaite | nomimasu -> nonde | tabemasu -> tabete',
            indonesian: 'Menulis | Minum | Makan (Bentuk-Te)',
          },
        ],
      },
      {
        pattern: 'V-てください & V-ています (Sedang)',
        meaning: 'Tolong lakukan V / Sedang melakukan V',
        formula: 'V-て + ください (permintaan/instruksi) | V-て + います (sedang berlangsung saat ini)',
        explanation:
          'V-てください meminta lawan bicara melakukan sesuatu dengan sopan. V-ています menunjukkan kegiatan yang sedang terjadi sekarang.',
        examples: [
          {
            japanese: 'もう一度(いちど)ゆっくり話(はな)してください。',
            romaji: 'Mou ichido yukkuri hanashite kudasai.',
            indonesian: 'Tolong bicara sekali lagi pelan-pelan.',
          },
          {
            japanese: '今(いま)、日本語(にほんご)を勉強(べんきょう)しています。',
            romaji: 'Ima, Nihongo o benkyou shite imasu.',
            indonesian: 'Sekarang saya sedang belajar bahasa Jepang.',
          },
        ],
      },
      {
        pattern: 'V-ましょうか',
        meaning: 'Maukah saya bantu ~?',
        formula: 'V-ます(stem) + ましょうか',
        explanation: 'Menawarkan bantuan secara ramah kepada lawan bicara.',
        examples: [
          {
            japanese: '荷物(にもつ)を持(も)ちましょうか。',
            romaji: 'Nimotsu o mochimashou ka.',
            indonesian: 'Maukah saya bantu bawakan barangnya?',
          },
        ],
      },
    ],
  },
  {
    chapter: 15,
    level: 'N5',
    title: 'Izin, Larangan & Status Menetap (～てもいい・～てはいけません・～ています)',
    summary: 'Meminta izin, menyatakan larangan, dan V-ています untuk status pekerjaan/tempat tinggal/pernikahan.',
    patterns: [
      {
        pattern: 'V-てもいいですか & V-てはいけません',
        meaning: 'Bolehkah ~? & Tidak boleh / Dilarang ~',
        formula: 'Izin: V-て + もいいですか | Larangan: V-て + はいけません',
        explanation:
          'Sangat sering dipakai di tempat kerja atau tempat umum Jepang untuk menanyakan aturan atau larangan.',
        examples: [
          {
            japanese: 'ここで写真(しゃしん)を撮(と)ってもいいですか。',
            romaji: 'Koko de shashin o tottemo ii desu ka.',
            indonesian: 'Bolehkah saya mengambil foto di sini?',
          },
          {
            japanese: 'ここでたばこを吸(す)ってはいけません。',
            romaji: 'Koko de tabako o sutte wa ikemasen.',
            indonesian: 'Di sini tidak boleh merokok.',
          },
        ],
      },
      {
        pattern: 'V-ています (Status / Profesi / Pengetahuan)',
        meaning: 'Menyatakan keadaan menetap (tinggal, menikah, tahu, bekerja di)',
        formula: '住(す)んでいます / 結婚(けっこん)しています / 知(し)っています / 持(も)っています',
        explanation:
          'Berbeda dengan Bab 14 ("sedang"), di sini V-ています menyatakan status yang terus berlanjut. Perhatian: negatif dari 知っています adalah 知りません (bukan 知っていません!).',
        examples: [
          {
            japanese: '私(わたし)はジャカルタに住(す)んでいます。',
            romaji: 'Watashi wa Jakaruta ni sunde imasu.',
            indonesian: 'Saya tinggal di Jakarta.',
          },
        ],
      },
    ],
  },
  {
    chapter: 16,
    level: 'N5',
    title: 'Urutan Aksi & Menyambung Kata Sifat (～て、～て / ～てから)',
    summary: 'Menyambung beberapa aksi berurutan, menyambung kata sifat, dan menjelaskan ciri fisik (N1 は N2 が Adj).',
    patterns: [
      {
        pattern: 'V1-て、V2-て、V3-ます & V1-てから、V2',
        meaning: 'Melakukan V1, lalu V2, lalu V3 / Setelah V1 selesai, baru V2',
        formula: 'V1-て、V2-ます | V1-てから、V2-ます',
        explanation:
          'Bentuk-Te menggabungkan aksi berurutan secara kronologis. V1-てから memberi penekanan kuat bahwa V1 selesai dulu baru V2 dilakukan.',
        examples: [
          {
            japanese: '朝(あさ)起(お)きて、シャワーを浴(あ)びて、会社(かいしゃ)へ行(い)きます。',
            romaji: 'Asa okite, shawaa o abite, kaisha e ikimasu.',
            indonesian: 'Pagi bangun, mandi shower, lalu pergi ke perusahaan.',
          },
          {
            japanese: '仕事(しごと)が終(お)わってから、買(か)い物(もの)に行(い)きます。',
            romaji: 'Shigoto ga owatte kara, kaimono ni ikimasu.',
            indonesian: 'Setelah pekerjaan selesai, saya pergi berbelanja.',
          },
        ],
      },
      {
        pattern: 'Menyambung Kata Sifat (～くて / ～で) & N1 は N2 が Adj',
        meaning: 'Menggabungkan 2 sifat & mendeskripsikan bagian/ciri',
        formula: 'Adj-i: buang い + くて | Adj-na / N: + で | Topik は Bagian が Sifat です',
        explanation:
          'Untuk menyambung sifat yang searah (positif+positif atau negatif+negatif). Jika berlawanan, gunakan が ("tetapi").',
        examples: [
          {
            japanese: '日本(にほん)はきれいで、安全(あんぜん)な国(くに)です。',
            romaji: 'Nihon wa kirei de, anzen na kuni desu.',
            indonesian: 'Jepang adalah negara yang bersih dan aman.',
          },
          {
            japanese: 'アリさんは背(せ)が高(たか)いです。',
            romaji: 'Ari-san wa se ga takai desu.',
            indonesian: 'Ari bertubuh tinggi.',
          },
        ],
      },
    ],
  },
  {
    chapter: 17,
    level: 'N5',
    title: 'Bentuk-Nai, Larangan Halus & Kewajiban (～ないでください・～なければなりません)',
    summary: 'Konjugasi Bentuk-Nai (V-ない), meminta agar tidak melakukan, kewajiban ("harus"), tidak perlu, dan tenggat までに.',
    patterns: [
      {
        pattern: 'V-ないでください',
        meaning: 'Tolong jangan melakukan V',
        formula: 'V-ない + でください (Grup 1: bunyi i → a + ない [い→わない]; Grup 2: ます→ない; します→しない; 来ます→来ない)',
        explanation: 'Permintaan sopan agar seseorang tidak melakukan suatu hal.',
        examples: [
          {
            japanese: '心配(しんぱい)しないでください。',
            romaji: 'Shinpai shinaide kudasai.',
            indonesian: 'Tolong jangan khawatir.',
          },
        ],
      },
      {
        pattern: 'V-なければなりません & V-なくてもいいです',
        meaning: 'Harus melakukan V & Tidak perlu melakukan V',
        formula: 'Harus: V-ない (buang い) + ければなりません | Tidak perlu: V-ない (buang い) + くてもいいです',
        explanation:
          'Menyatakan kewajiban aturan/tanggung jawab dan kebebasan dari kewajiban.',
        examples: [
          {
            japanese: '毎日(まいにち)薬(くすり)を飲(の)まなければなりません。',
            romaji: 'Mainichi kusuri o nomanakereba narimasen.',
            indonesian: 'Setiap hari harus minum obat.',
          },
          {
            japanese: '明日(あした)は来(こ)なくてもいいです。',
            romaji: 'Ashita wa konakutemo ii desu.',
            indonesian: 'Besok tidak perlu datang.',
          },
        ],
      },
    ],
  },
  {
    chapter: 18,
    level: 'N5',
    title: 'Bentuk Kamus, Kemampuan & Hobi (～ことができます・前(まえ)に)',
    summary: 'Perubahan Kata Kerja Bentuk Kamus (辞書形), menyatakan kemampuan, hobi, dan urutan "sebelum".',
    patterns: [
      {
        pattern: '[N / V-辞書形 こと] が できます',
        meaning: 'Bisa / mampu melakukan...',
        formula: 'Kata Benda + ができます | V-辞書形 + ことができます',
        explanation:
          'Menyatakan keterampilan atau kemungkinan yang diizinkan di suatu tempat. Sangat sering ditanyakan saat wawancara Mensetsu!',
        examples: [
          {
            japanese: '私(わたし)は車(くるま)を運転(うんてん)することができます。',
            romaji: 'Watashi wa kuruma o unten suru koto ga dekimasu.',
            indonesian: 'Saya bisa menyetir mobil.',
          },
        ],
      },
      {
        pattern: '趣味(しゅみ)は [V-辞書形 こと] です & [V-辞書形 / N の] 前(まえ)に',
        meaning: 'Hobi saya adalah... & Sebelum melakukan...',
        formula: '趣味は V-辞書形 ことです | V-辞書形 / N の / Durasi + 前に、V2',
        explanation:
          'Untuk menyatakan hobi berupa aktivitas, ubah kata kerja ke bentuk kamus + こと. Untuk "sebelum V1", V1 SELALU memakai Bentuk Kamus meski V2 lampau.',
        examples: [
          {
            japanese: '私(わたし)の趣味(しゅみ)はサッカーをすることです。',
            romaji: 'Watashi no shumi wa sakkaa o suru koto desu.',
            indonesian: 'Hobi saya adalah bermain sepak bola.',
          },
          {
            japanese: '寝(ね)る前(まえ)に、日記(にっき)を書(か)きます。',
            romaji: 'Neru mae ni, nikki o kakimasu.',
            indonesian: 'Sebelum tidur, saya menulis buku harian.',
          },
        ],
      },
    ],
  },
  {
    chapter: 19,
    level: 'N5',
    title: 'Bentuk-Ta, Pengalaman & Perubahan (～たことがある・～たり～たり・なります)',
    summary: 'Konjugasi Bentuk-Ta (V-た, sama dengan Bentuk-Te tinggal ganti て→た), pengalaman, daftar kegiatan, dan menjadi.',
    patterns: [
      {
        pattern: 'V-た ことがあります',
        meaning: 'Pernah melakukan V',
        formula: 'V-た + ことがあります (pernah) / ことがありません (belum pernah)',
        explanation:
          'Menyatakan pengalaman hidup di masa lalu (tanpa fokus kapan terjadinya). Sering muncul di soal Mensetsu seperti "Pernahkah ke Jepang?".',
        examples: [
          {
            japanese: '日本(にほん)のラーメンを食(た)べたことがあります。',
            romaji: 'Nihon no raamen o tabeta koto ga arimasu.',
            indonesian: 'Saya pernah makan ramen Jepang.',
          },
        ],
      },
      {
        pattern: 'V1-たり、V2-たり します & Adj/N なります',
        meaning: 'Melakukan V1, V2, dsb. & Menjadi...',
        formula: 'V1-たり、V2-たり します | Adj-i(く) / Adj-na・N(に) + なります',
        explanation:
          '～たり～たり menyebutkan contoh beberapa kegiatan tanpa urutan ketat. なります menyatakan perubahan keadaan (mis. menjadi pandai, menjadi dingin).',
        examples: [
          {
            japanese: '日曜日(にちようび)は洗濯(せんたく)したり、掃除(そうじ)したりします。',
            romaji: 'Nichiyoubi wa sentaku shitari, souji shitari shimasu.',
            indonesian: 'Hari Minggu saya mencuci baju, bersih-bersih, dan lain-lain.',
          },
          {
            japanese: 'だんだん日本語(にほんご)が上手(じょうず)になりました。',
            romaji: 'Dandan Nihongo ga jouzu ni narimashita.',
            indonesian: 'Bahasa Jepang saya berangsur-angsur menjadi pandai.',
          },
        ],
      },
    ],
  },
  {
    chapter: 20,
    level: 'N5',
    title: 'Bentuk Biasa / Kasual (普通形 — Futsuukei)',
    summary: 'Mengubah semua kalimat sopan (丁寧形) menjadi bentuk biasa (普通形) — fondasi untuk kalimat kompleks Bab 21–50!',
    patterns: [
      {
        pattern: 'Konversi Sopan (丁寧形) → Biasa (普通形)',
        meaning: 'Bentuk akrab untuk teman dekat & anak kalimat tata bahasa',
        formula: 'V: 辞書形/ない/た/なかった | Adj-i: buang です | Adj-na & N: です→だ, じゃありません→じゃない, でした→だった',
        explanation:
          'Dipakai saat berbicara akrab dengan teman sebaya atau keluarga, sekaligus menjadi syarat wajib di depan ～と思います, ～と言います, ～とき, ～ので, ～のに, dll.',
        examples: [
          {
            japanese: '明日(あした)、暇(ひま)？一緒(いっしょ)にご飯(はん)食(た)べない？',
            romaji: 'Ashita, hima? Issho ni gohan tabenai?',
            indonesian: 'Besok senggang? Mau makan bareng nggak?',
          },
        ],
      },
    ],
  },
  {
    chapter: 21,
    level: 'N5',
    title: 'Pendapat, Kutipan & Dugaan (～と思(おも)います・～と言(い)います・～でしょう)',
    summary: 'Menyatakan opini pribadi, mengutip ucapan orang lain, dan mencari persetujuan dengan でしょう.',
    patterns: [
      {
        pattern: 'Bentuk Biasa + と思(おも)います / と言(い)います',
        meaning: 'Saya pikir / menurut saya... & Berkata bahwa...',
        formula: '[Kalimat Bentuk Biasa] + と思います (pendapat) / と言いました (kutipan)',
        explanation:
          'Perhatikan: untuk Kata Benda & Kata Sifat-na positif, WAJIB pakai だ sebelum と (contoh: 便利だと思います, bukan 便利と思います).',
        examples: [
          {
            japanese: '日本(にほん)の物価(ぶっか)は高(たか)いと思(おも)います。',
            romaji: 'Nihon no bukka wa takai to omoimasu.',
            indonesian: 'Menurut saya harga barang di Jepang mahal.',
          },
          {
            japanese: '先生(せんせい)は明日(あした)テストがあると言(い)いました。',
            romaji: 'Sensei wa ashita tesuto ga aru to iimashita.',
            indonesian: 'Guru berkata bahwa besok ada ujian.',
          },
        ],
      },
      {
        pattern: 'Bentuk Biasa + でしょう？',
        meaning: 'Bukankah ~? / ...ya kan?',
        formula: 'V / Adj-i / Adj-na(tanpa だ) / N(tanpa だ) + でしょう？',
        explanation: 'Dipakai saat meminta persetujuan lawan bicara mengenai hal yang sama-sama diketahui.',
        examples: [
          {
            japanese: '明日(あした)、パーティーに行(い)くでしょう？',
            romaji: 'Ashita, paatii ni iku deshou?',
            indonesian: 'Besok kamu pergi ke pesta, kan?',
          },
        ],
      },
    ],
  },
  {
    chapter: 22,
    level: 'N5',
    title: 'Anak Kalimat Menerangkan Kata Benda (修飾節)',
    summary: 'Membuat frasa "yang..." dalam bahasa Jepang dengan meletakkan anak kalimat Bentuk Biasa tepat di depan Kata Benda.',
    patterns: [
      {
        pattern: '[Anak Kalimat Bentuk Biasa] + Kata Benda',
        meaning: 'Kata benda yang ...',
        formula: '[Subjek が + V-Biasa] + Kata Benda',
        explanation:
          'Dalam bahasa Jepang tidak ada kata "yang" — seluruh kalimat penjelas (dalam Bentuk Biasa) diletakkan SEBELUM kata bendanya, dan subjek di dalam anak kalimat WAJIB memakai が (bukan は).',
        examples: [
          {
            japanese: 'これは私(わたし)が撮(と)った写真(しゃしん)です。',
            romaji: 'Kore wa watashi ga totta shashin desu.',
            indonesian: 'Ini adalah foto yang saya ambil.',
          },
          {
            japanese: '朝(あさ)ご飯(はん)を食(た)べる時間(じかん)がありません。',
            romaji: 'Asagohan o taberu jikan ga arimasen.',
            indonesian: 'Saya tidak punya waktu untuk makan sarapan.',
          },
        ],
      },
    ],
  },
  {
    chapter: 23,
    level: 'N5',
    title: 'Waktu/Saat & Kondisi Pasti (～とき・～と)',
    summary: 'Menyatakan "ketika/saat" (～とき) dan kondisi pasti/otomatis (～と) untuk petunjuk jalan & pengoperasian alat.',
    patterns: [
      {
        pattern: '[V / Adj / N の] とき、Kalimat',
        meaning: 'Ketika / Pada saat...',
        formula: 'V-辞書形 / V-ない / V-た / Adj-i / Adj-na な / N の + とき',
        explanation:
          'Perbedaan halus yang penting: V-辞書形 とき = sebelum/saat akan melakukan V1; V-た とき = sesudah selesai melakukan V1.',
        examples: [
          {
            japanese: '暇(ひま)なとき、アニメを見(み)ます。',
            romaji: 'Hima na toki, anime o mimasu.',
            indonesian: 'Ketika senggang, saya menonton anime.',
          },
          {
            japanese: '日本(にほん)へ行(い)くとき、パスポートがいります。',
            romaji: 'Nihon e iku toki, pasupooto ga irimasu.',
            indonesian: 'Saat akan pergi ke Jepang, perlu paspor.',
          },
        ],
      },
      {
        pattern: 'V-辞書形 と、Hasil Pasti',
        meaning: 'Kalau / Setiap kali melakukan V, pasti terjadi...',
        formula: 'V-辞書形 / V-ない + と、Kalimat Hasil Otomatis',
        explanation:
          'Dipakai untuk arah jalan, mekanisme mesin, dan fenomena alam. Kalimat belakang TIDAK boleh berupa perintah, ajakan, atau keinginan.',
        examples: [
          {
            japanese: 'まっすぐ行(い)くと、右(みぎ)に駅(えき)があります。',
            romaji: 'Massugu iku to, migi ni eki ga arimasu.',
            indonesian: 'Kalau jalan lurus, di sebelah kanan ada stasiun.',
          },
        ],
      },
    ],
  },
  {
    chapter: 24,
    level: 'N5',
    title: 'Memberi & Menerima Bantuan (くれます・～てあげます・～てもらいます・～てくれます)',
    summary: 'Pola bantuan & kebaikan sesuai sudut pandang pembicara — kunci komunikasi yang sopan di Jepang.',
    patterns: [
      {
        pattern: 'Orang が (私に) N を くれます',
        meaning: 'Orang memberi saya (atau keluarga saya) N',
        formula: '[Pemberi] が (私に) N を くれます',
        explanation:
          'Khusus dipakai saat orang lain memberi kepada "saya" atau kalangan sendiri (JANGAN pakai あげます!).',
        examples: [
          {
            japanese: '部長(ぶちょう)が私(わたし)にお土産(みやげ)をくれました。',
            romaji: 'Buchou ga watashi ni omiyage o kuremashita.',
            indonesian: 'Kepala bagian memberi saya oleh-oleh.',
          },
        ],
      },
      {
        pattern: 'V-てあげます / V-てもらいます / V-てくれます',
        meaning: 'Melakukan untuk / Menerima bantuan / Orang lain melakukan untuk saya',
        formula: 'V-て + あげます (saya bantu orang) | もらいます (saya dibantu orang) | くれます (orang membantu saya)',
        explanation:
          'Ketiga pola ini mengekspresikan nuansa rasa terima kasih dan arah kebaikan.',
        examples: [
          {
            japanese: '先輩(せんぱい)に仕事(しごと)を教(おし)えてもらいました。',
            romaji: 'Senpai ni shigoto o oshiete moraimashita.',
            indonesian: 'Saya diajari pekerjaan oleh senior.',
          },
          {
            japanese: '友達(ともだち)が駅(えき)まで送(おく)ってくれました。',
            romaji: 'Tomodachi ga eki made okutte kuremashita.',
            indonesian: 'Teman mengantar saya sampai stasiun.',
          },
        ],
      },
    ],
  },
  {
    chapter: 25,
    level: 'N5',
    title: 'Pengandaian & Kontras (～たら・～ても)',
    summary: 'Penutup N5 (Shokyu I): kalimat syarat paling serbaguna ～たら ("kalau / nanti setelah") dan ～ても ("walaupun").',
    patterns: [
      {
        pattern: '(もし) ～たら、Kalimat',
        meaning: 'Kalau / Apabila / Nanti setelah...',
        formula: 'V-た / V-なかった / Adj-i(かった) / Adj-na・N(だった) + ら',
        explanation:
          'Bentuk pengandaian paling fleksibel di bahasa Jepang — kalimat belakangnya BOLEH berupa keinginan, saran, perintah, maupun rencana! Juga dipakai untuk waktu pasti di masa depan ("nanti setelah sampai").',
        examples: [
          {
            japanese: '会社(かいしゃ)で問題(もんだい)があったら、すぐ先輩(せんぱい)に相談(そうだん)します。',
            romaji: 'Kaisha de mondai ga attara, sugu senpai ni soudan shimasu.',
            indonesian: 'Kalau ada masalah di perusahaan, saya segera berkonsultasi ke senior.',
          },
          {
            japanese: '日本(にほん)へ着(つ)いたら、家族(かぞく)に連絡(れんらく)します。',
            romaji: 'Nihon e tsuitara, kazoku ni renraku shimasu.',
            indonesian: 'Nanti setelah tiba di Jepang, saya akan menghubungi keluarga.',
          },
        ],
      },
      {
        pattern: '(いくら) ～ても、Kalimat',
        meaning: 'Walaupun / Meskipun...',
        formula: 'V-て / Adj-i(くて) / Adj-na・N(で) + も',
        explanation: 'Menyatakan suatu kondisi tidak akan mengubah hasil di kalimat belakang.',
        examples: [
          {
            japanese: '仕事(しごと)が大変(たいへん)でも、一生懸命(いっしょうけんめい)頑張(がんば)ります。',
            romaji: 'Shigoto ga taihen demo, isshoukenmei ganbarimasu.',
            indonesian: 'Walaupun pekerjaannya berat, saya akan berusaha sekuat tenaga.',
          },
        ],
      },
    ],
  },
];
