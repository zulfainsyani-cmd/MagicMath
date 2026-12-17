import { MatrixOpId } from '../types';

export interface MatrixSubtopicMeta {
  id: MatrixOpId;
  title: string;
  shortRule: string;
}

export const MATRIX_SUBTOPICS: MatrixSubtopicMeta[] = [
  {
    id: 'penjumlahan',
    title: 'Penjumlahan matriks',
    shortRule: 'Ordo harus sama, lalu jumlahkan elemen yang seletak.',
  },
  {
    id: 'pengurangan',
    title: 'Pengurangan matriks',
    shortRule: 'Ordo harus sama, lalu kurangkan elemen yang seletak.',
  },
  {
    id: 'skalar',
    title: 'Perkalian skalar',
    shortRule: 'Kalikan setiap elemen matriks dengan bilangan skalar k.',
  },
  {
    id: 'perkalian',
    title: 'Perkalian matriks',
    shortRule: 'Kolom kiri sama dengan baris kanan, kalikan baris dan kolom lalu jumlahkan.',
  },
];

export const APPERCEPTION_DATA = {
  step1: {
    title: 'Apersepsi: sampah di sekolah kita',
    story:
      'Setiap hari sampah plastik, kertas, dan organik menumpuk di sekolah. Sebuah kelompok menimbang sampah di kelasnya selama 2 hari, lalu mencatat hasilnya.',
    tableTitle: 'Berat sampah (kg)',
    questions: [
      {
        id: 1,
        question: 'Jenis sampah apa yang paling banyak pada Hari 1?',
        answer: 'Sampah organik, yaitu 3,0 kg.',
      },
      {
        id: 2,
        question:
          'Bagaimana cara mencatat data seperti ini agar mudah dibandingkan dan dihitung?',
        answer:
          'Disusun dalam baris dan kolom di dalam tanda kurung siku. Susunan inilah yang disebut matriks.',
      },
    ],
  },
  step2: {
    title: 'Mengingat kembali konsep dasar matriks',
    matrixTitle: 'Matriks data sampah (2 × 3)',
    bullets: [
      {
        label: 'Matriks:',
        text: 'susunan bilangan dalam baris dan kolom di dalam tanda kurung siku.',
      },
      {
        label: 'Baris:',
        text: 'susunan elemen matriks yang terletak mendatar (horizontal). Pada matriks di samping, Baris 1 berisi 2,5; 1,8; dan 3,0 (data Hari 1).',
      },
      {
        label: 'Kolom:',
        text: 'susunan elemen matriks yang terletak tegak (vertikal). Pada matriks di samping, Kolom 2 berisi 1,8 dan 2,2 (data Kertas).',
      },
      {
        label: 'Ordo:',
        text: 'banyak baris × banyak kolom. Matriks di samping berordo 2 × 3 karena memiliki 2 baris (Hari 1 dan Hari 2) dan 3 kolom (Plastik, Kertas, Organik).',
      },
      {
        label: 'Elemen:',
        text: 'bilangan di dalam matriks, ditulis aᵢⱼ, yaitu elemen baris ke-i dan kolom ke-j. Contoh: a₁₂ = 1,8 artinya sampah kertas Hari 1 seberat 1,8 kg.',
      },
    ],
  },
  step3: {
    title: 'Kaitan STEM: dari data sampah ke operasi matriks',
    intro:
      'Data sampah seperti ini akan kamu olah di Aktivitas STEM menggunakan operasi hitung matriks.',
    pillars: [
      {
        letter: 'S',
        name: 'Science',
        badgeClass: 'bg-blue-600 text-white',
        description:
          'Mengamati dan mengukur sampah sekolah (plastik, kertas, organik) serta dampaknya bagi lingkungan.',
      },
      {
        letter: 'T',
        name: 'Technology',
        badgeClass: 'bg-orange-500 text-white',
        description:
          'Memakai timbangan digital dan kalkulator atau spreadsheet untuk mencatat dan memeriksa data.',
      },
      {
        letter: 'E',
        name: 'Engineering',
        badgeClass: 'bg-emerald-600 text-white',
        description:
          'Merancang cara menyajikan dan memanfaatkan data untuk mengurangi sampah di sekolah.',
      },
      {
        letter: 'M',
        name: 'Mathematics',
        badgeClass: 'bg-purple-600 text-white',
        description:
          'Menyusun data menjadi matriks, lalu mengolahnya dengan operasi hitung matriks.',
      },
    ],
  },
  sampleMatrix: [
    ['2,5', '1,8', '3,0'],
    ['2,0', '2,2', '2,8'],
  ],
  sampleRowLabels: ['Hari 1', 'Hari 2'],
  sampleColLabels: ['Plastik', 'Kertas', 'Organik'],
};

export const VISUAL_CONTENT: Record<
  MatrixOpId,
  {
    title: string;
    infographicSteps: string[];
    caption: string;
  }
> = {
  penjumlahan: {
    title: 'Visualisasi penjumlahan matriks (A + B)',
    infographicSteps: [
      'Pastikan kedua matriks berukuran atau berordo sama.',
      'Pasangkan kotak yang berada di posisi baris dan kolom yang sama.',
      'Jumlahkan kedua angka tersebut untuk mengisi posisi yang sama pada matriks hasil.',
    ],
    caption: 'Klik sel mana saja pada matriks untuk melihat pasangan elemen seletak.',
  },
  pengurangan: {
    title: 'Visualisasi pengurangan matriks (A − B)',
    infographicSteps: [
      'Pastikan kedua matriks berordo sama.',
      'Cocokkan kotak seletak di matriks kiri dan matriks kanan.',
      'Kurangkan angka matriks kiri dengan angka matriks kanan sesuai urutannya.',
    ],
    caption: 'Klik sel pada matriks untuk melihat proses pengurangannya.',
  },
  skalar: {
    title: 'Visualisasi perkalian skalar (k · A)',
    infographicSteps: [
      'Pilih bilangan pengali skalar k di luar tanda kurung.',
      'Kalikan bilangan k ke seluruh elemen di dalam matriks tanpa terkecuali.',
      'Ukuran ordo matriks hasil tetap sama seperti matriks semula.',
    ],
    caption: 'Pilih nilai skalar k di samping untuk melihat perubahan setiap sel.',
  },
  perkalian: {
    title: 'Animasi perkalian matriks (A × B)',
    infographicSteps: [
      'Pastikan jumlah kolom matriks kiri sama dengan jumlah baris matriks kanan.',
      'Sorot satu baris pada matriks A dan satu kolom pada matriks B.',
      'Kalikan pasangan angkanya satu per satu, lalu jumlahkan seluruh hasilnya.',
    ],
    caption: 'Gunakan tombol Putar Animasi atau Langkah untuk mengamati proses baris kali kolom.',
  },
};

export const AUDITORY_CONTENT: {
  stepsByTopic: Record<
    MatrixOpId,
    {
      title: string;
      steps: { heading: string; spokenText: string }[];
    }
  >;
} = {
  stepsByTopic: {
    penjumlahan: {
      title: 'Penjelasan suara: penjumlahan matriks',
      steps: [
        {
          heading: 'Langkah 1: cek ukuran ordo',
          spokenText:
            'Sebelum menjumlahkan dua matriks, pastikan jumlah baris dan kolom kedua matriks sama persis.',
        },
        {
          heading: 'Langkah 2: temukan elemen seletak',
          spokenText:
            'Jumlahkan angka yang posisinya sama, misalnya pojok kiri atas ditambah pojok kiri atas.',
        },
        {
          heading: 'Langkah 3: hitung hasilnya',
          spokenText:
            'Contohnya jika baris satu kolom satu berisi 4 dan 3, maka 4 ditambah 3 sama dengan 7.',
        },
      ],
    },
    pengurangan: {
      title: 'Penjelasan suara: pengurangan matriks',
      steps: [
        {
          heading: 'Langkah 1: syarat ordo sama',
          spokenText:
            'Sama seperti penjumlahan, pengurangan hanya berlaku jika ordo kedua matriks sama persis.',
        },
        {
          heading: 'Langkah 2: kurangkan posisi seletak',
          spokenText:
            'Kurangkan angka matriks pertama dengan angka seletak di matriks kedua, dan jangan dibalik.',
        },
        {
          heading: 'Langkah 3: teliti tanda negatif',
          spokenText:
            'Jika mengurangi dengan bilangan negatif, misalnya 5 dikurangi minus 2, hasilnya menjadi 5 ditambah 2 yaitu 7.',
        },
      ],
    },
    skalar: {
      title: 'Penjelasan suara: perkalian skalar',
      steps: [
        {
          heading: 'Langkah 1: kenali bilangan skalar',
          spokenText:
            'Bilangan skalar adalah bilangan tunggal di depan tanda kurung matriks, seperti 2, 3, atau setengah.',
        },
        {
          heading: 'Langkah 2: kalikan ke semua elemen',
          spokenText:
            'Kalikan seluruh angka di dalam matriks dengan bilangan skalar tersebut secara merata.',
        },
        {
          heading: 'Langkah 3: contoh sederhana',
          spokenText:
            'Jika skalar 3 dikalikan matriks berisi 2 dan 5, maka hasilnya adalah 6 dan 15 dengan ordo tetap.',
        },
      ],
    },
    perkalian: {
      title: 'Penjelasan suara: perkalian dua matriks',
      steps: [
        {
          heading: 'Langkah 1: cek syarat perkalian',
          spokenText:
            'Pastikan jumlah kolom matriks kiri sama dengan jumlah baris matriks kanan sebelum mengalikan.',
        },
        {
          heading: 'Langkah 2: aturan baris kali kolom',
          spokenText:
            'Ambil satu baris mendatar dari matriks kiri, lalu pasangkan dengan satu kolom tegak dari matriks kanan.',
        },
        {
          heading: 'Langkah 3: kalikan lalu jumlahkan',
          spokenText:
            'Kalikan tiap pasang elemen lalu jumlahkan semuanya untuk mengisi satu sel pada matriks hasil.',
        },
      ],
    },
  },
};

export const KINESTHETIC_QUIZ_DATA = [
  {
    id: 1,
    question: 'Jika A berordo 2 × 3 dan B berordo 3 × 2, berapa ordo matriks hasil A × B?',
    options: ['2 × 2', '3 × 3', '2 × 3', 'Tidak dapat dikalikan'],
    answerIndex: 0,
    feedback: 'Tepat! Kolom A (3) sama dengan baris B (3), sehingga hasilnya berordo 2 × 2.',
  },
  {
    id: 2,
    question: 'Diketahui skalar k = 4 dan elemen a₁₂ = -3. Berapa nilai posisi (1, 2) pada hasil 4A?',
    options: ['1', '-12', '12', '-7'],
    answerIndex: 1,
    feedback: 'Benar! Setiap elemen dikalikan skalar 4, jadi 4 × (-3) = -12.',
  },
  {
    id: 3,
    question: 'Manakah operasi yang tidak bisa dihitung karena berbeda ordo?',
    options: [
      'Matriks (2×2) + Matriks (2×2)',
      'Matriks (2×3) × Matriks (3×1)',
      'Matriks (2×3) - Matriks (3×2)',
      '3 × Matriks (1×4)',
    ],
    answerIndex: 2,
    feedback: 'Betul! Pengurangan wajib memiliki ordo yang sama persis.',
  },
];

export const SUMMARY_BOX_DATA = {
  title: 'Rangkuman cepat operasi hitung matriks',
  items: [
    {
      label: 'Penjumlahan (A + B)',
      rule: 'Syaratnya ordo sama. Caranya jumlahkan elemen yang seletak.',
    },
    {
      label: 'Pengurangan (A − B)',
      rule: 'Syaratnya ordo sama. Caranya kurangkan elemen yang seletak.',
    },
    {
      label: 'Perkalian skalar (k · A)',
      rule: 'Berlaku untuk semua ordo. Kalikan seluruh elemen dengan k.',
    },
    {
      label: 'Perkalian matriks (A × B)',
      rule: 'Syaratnya kolom A sama dengan baris B. Kalikan baris dan kolom lalu jumlahkan.',
    },
  ],
};
