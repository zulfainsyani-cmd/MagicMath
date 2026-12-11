import { ExerciseQuestion } from '../types';

export const EXERCISES_DATA: ExerciseQuestion[] = [
  {
    id: 1,
    contextLabel: 'Perpustakaan',
    title: 'Soal 1',
    operation: 'penjumlahan',
    story:
      'Perpustakaan mencatat peminjaman buku per kelas. Baris: Kelas XI-A dan XI-B. Kolom: Novel, Komik, Ensiklopedia. Minggu ini: [[12, 8, 5], [10, 6, 9]]. Minggu lalu: [[9, 7, 4], [11, 5, 6]].',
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
    explanation:
      '[[12+9, 8+7, 5+4], [10+11, 6+5, 9+6]] = [[21, 15, 9], [21, 11, 15]].',
  },
  {
    id: 2,
    contextLabel: 'Ekstrakurikuler',
    title: 'Soal 2',
    operation: 'pengurangan',
    story:
      'Jumlah pendaftar ekstrakurikuler. Baris: Kelas X dan Kelas XI. Kolom: Futsal, Basket, Voli. Tahun ini: [[30, 25, 20], [28, 22, 24]]. Tahun lalu: [[26, 27, 18], [30, 20, 19]].',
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
    explanation:
      '[[30-26, 25-27, 20-18], [28-30, 22-20, 24-19]] = [[4, -2, 2], [-2, 2, 5]].',
  },
  {
    id: 3,
    contextLabel: 'Pentas seni',
    title: 'Soal 3',
    operation: 'skalar',
    story:
      'Kebutuhan konsumsi pentas seni satu hari. Baris: Panitia dan Tamu. Kolom: Nasi kotak dan Air mineral. Kebutuhan satu hari: [[40, 25], [60, 30]]. Acara berlangsung 2 hari dengan kebutuhan yang sama.',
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
    explanation: '2 × [[40, 25], [60, 30]] = [[80, 50], [120, 60]].',
  },
  {
    id: 4,
    contextLabel: 'Koperasi sekolah',
    title: 'Soal 4',
    operation: 'perkalian',
    story:
      'Kelompok A membeli 3 buku, 5 pulpen, dan 2 penggaris. Kelompok B membeli 4 buku, 2 pulpen, dan 6 penggaris. Harga buku Rp5.000, pulpen Rp2.000, dan penggaris Rp3.000.',
    questionPrompt:
      'Dengan matriks pembelian [[3, 5, 2], [4, 2, 6]] dan matriks harga [[5], [2], [3]] (dalam ribuan rupiah), tentukan total pembayaran tiap kelompok.',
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
    questionPrompt:
      'Dengan matriks setoran [[4, 6], [5, 3]] dan matriks harga [[3], [2]] (dalam ribuan rupiah), tentukan nilai setoran tiap kelas.',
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
    explanation:
      'XI-A: 4×3 + 6×2 = 24. XI-B: 5×3 + 3×2 = 21. Jadi [[24], [21]].',
  },
];
