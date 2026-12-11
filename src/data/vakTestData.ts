import { LearningStyle, VakQuestion } from '../types';

export const VAK_QUESTIONS: VakQuestion[] = [
  {
    id: 1,
    question: 'Saat kamu membaca sebuah cerita, apa yang paling kamu bayangkan?',
    options: [
      { key: 'A', style: 'visual', text: 'Wajah para tokoh dan pemandangan tempat kejadiannya.' },
      { key: 'B', style: 'auditori', text: 'Suara para tokoh saat mereka berbicara.' },
      { key: 'C', style: 'kinestetik', text: 'Merasakan apa yang dirasakan oleh tokoh utama.' },
    ],
  },
  {
    id: 2,
    question: 'Saat kamu bosan di kelas, apa yang biasanya kamu lakukan?',
    options: [
      { key: 'A', style: 'visual', text: 'Menggambar atau mencoret-coret di buku catatanmu.' },
      { key: 'B', style: 'auditori', text: 'Berbisik atau mengobrol pelan dengan teman sebangku.' },
      { key: 'C', style: 'kinestetik', text: 'Mengetuk-ngetukkan jari atau pulpen ke meja.' },
    ],
  },
  {
    id: 3,
    question: 'Kamu ingin belajar cara memasak resep baru. Apa yang kamu pilih?',
    options: [
      { key: 'A', style: 'visual', text: 'Menonton video masak yang menunjukkan setiap langkahnya.' },
      { key: 'B', style: 'auditori', text: 'Mendengarkan podcast atau acara radio tentang masak.' },
      { key: 'C', style: 'kinestetik', text: 'Langsung praktik di dapur dan mengikuti resep sambil jalan.' },
    ],
  },
  {
    id: 4,
    question: 'Kamu sedang belajar cara menggunakan aplikasi baru di ponsel. Apa yang akan kamu lakukan?',
    options: [
      { key: 'A', style: 'visual', text: 'Melihat video tutorial yang menunjukkan langkah-langkahnya.' },
      { key: 'B', style: 'auditori', text: 'Mendengarkan teman yang menjelaskan cara menggunakannya.' },
      { key: 'C', style: 'kinestetik', text: 'Langsung mencoba-coba sendiri semua fiturnya.' },
    ],
  },
  {
    id: 5,
    question: 'Kamu sedang belajar sebuah tarian baru. Bagaimana cara tercepatmu untuk bisa?',
    options: [
      { key: 'A', style: 'visual', text: 'Menonton video penari yang melakukannya berulang-ulang.' },
      { key: 'B', style: 'auditori', text: 'Mendengarkan instruktur yang memberi aba-aba hitungan dan gerakan.' },
      { key: 'C', style: 'kinestetik', text: 'Langsung ikut bergerak dan menirukan gerakannya.' },
    ],
  },
  {
    id: 6,
    question: 'Kamu sedang berada di museum. Apa yang paling menarik perhatianmu?',
    options: [
      { key: 'A', style: 'visual', text: 'Lukisan, patung, dan tampilan visual lainnya.' },
      { key: 'B', style: 'auditori', text: 'Mendengarkan pemandu wisata atau audio guide yang menjelaskan tentang pameran.' },
      { key: 'C', style: 'kinestetik', text: 'Menyentuh benda-benda pameran yang interaktif (jika diizinkan).' },
    ],
  },
  {
    id: 7,
    question: 'Saat kamu berbelanja baju, apa yang paling memengaruhi keputusanmu?',
    options: [
      { key: 'A', style: 'visual', text: 'Warna, pola, dan model baju tersebut saat kamu lihat.' },
      { key: 'B', style: 'auditori', text: 'Pendapat teman atau pramuniaga tentang baju itu.' },
      { key: 'C', style: 'kinestetik', text: 'Rasa nyaman saat bahan baju itu menyentuh kulitmu ketika dicoba.' },
    ],
  },
  {
    id: 8,
    question: 'Kamu akan pergi ke tempat baru. Bagaimana caramu mengetahui arahnya?',
    options: [
      { key: 'A', style: 'visual', text: 'Melihat peta atau aplikasi peta di ponsel.' },
      { key: 'B', style: 'auditori', text: 'Meminta seseorang untuk menjelaskan arah jalannya kepadamu.' },
      { key: 'C', style: 'kinestetik', text: 'Mengikuti petunjuk arah sambil berjalan atau berkendara.' },
    ],
  },
  {
    id: 9,
    question: 'Apa yang paling kamu ingat dari sebuah film yang baru kamu tonton?',
    options: [
      { key: 'A', style: 'visual', text: 'Pemandangan indah atau efek visual yang keren.' },
      { key: 'B', style: 'auditori', text: 'Musik, dialog, atau efek suara yang mengesankan.' },
      { key: 'C', style: 'kinestetik', text: 'Perasaan tegang atau gembira yang kamu rasakan saat menonton.' },
    ],
  },
  {
    id: 10,
    question: 'Kamu harus memberikan presentasi di depan kelas. Bagaimana kamu mempersiapkannya?',
    options: [
      { key: 'A', style: 'visual', text: 'Membuat slide presentasi yang penuh dengan gambar dan diagram.' },
      { key: 'B', style: 'auditori', text: 'Berlatih mengucapkan isi presentasimu berulang kali.' },
      { key: 'C', style: 'kinestetik', text: 'Berlatih sambil berjalan-jalan atau menggunakan gerakan tangan.' },
    ],
  },
  {
    id: 11,
    question: 'Saat kamu menjelaskan sesuatu kepada teman, kamu cenderung...',
    options: [
      { key: 'A', style: 'visual', text: 'Menggunakan gambar atau coretan untuk membantu penjelasan.' },
      { key: 'B', style: 'auditori', text: 'Menjelaskannya secara lisan dengan detail.' },
      { key: 'C', style: 'kinestetik', text: 'Menggunakan gerakan tangan dan bahasa tubuh.' },
    ],
  },
  {
    id: 12,
    question: 'Kamu ingin mengingat nomor telepon temanmu. Bagaimana caramu?',
    options: [
      { key: 'A', style: 'visual', text: 'Membayangkan bentuk angka-angka tersebut di kepalamu.' },
      { key: 'B', style: 'auditori', text: 'Mengulang-ulang nomor tersebut dengan suara keras.' },
      { key: 'C', style: 'kinestetik', text: 'Menekan angka-angka tersebut di ponsel beberapa kali.' },
    ],
  },
  {
    id: 13,
    question: 'Saat guru menjelaskan pelajaran penting, apa yang paling membantumu mengerti?',
    options: [
      { key: 'A', style: 'visual', text: 'Melihat diagram, gambar, atau grafik yang ditampilkan guru.' },
      { key: 'B', style: 'auditori', text: 'Mendengarkan penjelasan lisan dari guru dengan saksama.' },
      { key: 'C', style: 'kinestetik', text: 'Melakukan percobaan atau aktivitas langsung yang berkaitan dengan pelajaran.' },
    ],
  },
  {
    id: 14,
    question: 'Kamu sedang berlibur di pantai. Apa yang paling kamu nikmati?',
    options: [
      { key: 'A', style: 'visual', text: 'Pemandangan matahari terbenam dan birunya laut.' },
      { key: 'B', style: 'auditori', text: 'Suara deburan ombak dan angin.' },
      { key: 'C', style: 'kinestetik', text: 'Merasakan pasir di kakimu dan berenang di air.' },
    ],
  },
  {
    id: 15,
    question: 'Kamu sedang merakit sebuah mainan atau model. Apa yang akan kamu lakukan?',
    options: [
      { key: 'A', style: 'visual', text: 'Mengikuti gambar atau diagram petunjuk perakitan.' },
      { key: 'B', style: 'auditori', text: 'Meminta seseorang membacakan instruksinya untukmu.' },
      { key: 'C', style: 'kinestetik', text: 'Langsung mencoba menyatukan bagian-bagiannya berdasarkan feeling.' },
    ],
  },
  {
    id: 16,
    question: 'Apa yang membuatmu paling mudah mengingat nama seseorang?',
    options: [
      { key: 'A', style: 'visual', text: 'Mengingat wajah orang tersebut.' },
      { key: 'B', style: 'auditori', text: 'Mengulang-ulang namanya setelah berkenalan.' },
      { key: 'C', style: 'kinestetik', text: 'Berjabat tangan atau berinteraksi fisik dengannya.' },
    ],
  },
];

export const VAK_STYLE_META: Record<
  LearningStyle,
  {
    label: string;
    shortTitle: string;
    summary: string;
    studyTips: string;
    barColor: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  visual: {
    label: 'Visual',
    shortTitle: 'Pembelajar Visual',
    summary:
      'Kamu cepat memahami pola lewat warna, gambar, dan tabel. Di halaman Materi, coba ikuti animasi sorotan baris dan kolom.',
    studyTips: 'Gunakan warna berbeda untuk membedakan baris dan kolom saat mengalikan matriks.',
    barColor: 'bg-blue-600',
    badgeBg: 'bg-blue-50 border-blue-200',
    badgeText: 'text-blue-700',
  },
  auditori: {
    label: 'Auditori',
    shortTitle: 'Pembelajar Auditori',
    summary:
      'Kamu mudah memahami konsep lewat penjelasan lisan dan irama. Di halaman Materi, manfaatkan tombol suara dan lagu pengingat.',
    studyTips: 'Ucapkan aturan baris kali kolom dengan suara pelan saat berlatih.',
    barColor: 'bg-orange-500',
    badgeBg: 'bg-orange-50 border-orange-200',
    badgeText: 'text-orange-700',
  },
  kinestetik: {
    label: 'Kinestetik',
    shortTitle: 'Pembelajar Kinestetik',
    summary:
      'Kamu paling nyaman belajar sambil langsung mencoba dan menggerakkan benda. Di halaman Materi, gunakan simulasi seret-lepas dan isian langsung.',
    studyTips: 'Telusuri baris ke kanan dan kolom ke bawah memakai jari saat menghitung perkalian.',
    barColor: 'bg-emerald-600',
    badgeBg: 'bg-emerald-50 border-emerald-200',
    badgeText: 'text-emerald-700',
  },
};

export const VAK_DISCLAIMER = 'Hasil tes ini hanya rekomendasi, bukan penilaian psikologi resmi.';
