export const STEM_PROJECT_DATA = {
  title: 'Aktivitas STEM: mengelola sampah sekolah dengan matriks',
  subtitle: 'Lembar kerja proyek kelompok (LKPD)',
  heroImage: '/src/assets/images/stem_waste_project_1796474637594.jpg',
  heroImageAlt: 'Ilustrasi tempat sampah terpilah plastik, kertas, dan organik bersama tablet data statistik',
  problemStatement:
    'Setiap hari sampah plastik, kertas, dan organik menumpuk di sekolah kita. Agar penanganannya tepat sasaran, kelompokmu akan mencatat berat sampah tersebut lalu mengolahnya dengan operasi matriks. Kelompok dibentuk dari teman dengan gaya belajar yang sama, dan setiap kelompok mengerjakan proyek dengan cara yang sesuai gaya belajarnya.',
  stages: [
    {
      step: 1,
      title: 'Pendataan sampah',
      mathTask:
        'Timbang dan catat berat sampah plastik, kertas, dan organik (kg) selama 3 hari pada minggu ke-1 dan ke-2.',
      activities: {
        visual:
          'Catat hasil timbangan pada tabel berwarna: plastik biru, kertas kuning, organik hijau.',
        auditori:
          'Timbang berdua. Satu teman membacakan angka dengan suara keras, teman lain mencatat, lalu bacakan ulang untuk memeriksa.',
        kinestetik:
          'Timbang dan pilah sampah langsung di lapangan, lalu tulis hasil timbangan pada kartu angka. Kumpulkan juga barang bekas seperti kardus dan tutup botol untuk bahan alat peraga.',
      },
    },
    {
      step: 2,
      title: 'Menyusun matriks data',
      mathTask:
        'Tulis data menjadi matriks M₁ dan M₂ berordo 3 × 3, dengan baris sebagai hari dan kolom sebagai jenis sampah.',
      activities: {
        visual:
          'Tulis M₁ dan M₂ pada kertas dan beri warna berbeda untuk setiap kolom.',
        auditori:
          'Satu teman mendiktekan angka, teman lain menyusunnya menjadi matriks, lalu cocokkan hasilnya.',
        kinestetik:
          'Buat papan matriks 3 × 3 dari kardus bekas, lalu susun M₁ dan M₂ dengan kartu angka pada papan.',
      },
    },
    {
      step: 3,
      title: 'Penjumlahan total mingguan',
      mathTask: 'Hitung M₁ + M₂ untuk mengetahui total sampah dua minggu.',
      activities: {
        visual:
          'Tulis hasil penjumlahan pada matriks baru, lalu gambar diagram batang total tiap jenis sampah.',
        auditori:
          'Hitung bergantian sambil menyebutkan setiap penjumlahan dengan suara jelas, lalu periksa hasilnya bersama.',
        kinestetik:
          'Letakkan kartu M₁ dan M₂ yang seletak berdampingan, lalu jumlahkan dan letakkan kartu hasilnya pada papan hasil.',
      },
    },
    {
      step: 4,
      title: 'Pengurangan selisih antarminggu',
      mathTask:
        'Hitung M₂ − M₁ untuk melihat jenis sampah yang bertambah (positif) atau berkurang (negatif).',
      activities: {
        visual:
          'Tulis hasil selisih dan beri warna merah untuk angka positif dan hijau untuk angka negatif.',
        auditori:
          'Jelaskan dengan kata-kata arti angka positif dan negatif pada hasil selisih, lalu rekam penjelasanmu.',
        kinestetik:
          'Kurangkan kartu M₂ dengan M₁ pada posisi yang seletak. Tandai angka positif dan negatif dengan tutup botol atau stiker berbeda warna.',
      },
    },
    {
      step: 5,
      title: 'Perkalian skalar target 20%',
      mathTask: 'Hitung 0,8 × M₁ sebagai batas sampah minggu berikutnya.',
      activities: {
        visual:
          'Tulis hasilnya pada matriks baru, lalu bandingkan dengan M₁ memakai diagram batang berdampingan.',
        auditori:
          'Jelaskan mengapa semua angka dikalikan 0,8, lalu ucapkan satu kalimat kesimpulan.',
        kinestetik:
          'Buat kartu skalar 0,8, lalu kalikan setiap kartu M₁ satu per satu dan letakkan hasilnya pada papan baru.',
      },
    },
    {
      step: 6,
      title: 'Perkalian matriks nilai jual',
      mathTask:
        'Kalikan M₁ (3 × 3) dengan matriks harga H (3 × 1) berisi 3000, 2500, dan 500 untuk mendapat nilai jual sampah tiap hari.',
      activities: {
        visual:
          'Gambar panah warna yang menghubungkan baris M₁ dan kolom H pada setiap langkah hitung.',
        auditori:
          'Jelaskan langkah baris kali kolom secara lisan seolah mengajari teman, lalu rekam.',
        kinestetik:
          'Buat papan harga H (3 × 1) berisi 3000, 2500, dan 500. Peragakan baris kali kolom dengan menggeser penunjuk (penggaris atau tali) pada satu baris M₁ dan kolom H, lalu catat hasilnya.',
      },
    },
    {
      step: 7,
      title: 'Kesimpulan dan usulan',
      mathTask:
        'Baca hasil semua matriks: jenis sampah terbanyak, jenis yang bertambah, dan total nilai jual. Tulis kesimpulan dan 1 atau 2 usulan sederhana berdasarkan angka tersebut.',
      activities: {
        visual:
          'Tempel matriks dan diagram pada poster, lalu tulis kesimpulan dan usulan di bawahnya.',
        auditori:
          'Susun naskah singkat berisi kesimpulan dan usulan, lalu rekam sebagai podcast 3 sampai 5 menit.',
        kinestetik:
          'Peragakan semua langkah di depan kelas memakai alat peraga, lalu sampaikan kesimpulan dan 1 atau 2 usulan sederhana berdasarkan angka.',
      },
    },
  ],
  stemMappingShared: {
    Science: {
      pillar: 'Science',
      focus: 'Pemilahan dan dampak lingkungan',
      detail:
        'Mengenal jenis sampah plastik, kertas, dan organik serta dampaknya bagi lingkungan sekolah.',
    },
    Mathematics: {
      pillar: 'Mathematics',
      focus: 'Operasi hitung matriks',
      detail:
        'Menerapkan penjumlahan, pengurangan, perkalian skalar 0,8, dan perkalian matriks harga jual.',
    },
  },
  stemMappingByStyle: {
    visual: {
      Technology: {
        pillar: 'Technology',
        focus: 'Pencatatan dan visualisasi',
        detail:
          'Memakai spreadsheet atau aplikasi desain untuk membuat tabel dan grafik.',
      },
      Engineering: {
        pillar: 'Engineering',
        focus: 'Perancangan poster',
        detail: 'Merancang tata letak poster agar data dan hasil hitung mudah dibaca.',
      },
    },
    auditori: {
      Technology: {
        pillar: 'Technology',
        focus: 'Perekaman',
        detail: 'Memakai perekam suara ponsel untuk wawancara dan podcast.',
      },
      Engineering: {
        pillar: 'Engineering',
        focus: 'Perancangan naskah',
        detail: 'Merancang naskah penjelasan yang runtut dan mudah dipahami.',
      },
    },
    kinestetik: {
      Technology: {
        pillar: 'Technology',
        focus: 'Pengukuran',
        detail: 'Memakai timbangan digital untuk menimbang sampah.',
      },
      Engineering: {
        pillar: 'Engineering',
        focus: 'Perancangan alat peraga',
        detail:
          'Merancang dan membuat alat peraga operasi matriks dari barang bekas.',
      },
    },
  },
  products: [
    {
      styleKey: 'visual' as const,
      styleLabel: 'Visual',
      productTitle: 'Poster matriks sampah sekolah',
      description:
        'Poster berisi matriks data, hasil operasi, diagram, dan kesimpulan. Dipamerkan dalam galeri poster di kelas.',
    },
    {
      styleKey: 'auditori' as const,
      styleLabel: 'Auditori',
      productTitle: 'Podcast matriks sampah',
      description:
        'Rekaman 3-5 menit yang menjelaskan langkah perhitungan, hasil, dan kesimpulan.',
    },
    {
      styleKey: 'kinestetik' as const,
      styleLabel: 'Kinestetik',
      productTitle: 'Alat peraga matriks sampah',
      description:
        'Alat peraga operasi matriks dari barang bekas, misalnya papan kardus dan kartu angka dari tutup botol, beserta peragaannya di depan kelas.',
    },
  ],
  submissionLinks: {
    formUploadUrl: 'https://forms.gle/rTzE5rnHj6dEonPJ6',
  },
};

export const REFLECTION_DATA = {
  heading: 'Refleksi pembelajaran',
  subheading: 'Ceritakan pengalaman belajarmu hari ini agar pembelajaran berikutnya semakin baik.',
  suitabilityOptions: ['Sangat sesuai', 'Sesuai', 'Kurang sesuai', 'Tidak sesuai'] as const,
  confidenceLabels: [
    { value: 1, label: '1, masih bingung dan butuh bantuan' },
    { value: 2, label: '2, mulai paham konsep dasarnya' },
    { value: 3, label: '3, cukup yakin mengerjakan sendiri' },
    { value: 4, label: '4, sangat yakin dan siap membantu teman' },
  ],
};

export const PROFILE_DATA = {
  heading: 'Profil pembuat dan referensi',
  subheading: 'Informasi pengembang media pembelajaran Magic Math dan daftar pustaka.',
  avatarImage: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_11.05.25_48298ce5.jpeg',
  name: 'Zulfa Nur Insyani',
  nim: 'B2B023031',
  program: 'Program Studi Pendidikan Matematika',
  university: 'Universitas Muhammadiyah Semarang',
  advisor: 'Martyana Prihaswati, S.Si., M.Pd.',
  advisors: [
    'Martyana Prihaswati, S.Si., M.Pd.',
    'Dr. Venissa Dian Mawarsari, M.Pd.',
  ],
  contact: 'zulfainsyani@gmail.com',
  aboutMedia:
    'Magic Math dikembangkan sebagai media pembelajaran interaktif operasi hitung matriks untuk siswa kelas XI SMA berbasis gaya belajar VAK dan pendekatan STEM.',
  references: [
    {
      title: 'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (2021). Matematika untuk SMA/SMK Kelas XI.',
      detail: 'Pusat Kurikulum dan Perbukuan.',
    },
    {
      title: 'DePorter, B., Reardon, M., & Singer-Nourie, S. (2010). Quantum Teaching.',
      detail: 'Penerbit Kaifa (Referensi gaya belajar Visual, Auditori, dan Kinestetik).',
    },
    {
      title: 'Bybee, R. W. (2013). The Case for STEM Education.',
      detail: 'NSTA Press (Referensi pendekatan Science, Technology, Engineering, and Mathematics).',
    },
  ],
};
