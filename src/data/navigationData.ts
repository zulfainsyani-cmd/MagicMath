import { NavItem } from '../types';

export const NAV_ITEMS: NavItem[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'petunjuk', label: 'Petunjuk' },
  { id: 'tujuan', label: 'Tujuan' },
  { id: 'tes', label: 'Tes Gaya Belajar' },
  { id: 'materi', label: 'Materi' },
  { id: 'latihan', label: 'Latihan' },
  { id: 'stem', label: 'Aktivitas STEM' },
  { id: 'refleksi', label: 'Refleksi' },
  { id: 'profil', label: 'Profil' },
];

export const HOME_CONTENT = {
  title: 'Magic Math',
  subtitle: 'Belajar matriks dengan caramu',
  description:
    'Media pembelajaran interaktif Matematika kelas XI SMA untuk menguasai penjumlahan, pengurangan, perkalian skalar, dan perkalian matriks sesuai gaya belajar Visual, Auditori, atau Kinestetik.',
  ctaLabel: 'Mulai Belajar',
  heroImage: '/src/assets/images/hero_magic_math_1796474637063.jpg',
  heroImageAlt: 'Ilustrasi grid matriks berwarna biru dan oranye di meja belajar siswa',
  highlights: [
    {
      title: 'Sesuai gaya belajarmu',
      detail: 'Pilih gaya belajar Visual, Auditori, atau Kinestetik sesuai hasil tes.',
    },
    {
      title: 'Interaktif dan praktis',
      detail: 'Animasi baris-kolom, suara penjelasan, dan simulasi seret-lepas.',
    },
    {
      title: 'Konteks nyata dan STEM',
      detail: 'Latihan kantin sekolah hingga proyek pengelolaan sampah.',
    },
  ],
};

export const GUIDE_CONTENT = {
  heading: 'Petunjuk penggunaan Magic Math',
  subheading: 'Ikuti panduan singkat berikut agar belajarmu lebih terarah dan nyaman.',
  howToUse: [
    {
      step: '1',
      title: 'Gunakan menu di atas',
      description:
        'Pilih menu di bagian atas untuk berpindah halaman kapan saja. Menu yang sedang kamu buka ditandai warna biru, dan kamu tidak perlu masuk akun.',
    },
    {
      step: '2',
      title: 'Isi tes gaya belajar',
      description:
        'Buka menu Tes Gaya Belajar, jawab 16 pertanyaan dengan pilihan yang paling sesuai denganmu, lalu lihat hasil dan rekomendasi materi sesuai gaya belajarmu.',
    },
    {
      step: '3',
      title: 'Pelajari materi sesuai gayamu',
      description: 'Di halaman Materi tersedia tiga gaya belajar.',
      styles: [
        {
          iconKey: 'eye',
          label: 'Visual',
          text: 'Lihat animasi dan infografik, lalu tekan "Putar ulang" untuk mengulangnya.',
        },
        {
          iconKey: 'volume',
          label: 'Auditori',
          text: 'Tekan "Dengarkan penjelasan" untuk mendengar langkah-langkahnya.',
        },
        {
          iconKey: 'hand',
          label: 'Kinestetik',
          text: 'Geser atau isi angka pada simulasi untuk mencoba langsung.',
        },
      ],
    },
  ],
  practiceHintNote: "Saat berlatih, tekan 'Butuh petunjuk?' jika kamu kesulitan.",
  iconMeanings: [
    {
      iconKey: 'eye',
      label: 'Visual',
      meaning: 'Materi dengan gambar dan animasi.',
    },
    {
      iconKey: 'volume',
      label: 'Auditori',
      meaning: 'Materi dengan penjelasan suara.',
    },
    {
      iconKey: 'hand',
      label: 'Kinestetik',
      meaning: 'Materi dengan simulasi dan praktik langsung.',
    },
    {
      iconKey: 'lightbulb',
      label: 'Petunjuk',
      meaning: 'Bantuan bertahap saat berlatih.',
    },
    {
      iconKey: 'recommended',
      label: 'Direkomendasikan',
      meaning: 'Materi yang paling cocok dengan gaya belajarmu.',
    },
    {
      iconKey: 'result',
      label: 'Benar dan salah',
      meaning: 'Tanda hasil jawaban di latihan.',
    },
  ],
  learningFlow: [
    {
      id: 'tes',
      title: 'Tes Gaya Belajar',
      subtitle: 'Kenali cara belajar yang cocok untukmu.',
    },
    {
      id: 'materi',
      title: 'Materi',
      subtitle: 'Pelajari konsep operasi hitung matriks.',
    },
    {
      id: 'latihan',
      title: 'Latihan',
      subtitle: 'Asah pemahamanmu lewat soal-soal.',
    },
    {
      id: 'stem',
      title: 'Aktivitas STEM',
      subtitle: 'Terapkan konsep dalam kegiatan kelompok.',
    },
    {
      id: 'refleksi',
      title: 'Refleksi',
      subtitle: 'Tinjau kembali apa yang sudah kamu pelajari.',
    },
  ],
};

export const OBJECTIVES_CONTENT = {
  heading: 'Tujuan pembelajaran',
  subheading: 'Acuan kompetensi materi operasi hitung matriks untuk siswa kelas XI SMA.',
  capaianPembelajaran:
    'Di akhir fase F, peserta didik mampu menyajikan data dalam bentuk matriks serta melakukan penjumlahan, pengurangan, perkalian skalar, dan perkalian dua matriks untuk menyelesaikan masalah sehari-hari.',
  tujuanPembelajaran: [
    {
      number: '1',
      goal: 'Menentukan hasil penjumlahan dan pengurangan matriks.',
      indicator:
        'menyebutkan syarat dua matriks dapat dijumlahkan atau dikurangkan, lalu menghitung hasilnya dengan benar.',
    },
    {
      number: '2',
      goal: 'Menentukan hasil perkalian skalar dengan matriks.',
      indicator:
        'mengalikan setiap bilangan di dalam matriks dengan bilangan skalar secara benar.',
    },
    {
      number: '3',
      goal: 'Menentukan hasil perkalian dua matriks.',
      indicator:
        'memeriksa apakah dua matriks dapat dikalikan, lalu menghitung hasilnya dengan langkah baris dikali kolom.',
    },
    {
      number: '4',
      goal: 'Menggunakan operasi hitung matriks untuk menyelesaikan masalah sehari-hari.',
      indicator:
        'mengubah masalah sehari-hari menjadi bentuk matriks, lalu menyelesaikannya dengan operasi yang tepat.',
    },
  ],
};
