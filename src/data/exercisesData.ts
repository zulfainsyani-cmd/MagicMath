import { ExerciseQuestion } from '../types';

export const EXERCISES_DATA: ExerciseQuestion[] = [
  {
    id: 1,
    contextLabel: 'Perpustakaan',
    title: 'Soal 1',
    operation: 'penjumlahan',
    story:
      'Perpustakaan sekolah mencatat peminjaman buku untuk dua kelas selama dua minggu. Minggu ini, kelas XI-A meminjam 12 novel, 8 komik, dan 5 ensiklopedia, sedangkan kelas XI-B meminjam 10 novel, 6 komik, dan 9 ensiklopedia. Minggu lalu, kelas XI-A meminjam 9 novel, 7 komik, dan 4 ensiklopedia, sedangkan kelas XI-B meminjam 11 novel, 5 komik, dan 6 ensiklopedia.',
    visualMatrices: [
      {
        title: 'Minggu ini',
        colLabels: ['Novel', 'Komik', 'Ensiklopedia'],
        rowLabels: ['Kelas XI-A', 'Kelas XI-B'],
        rows: [
          [12, 8, 5],
          [10, 6, 9],
        ],
      },
      {
        title: 'Minggu lalu',
        colLabels: ['Novel', 'Komik', 'Ensiklopedia'],
        rowLabels: ['Kelas XI-A', 'Kelas XI-B'],
        rows: [
          [9, 7, 4],
          [11, 5, 6],
        ],
      },
    ],
    questionPrompt: 'Tentukan total peminjaman dua minggu.',
    inputType: 'matrix',
    expectedMatrix: [
      [21, 15, 9],
      [21, 11, 15],
    ],
    rowLabels: ['XI-A', 'XI-B'],
    colLabels: ['Novel', 'Komik', 'Ensiklopedia'],
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Kedua matriks berordo 2 × 3, jadi bisa dijumlahkan.',
        visualData: {
          caption: 'Susunan penjumlahan matriks 2 × 3:',
          leftMatrix: [
            [12, 8, 5],
            [10, 6, 9],
          ],
          operator: '+',
          rightMatrix: [
            [9, 7, 4],
            [11, 5, 6],
          ],
          highlightNote: 'Jumlahkan elemen pada baris dan kolom yang sama.',
        },
        auditoryScript:
          'Kedua matriks berordo dua kali tiga, jadi bisa dijumlahkan. Jumlahkan angka pada posisi baris dan kolom yang sama.',
        kinestheticPrompt: {
          instruction: 'Hitung total peminjaman Novel kelas XI-A:',
          targetLabel: '12 + 9 = ...',
          choices: ['19', '21', '23'],
          correctChoice: '21',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Jumlahkan elemen yang seletak: 12 + 9 untuk baris 1 kolom 1, lalu lanjutkan ke elemen berikutnya.',
        visualData: {
          caption: 'Langkah penjumlahan tiap elemen:',
          leftMatrix: [
            ['12+9', '8+7', '5+4'],
            ['10+11', '6+5', '9+6'],
          ],
          highlightNote: 'Hitung keenam penjumlahan untuk mengisi matriks hasil.',
        },
        auditoryScript:
          'Jumlahkan elemen yang seletak: 12 tambah 9 untuk baris satu kolom satu, lalu 8 tambah 7, 5 tambah 4, dan lanjutkan ke baris kedua.',
        kinestheticPrompt: {
          instruction: 'Hitung total peminjaman Komik kelas XI-A:',
          targetLabel: '8 + 7 = ...',
          choices: ['14', '15', '16'],
          correctChoice: '15',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: [[1, 2], [3, 4]] + [[5, 6], [7, 8]] = [[6, 8], [10, 12]].',
        visualData: {
          caption: 'Contoh penjumlahan matriks:',
          leftMatrix: [
            [1, 2],
            [3, 4],
          ],
          operator: '+',
          rightMatrix: [
            [5, 6],
            [7, 8],
          ],
          resultMatrix: [
            [6, 8],
            [10, 12],
          ],
        },
        auditoryScript:
          'Contoh serupa: matriks 1, 2 dan 3, 4 ditambah 5, 6 dan 7, 8 sama dengan 6, 8 dan 10, 12.',
        kinestheticPrompt: {
          instruction: 'Hitung total peminjaman Ensiklopedia kelas XI-B:',
          targetLabel: '9 + 6 = ...',
          choices: ['14', '15', '16'],
          correctChoice: '15',
        },
      },
    ],
    recheckPrompt:
      'Ordo hasil harus sama dengan ordo kedua matriks (2 × 3). Apakah setiap elemen hasil lebih besar dari elemen minggu ini?',
    explanation:
      '[[12+9, 8+7, 5+4], [10+11, 6+5, 9+6]] = [[21, 15, 9], [21, 11, 15]].',
  },
  {
    id: 2,
    contextLabel: 'Ekstrakurikuler',
    title: 'Soal 2',
    operation: 'pengurangan',
    story:
      'Panitia ekstrakurikuler mencatat jumlah pendaftar di tiga cabang olahraga. Tahun ini, kelas X mencatat 30 pendaftar futsal, 25 basket, dan 20 voli, sedangkan kelas XI mencatat 28 pendaftar futsal, 22 basket, dan 24 voli. Tahun lalu, kelas X mencatat 26 pendaftar futsal, 27 basket, dan 18 voli, sedangkan kelas XI mencatat 30 pendaftar futsal, 20 basket, dan 19 voli.',
    visualMatrices: [
      {
        title: 'Tahun ini',
        colLabels: ['Futsal', 'Basket', 'Voli'],
        rowLabels: ['Kelas X', 'Kelas XI'],
        rows: [
          [30, 25, 20],
          [28, 22, 24],
        ],
      },
      {
        title: 'Tahun lalu',
        colLabels: ['Futsal', 'Basket', 'Voli'],
        rowLabels: ['Kelas X', 'Kelas XI'],
        rows: [
          [26, 27, 18],
          [30, 20, 19],
        ],
      },
    ],
    questionPrompt: 'Tentukan selisih pendaftar tahun ini dikurangi tahun lalu.',
    inputType: 'matrix',
    expectedMatrix: [
      [4, -2, 2],
      [-2, 2, 5],
    ],
    rowLabels: ['Kelas X', 'Kelas XI'],
    colLabels: ['Futsal', 'Basket', 'Voli'],
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Kedua matriks berordo 2 × 3, jadi bisa dikurangkan. Urutan penting: tahun ini dikurangi tahun lalu.',
        visualData: {
          caption: 'Susunan pengurangan (Tahun ini − Tahun lalu):',
          leftMatrix: [
            [30, 25, 20],
            [28, 22, 24],
          ],
          operator: '−',
          rightMatrix: [
            [26, 27, 18],
            [30, 20, 19],
          ],
          highlightNote: 'Jangan membalik urutan pengurangan.',
        },
        auditoryScript:
          'Kedua matriks berordo dua kali tiga, jadi bisa dikurangkan. Urutan penting: tahun ini dikurangi tahun lalu.',
        kinestheticPrompt: {
          instruction: 'Hitung selisih pendaftar Futsal Kelas X:',
          targetLabel: '30 − 26 = ...',
          choices: ['2', '4', '6'],
          correctChoice: '4',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Kurangkan elemen yang seletak: 30 − 26 untuk baris 1 kolom 1. Angka negatif berarti jumlah pendaftar turun.',
        visualData: {
          caption: 'Langkah pengurangan tiap elemen:',
          leftMatrix: [
            ['30−26', '25−27', '20−18'],
            ['28−30', '22−20', '24−19'],
          ],
          highlightNote: 'Jika hasilnya kurang dari nol, tulis dengan tanda minus (−).',
        },
        auditoryScript:
          'Kurangkan elemen yang seletak: 30 kurang 26 untuk baris satu kolom satu. Angka negatif berarti jumlah pendaftar turun.',
        kinestheticPrompt: {
          instruction: 'Hitung selisih pendaftar Basket Kelas X:',
          targetLabel: '25 − 27 = ...',
          choices: ['-2', '2', '-3'],
          correctChoice: '-2',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: [[9, 6], [5, 8]] − [[4, 2], [3, 5]] = [[5, 4], [2, 3]].',
        visualData: {
          caption: 'Contoh pengurangan matriks:',
          leftMatrix: [
            [9, 6],
            [5, 8],
          ],
          operator: '−',
          rightMatrix: [
            [4, 2],
            [3, 5],
          ],
          resultMatrix: [
            [5, 4],
            [2, 3],
          ],
        },
        auditoryScript:
          'Contoh serupa: matriks 9, 6 dan 5, 8 dikurangi 4, 2 dan 3, 5 sama dengan 5, 4 dan 2, 3.',
        kinestheticPrompt: {
          instruction: 'Hitung selisih pendaftar Futsal Kelas XI:',
          targetLabel: '28 − 30 = ...',
          choices: ['-2', '2', '0'],
          correctChoice: '-2',
        },
      },
    ],
    recheckPrompt:
      'Ordo hasil harus 2 × 3. Angka negatif berarti pendaftar turun. Apakah tanda setiap elemen sesuai dengan perbandingan tahun ini dan tahun lalu?',
    explanation:
      '[[30-26, 25-27, 20-18], [28-30, 22-20, 24-19]] = [[4, -2, 2], [-2, 2, 5]].',
  },
  {
    id: 3,
    contextLabel: 'Pentas seni',
    title: 'Soal 3',
    operation: 'skalar',
    story:
      'Dalam sehari kegiatan pentas seni, panitia membutuhkan 40 nasi kotak dan 25 air mineral, sedangkan tamu membutuhkan 60 nasi kotak dan 30 air mineral. Acara berlangsung selama 2 hari dengan kebutuhan harian yang sama.',
    visualMatrices: [
      {
        title: 'Kebutuhan 1 hari',
        colLabels: ['Nasi kotak', 'Air mineral'],
        rowLabels: ['Panitia', 'Tamu'],
        rows: [
          [40, 25],
          [60, 30],
        ],
      },
      {
        title: 'Durasi acara',
        rows: [],
        badgeText: '2 hari dengan kebutuhan sama tiap hari.',
      },
    ],
    questionPrompt: 'Tentukan kebutuhan total.',
    inputType: 'matrix',
    expectedMatrix: [
      [80, 50],
      [120, 60],
    ],
    rowLabels: ['Panitia', 'Tamu'],
    colLabels: ['Nasi kotak', 'Air mineral'],
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Kebutuhan 2 hari sama dengan 2 kali kebutuhan 1 hari, jadi gunakan perkalian skalar 2.',
        visualData: {
          caption: 'Perkalian skalar 2 terhadap matriks kebutuhan:',
          operator: '2 ×',
          rightMatrix: [
            [40, 25],
            [60, 30],
          ],
          highlightNote: 'Kalikan skalar 2 ke seluruh elemen matriks.',
        },
        auditoryScript:
          'Kebutuhan dua hari sama dengan dua kali kebutuhan satu hari, jadi gunakan perkalian skalar dua.',
        kinestheticPrompt: {
          instruction: 'Hitung kebutuhan Nasi kotak untuk Panitia:',
          targetLabel: '2 × 40 = ...',
          choices: ['60', '80', '100'],
          correctChoice: '80',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Kalikan setiap elemen dengan 2: 2 × 40 untuk baris 1 kolom 1, dan seterusnya.',
        visualData: {
          caption: 'Perhitungan skalar tiap elemen:',
          leftMatrix: [
            ['2 × 40', '2 × 25'],
            ['2 × 60', '2 × 30'],
          ],
          highlightNote: 'Ukuran matriks tetap 2 × 2.',
        },
        auditoryScript:
          'Kalikan setiap elemen dengan dua: dua kali 40 untuk baris satu kolom satu, lalu dua kali 25, dua kali 60, dan dua kali 30.',
        kinestheticPrompt: {
          instruction: 'Hitung kebutuhan Air mineral untuk Panitia:',
          targetLabel: '2 × 25 = ...',
          choices: ['45', '50', '55'],
          correctChoice: '50',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: 3 × [[1, 2], [3, 4]] = [[3, 6], [9, 12]].',
        visualData: {
          caption: 'Contoh perkalian skalar:',
          operator: '3 ×',
          rightMatrix: [
            [1, 2],
            [3, 4],
          ],
          resultMatrix: [
            [3, 6],
            [9, 12],
          ],
        },
        auditoryScript:
          'Contoh serupa: tiga dikali matriks 1, 2 dan 3, 4 menghasilkan 3, 6 dan 9, 12.',
        kinestheticPrompt: {
          instruction: 'Hitung kebutuhan Nasi kotak untuk Tamu:',
          targetLabel: '2 × 60 = ...',
          choices: ['100', '120', '140'],
          correctChoice: '120',
        },
      },
    ],
    recheckPrompt:
      'Ordo hasil sama dengan ordo awal (2 × 2). Apakah setiap elemen tepat 2 kali elemen awalnya?',
    explanation: '2 × [[40, 25], [60, 30]] = [[80, 50], [120, 60]].',
  },
  {
    id: 4,
    contextLabel: 'Koperasi sekolah',
    title: 'Soal 4',
    operation: 'perkalian',
    story:
      'Kelompok A membeli 3 buku, 5 pulpen, dan 2 penggaris. Kelompok B membeli 4 buku, 2 pulpen, dan 6 penggaris. Harga buku Rp5.000, pulpen Rp2.000, dan penggaris Rp3.000.',
    visualMatrices: [
      {
        title: 'Pembelian',
        colLabels: ['Buku', 'Pulpen', 'Penggaris'],
        rowLabels: ['Kelompok A', 'Kelompok B'],
        rows: [
          [3, 5, 2],
          [4, 2, 6],
        ],
      },
      {
        title: 'Harga (rb Rp)',
        colLabels: ['Harga'],
        rowLabels: ['Buku', 'Pulpen', 'Penggaris'],
        rows: [[5], [2], [3]],
      },
    ],
    questionPrompt:
      'Tentukan total pembayaran tiap kelompok dalam satuan ribuan rupiah.',
    inputType: 'matrix',
    expectedMatrix: [[31], [42]],
    rowLabels: ['Kelompok A (rb Rp)', 'Kelompok B (rb Rp)'],
    colLabels: ['Jawabanmu'],
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Banyak kolom matriks pembelian (3) sama dengan banyak baris matriks harga (3), jadi bisa dikalikan. Hasilnya berordo 2 × 1.',
        visualData: {
          caption: 'Susunan perkalian (2 × 3) × (3 × 1):',
          leftMatrix: [
            [3, 5, 2],
            [4, 2, 6],
          ],
          operator: '×',
          rightMatrix: [[5], [2], [3]],
          highlightNote: 'Hasil perkalian berordo 2 × 1.',
        },
        auditoryScript:
          'Banyak kolom matriks pembelian tiga, sama dengan banyak baris matriks harga tiga, jadi bisa dikalikan. Hasilnya berordo dua kali satu.',
        kinestheticPrompt: {
          instruction: 'Berapa ordo matriks hasil perkalian (2 × 3) × (3 × 1)?',
          targetLabel: 'Ordo hasil = ...',
          choices: ['2 × 1', '3 × 2', '1 × 2'],
          correctChoice: '2 × 1',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Kalikan baris kelompok A dengan kolom harga: 3 × 5 + 5 × 2 + 2 × 3, lalu lakukan hal yang sama untuk baris kelompok B.',
        visualData: {
          caption: 'Penjabaran baris kali kolom:',
          leftMatrix: [['3×5 + 5×2 + 2×3'], ['4×5 + 2×2 + 6×3']],
          highlightNote: 'Jumlahkan ketiga hasil kali pada tiap baris.',
        },
        auditoryScript:
          'Kalikan baris kelompok A dengan kolom harga: tiga kali lima tambah lima kali dua tambah dua kali tiga, lalu lakukan hal yang sama untuk baris kelompok B.',
        kinestheticPrompt: {
          instruction: 'Hitung total pembayaran Kelompok A (ribuan rupiah):',
          targetLabel: '15 + 10 + 6 = ...',
          choices: ['29', '31', '33'],
          correctChoice: '31',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: [[1, 2, 3], [4, 5, 6]] × [[1], [2], [3]] = [[14], [32]].',
        visualData: {
          caption: 'Contoh perkalian (2 × 3) × (3 × 1):',
          leftMatrix: [
            [1, 2, 3],
            [4, 5, 6],
          ],
          operator: '×',
          rightMatrix: [[1], [2], [3]],
          resultMatrix: [[14], [32]],
        },
        auditoryScript:
          'Contoh serupa: matriks 1, 2, 3 dan 4, 5, 6 dikali kolom 1, 2, 3 menghasilkan 14 dan 32.',
        kinestheticPrompt: {
          instruction: 'Hitung total pembayaran Kelompok B (ribuan rupiah):',
          targetLabel: '20 + 4 + 18 = ...',
          choices: ['40', '42', '44'],
          correctChoice: '42',
        },
      },
    ],
    recheckPrompt:
      'Ordo hasil harus 2 × 1. Kelompok B membeli lebih banyak barang. Apakah totalnya masuk akal dibanding kelompok A?',
    explanation:
      'A: 3×5 + 5×2 + 2×3 = 31. B: 4×5 + 2×2 + 6×3 = 42. Jadi [[31], [42]].',
  },
  {
    id: 5,
    contextLabel: 'Bank sampah',
    title: 'Soal 5',
    operation: 'perkalian',
    story:
      'Bank sampah sekolah mencatat setoran dua kelas. Kelas XI-A menyetor 4 kg plastik dan 6 kg kertas. Kelas XI-B menyetor 5 kg plastik dan 3 kg kertas. Harga plastik Rp3.000 per kg dan kertas Rp2.000 per kg.',
    visualMatrices: [
      {
        title: 'Setoran (kg)',
        colLabels: ['Plastik', 'Kertas'],
        rowLabels: ['XI-A', 'XI-B'],
        rows: [
          [4, 6],
          [5, 3],
        ],
      },
      {
        title: 'Harga (rb Rp)',
        colLabels: ['Harga'],
        rowLabels: ['Plastik', 'Kertas'],
        rows: [[3], [2]],
      },
    ],
    questionPrompt:
      'Tentukan nilai setoran tiap kelas dalam satuan ribuan rupiah.',
    inputType: 'matrix',
    expectedMatrix: [[24], [21]],
    rowLabels: ['XI-A (rb Rp)', 'XI-B (rb Rp)'],
    colLabels: ['Jawabanmu'],
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Banyak kolom matriks setoran (2) sama dengan banyak baris matriks harga (2), jadi bisa dikalikan. Hasilnya berordo 2 × 1.',
        visualData: {
          caption: 'Susunan perkalian (2 × 2) × (2 × 1):',
          leftMatrix: [
            [4, 6],
            [5, 3],
          ],
          operator: '×',
          rightMatrix: [[3], [2]],
          highlightNote: 'Hasil perkalian berordo 2 × 1.',
        },
        auditoryScript:
          'Banyak kolom matriks setoran dua, sama dengan banyak baris matriks harga dua, jadi bisa dikalikan. Hasilnya berordo dua kali satu.',
        kinestheticPrompt: {
          instruction: 'Berapa ordo matriks hasil perkalian (2 × 2) × (2 × 1)?',
          targetLabel: 'Ordo hasil = ...',
          choices: ['2 × 1', '2 × 2', '1 × 2'],
          correctChoice: '2 × 1',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Kalikan baris kelas XI-A dengan kolom harga: 4 × 3 + 6 × 2, lalu baris kelas XI-B: 5 × 3 + 3 × 2.',
        visualData: {
          caption: 'Penjabaran baris kali kolom:',
          leftMatrix: [['4×3 + 6×2'], ['5×3 + 3×2']],
          highlightNote: 'Hitung perkalian terlebih dahulu lalu jumlahkan.',
        },
        auditoryScript:
          'Kalikan baris kelas XI-A dengan kolom harga: empat kali tiga tambah enam kali dua, lalu baris kelas XI-B: lima kali tiga tambah tiga kali dua.',
        kinestheticPrompt: {
          instruction: 'Hitung nilai setoran kelas XI-A (ribuan rupiah):',
          targetLabel: '12 + 12 = ...',
          choices: ['22', '24', '26'],
          correctChoice: '24',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: [[2, 1], [1, 3]] × [[4], [5]] = [[13], [19]].',
        visualData: {
          caption: 'Contoh perkalian (2 × 2) × (2 × 1):',
          leftMatrix: [
            [2, 1],
            [1, 3],
          ],
          operator: '×',
          rightMatrix: [[4], [5]],
          resultMatrix: [[13], [19]],
        },
        auditoryScript:
          'Contoh serupa: matriks 2, 1 dan 1, 3 dikali kolom 4, 5 menghasilkan 13 dan 19.',
        kinestheticPrompt: {
          instruction: 'Hitung nilai setoran kelas XI-B (ribuan rupiah):',
          targetLabel: '15 + 6 = ...',
          choices: ['19', '21', '23'],
          correctChoice: '21',
        },
      },
    ],
    recheckPrompt:
      'Ordo hasil harus 2 × 1. Kelas XI-A menyetor 10 kg dengan harga rata-rata sekitar Rp2.500 per kg. Apakah hasilnya mendekati Rp25.000?',
    explanation:
      'XI-A: 4×3 + 6×2 = 24. XI-B: 5×3 + 3×2 = 21. Jadi [[24], [21]].',
  },
  {
    id: 6,
    contextLabel: '',
    title: 'Soal 6',
    operation: 'skalar',
    story:
      'Andi mengalikan bilangan 2 dengan matriks awal dan memperoleh hasil seperti pada tampilan di bawah.',
    visualMatrices: [
      {
        title: 'Bentuk awal (dikali 2)',
        rows: [
          [3, 1],
          [4, 5],
        ],
      },
      {
        title: 'Hasil Andi',
        rows: [
          [6, 1],
          [8, 10],
        ],
      },
    ],
    questionPrompt: 'Pernyataan yang benar adalah ...',
    inputType: 'multiple-choice',
    options: [
      {
        key: 'a',
        label: '(a) Andi tidak mengalikan elemen baris 1 kolom 2 dengan 2, seharusnya 2.',
      },
      {
        key: 'b',
        label: '(b) Andi salah mengalikan elemen baris 2, seharusnya 4 dan 7.',
      },
      {
        key: 'c',
        label: '(c) Ordo hasil seharusnya 1 × 4.',
      },
      {
        key: 'd',
        label: '(d) Hasil Andi sudah benar.',
      },
    ],
    correctOption: 'a',
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Perkalian skalar mengalikan SEMUA elemen matriks dengan bilangan itu.',
        visualData: {
          caption: 'Aturan perkalian skalar 2 pada matriks 2 × 2:',
          operator: '2 ×',
          rightMatrix: [
            [3, 1],
            [4, 5],
          ],
          highlightNote: 'Keempat posisi harus dikalikan dengan 2 tanpa terkecuali.',
        },
        auditoryScript:
          'Perkalian skalar mengalikan semua elemen matriks dengan bilangan itu, tanpa ada satu elemen pun yang terlewat.',
        kinestheticPrompt: {
          instruction: 'Mana hasil kali skalar 2 dengan elemen baris 1 kolom 2 (angka 1)?',
          targetLabel: '2 × 1 = ...',
          choices: ['1', '2', '3'],
          correctChoice: '2',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Periksa elemen satu per satu: 2 × 3, 2 × 1, 2 × 4, 2 × 5.',
        visualData: {
          caption: 'Periksa tiap elemen terhadap hasil Andi:',
          leftMatrix: [
            ['2 × 3 = 6', '2 × 1 = 2'],
            ['2 × 4 = 8', '2 × 5 = 10'],
          ],
          highlightNote: 'Bandingkan baris 1 kolom 2 dengan hasil Andi [[6, 1], [8, 10]].',
        },
        auditoryScript:
          'Periksa elemen satu per satu: dua kali tiga sama dengan enam, dua kali satu sama dengan dua, dua kali empat delapan, dan dua kali lima sepuluh.',
        kinestheticPrompt: {
          instruction: 'Bandingkan [[6, 2], [8, 10]] dengan hasil Andi [[6, 1], [8, 10]]. Elemen mana yang keliru?',
          targetLabel: 'Posisi keliru:',
          choices: ['Baris 1 kolom 2', 'Baris 2 kolom 1', 'Baris 2 kolom 2'],
          correctChoice: 'Baris 1 kolom 2',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: 3 × [[1, 2], [3, 4]] = [[3, 6], [9, 12]].',
        visualData: {
          caption: 'Contoh perkalian skalar yang benar:',
          operator: '3 ×',
          rightMatrix: [
            [1, 2],
            [3, 4],
          ],
          resultMatrix: [
            [3, 6],
            [9, 12],
          ],
        },
        auditoryScript:
          'Contoh serupa: tiga dikali matriks 1, 2 dan 3, 4 sama dengan 3, 6 dan 9, 12. Setiap elemen dikalikan tiga.',
        kinestheticPrompt: {
          instruction: 'Dengan cara yang sama, hasil benar dari 2 × [[3, 1], [4, 5]] adalah ...',
          targetLabel: '2 × [[3, 1], [4, 5]] =',
          choices: ['[[6, 1], [8, 10]]', '[[6, 2], [8, 10]]', '[[6, 2], [4, 7]]'],
          correctChoice: '[[6, 2], [8, 10]]',
        },
      },
    ],
    explanation:
      '2 × [[3, 1], [4, 5]] = [[6, 2], [8, 10]]. Elemen 1 pada baris 1 kolom 2 belum dikalikan 2.',
  },
  {
    id: 7,
    contextLabel: '',
    title: 'Soal 7',
    operation: 'perkalian',
    story: 'Matriks A berordo 2 × 3 dan matriks B berordo 2 × 3.',
    visualMatrices: [
      {
        title: 'Matriks A',
        rows: [],
        badgeText: 'Ordo 2 × 3 (2 baris, 3 kolom)',
      },
      {
        title: 'Matriks B',
        rows: [],
        badgeText: 'Ordo 2 × 3 (2 baris, 3 kolom)',
      },
    ],
    questionPrompt: 'Apakah A × B dapat ditentukan?',
    inputType: 'multiple-choice',
    options: [
      {
        key: 'a',
        label: '(a) Ya, karena ordo keduanya sama.',
      },
      {
        key: 'b',
        label: '(b) Tidak, karena banyak kolom A (3) tidak sama dengan banyak baris B (2).',
      },
      {
        key: 'c',
        label: '(c) Tidak, karena banyak baris A tidak sama dengan banyak baris B.',
      },
      {
        key: 'd',
        label: '(d) Ya, hasilnya berordo 2 × 3.',
      },
    ],
    correctOption: 'b',
    hints: [
      {
        level: 1,
        label: 'Arah',
        text: 'Syarat perkalian dua matriks berkaitan dengan banyak kolom matriks pertama dan banyak baris matriks kedua.',
        visualData: {
          caption: 'Cek syarat ukuran (baris × kolom):',
          leftMatrix: [['A: 2 × 3']],
          operator: '×',
          rightMatrix: [['B: 2 × 3']],
          highlightNote: 'Bandingkan angka dalam: kolom A dengan baris B.',
        },
        auditoryScript:
          'Syarat perkalian dua matriks berkaitan dengan banyak kolom matriks pertama dan banyak baris matriks kedua, bukan sekadar ordo yang sama.',
        kinestheticPrompt: {
          instruction: 'Dalam perkalian A × B, dua ukuran mana yang harus sama?',
          targetLabel: 'Syarat A × B:',
          choices: [
            'Kolom A = baris B',
            'Baris A = baris B',
            'Kolom A = kolom B',
          ],
          correctChoice: 'Kolom A = baris B',
        },
      },
      {
        level: 2,
        label: 'Langkah',
        text: 'Banyak kolom A = 3. Banyak baris B = 2. Bandingkan keduanya.',
        visualData: {
          caption: 'Perbandingan kolom A dan baris B:',
          leftMatrix: [['Kolom A = 3']],
          operator: '≠',
          rightMatrix: [['Baris B = 2']],
          highlightNote: 'Karena 3 ≠ 2, pasangan baris × kolom tidak cocok.',
        },
        auditoryScript:
          'Banyak kolom matriks A adalah tiga, sedangkan banyak baris matriks B adalah dua. Bandingkan tiga dan dua: keduanya tidak sama.',
        kinestheticPrompt: {
          instruction: 'Apakah banyak kolom A (3) sama dengan banyak baris B (2)?',
          targetLabel: '3 ... 2',
          choices: ['Sama, bisa dikalikan', 'Tidak sama, tidak dapat ditentukan'],
          correctChoice: 'Tidak sama, tidak dapat ditentukan',
        },
      },
      {
        level: 3,
        label: 'Contoh serupa',
        text: 'Contoh serupa: matriks 2 × 3 dapat dikalikan dengan matriks 3 × 2, karena kolom pertama (3) sama dengan baris kedua (3).',
        visualData: {
          caption: 'Contoh yang dapat dikalikan:',
          leftMatrix: [['2 × 3']],
          operator: '×',
          rightMatrix: [['3 × 2']],
          resultMatrix: [['2 × 2']],
          highlightNote: 'Angka tengah sama (3 = 3) sehingga perkalian dapat dilakukan.',
        },
        auditoryScript:
          'Contoh serupa: matriks dua kali tiga dapat dikalikan dengan matriks tiga kali dua, karena banyak kolom pertama tiga sama dengan banyak baris kedua tiga.',
        kinestheticPrompt: {
          instruction: 'Ordo manakah yang BISA dikalikan di sebelah kanan matriks A (2 × 3)?',
          targetLabel: '(2 × 3) × (...) =',
          choices: ['2 × 3', '3 × 2', '2 × 2'],
          correctChoice: '3 × 2',
        },
      },
    ],
    explanation:
      'Syarat A × B: banyak kolom A sama dengan banyak baris B. Di sini 3 ≠ 2, sehingga A × B tidak dapat ditentukan.',
  },
];
