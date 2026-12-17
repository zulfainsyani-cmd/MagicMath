import {
  ExerciseHint,
  ExerciseStageId,
  GeneratedMission,
  MissionContextId,
  MissionQuestionOption,
  StorySentence,
  StudentIdentity,
} from '../types';

// ---------- Deterministic Seeded PRNG (FNV-1a hash + Mulberry32) ----------

function hashStringToUint32(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

class SeededRng {
  private state: number;

  constructor(seedStr: string) {
    const hashed = hashStringToUint32(seedStr);
    this.state = hashed === 0 ? 123456789 : hashed;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  bool(): boolean {
    return this.next() >= 0.5;
  }

  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  shuffle<T>(arr: readonly T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}

const OPTION_KEYS: ('a' | 'b' | 'c' | 'd')[] = ['a', 'b', 'c', 'd'];

function buildShuffledOptions(
  rng: SeededRng,
  rawItems: { label: string; isCorrect: boolean }[]
): {
  options: MissionQuestionOption[];
  correctKey: 'a' | 'b' | 'c' | 'd';
} {
  const shuffled = rng.shuffle(rawItems);
  let correctKey: 'a' | 'b' | 'c' | 'd' = 'a';
  const options: MissionQuestionOption[] = shuffled.map((item, idx) => {
    const key = OPTION_KEYS[idx];
    if (item.isCorrect) {
      correctKey = key;
    }
    return { key, label: item.label };
  });
  return { options, correctKey };
}

// ---------- Dynamic Matrix Math Computation ----------

function addMatrices(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((val, c) => val + b[r][c]));
}

function subMatrices(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((val, c) => val - b[r][c]));
}

function scaleMatrix(k: number, a: number[][]): number[][] {
  return a.map((row) => row.map((val) => k * val));
}

function mulMatrices(a: number[][], b: number[][]): number[][] {
  const rows = a.length;
  const inner = a[0].length;
  const cols = b[0].length;
  const result: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      let sum = 0;
      for (let k = 0; k < inner; k += 1) {
        sum += a[r][k] * b[k][c];
      }
      result[r][c] = sum;
    }
  }
  return result;
}

function sumMatrix(m: number[][]): number {
  return m.reduce((acc, row) => acc + row.reduce((rAcc, v) => rAcc + v, 0), 0);
}

export function formatIndoNumber(n: number, maxDecimals = 1): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round((n + Number.EPSILON) * factor) / factor;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(maxDecimals).replace(/\.?0+$/, '').replace('.', ',');
}

export function getMissionWeightPerStage(missionNumber: 1 | 2 | 3 | 4 | 5): number {
  switch (missionNumber) {
    case 1:
      return 3;
    case 2:
      return 4;
    case 3:
      return 5;
    case 4:
      return 6;
    case 5:
      return 7;
  }
}

// ---------- Seed Helpers ----------

const SESSION_SEED_KEY = 'magic_math_latihan_session_seed';

export function getOrCreateSessionSeed(): string {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const existing = window.sessionStorage.getItem(SESSION_SEED_KEY);
      if (existing) return existing;
      const fresh = `sesi-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
      window.sessionStorage.setItem(SESSION_SEED_KEY, fresh);
      return fresh;
    }
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
  return `sesi-mem-${Math.floor(Math.random() * 1e6)}`;
}

export function buildMissionSeed(
  identity: StudentIdentity | null,
  sessionSeed: string,
  retryNonce: number
): string {
  const cleanName = identity?.nama.trim().toLowerCase() ?? '';
  const cleanAbsen = identity?.noAbsen.trim() ?? '';
  if (cleanName.length > 0 && cleanAbsen.length > 0) {
    return `siswa:${cleanName}#${cleanAbsen}#retry:${retryNonce}`;
  }
  return `anon:${sessionSeed}#retry:${retryNonce}`;
}

export function hasIdentitySeed(identity: StudentIdentity | null): boolean {
  return Boolean(
    identity && identity.nama.trim().length > 0 && identity.noAbsen.trim().length > 0
  );
}

// ---------- Hint Builders (Dynamic per Stage & VAK) ----------

function buildDynamicHints(params: {
  stage1Hint: {
    visualCaption: string;
    keyFactsSummary: string;
    auditory: string;
    kinChoices: string[];
    kinCorrect: string;
    kinPrompt: string;
  };
  stage2Hint: {
    opGuide: string;
    leftMatrix: (string | number)[][];
    operator: string;
    rightMatrix?: (string | number)[][];
    caption: string;
    note: string;
    auditory: string;
    kinChoices: string[];
    kinCorrect: string;
    kinPrompt: string;
  };
  stage3Hint: {
    leftMatrix: (string | number)[][];
    operator: string;
    rightMatrix?: (string | number)[][];
    resultPreview: (string | number)[][];
    caption: string;
    stepNote: string;
    auditory: string;
    kinTarget: string;
    kinChoices: string[];
    kinCorrect: string;
  };
  stage4Hint: {
    resultMatrix: (string | number)[][];
    caption: string;
    note: string;
    auditory: string;
    kinTarget: string;
    kinChoices: string[];
    kinCorrect: string;
  };
}): Record<ExerciseStageId, [ExerciseHint, ExerciseHint, ExerciseHint]> {
  return {
    1: [
      {
        level: 1,
        label: 'Arah awal',
        text: 'Baca setiap kalimat dengan cermat. Pilih kalimat yang memuat data angka penting, hindari keterangan tambahan yang tidak memengaruhi hitungan.',
        auditoryScript: params.stage1Hint.auditory,
      },
      {
        level: 2,
        label: 'Saring informasi',
        text: `Fokus pada fakta inti: ${params.stage1Hint.keyFactsSummary}. Kalimat pengecoh tidak diperlukan pada kolom Diketahui.`,
        visualData: {
          caption: params.stage1Hint.visualCaption,
          highlightNote: params.stage1Hint.keyFactsSummary,
        },
        auditoryScript: `Pastikan kalimat yang kamu pilih di Diketahui hanyalah fakta untuk menghitung: ${params.stage1Hint.keyFactsSummary}.`,
      },
      {
        level: 3,
        label: 'Rumuskan pertanyaan',
        text: 'Tuliskan dengan kalimat sendiri hal apa yang ingin dicari pada akhir cerita di kolom Ditanya.',
        kinestheticPrompt: {
          instruction: params.stage1Hint.kinPrompt,
          targetLabel: 'Fokus inti',
          choices: params.stage1Hint.kinChoices,
          correctChoice: params.stage1Hint.kinCorrect,
        },
      },
    ],
    2: [
      {
        level: 1,
        label: 'Panduan operasi',
        text: `Penjumlahan menggabungkan elemen seletak, pengurangan mencari selisih elemen seletak, perkalian skalar menggandakan seluruh elemen dengan suatu bilangan, dan perkalian matriks memasangkan baris dengan kolom. ${params.stage2Hint.opGuide}`,
        auditoryScript: params.stage2Hint.auditory,
      },
      {
        level: 2,
        label: 'Susun baris & kolom',
        text: params.stage2Hint.note,
        visualData: {
          caption: params.stage2Hint.caption,
          leftMatrix: params.stage2Hint.leftMatrix,
          operator: params.stage2Hint.operator,
          rightMatrix: params.stage2Hint.rightMatrix,
          highlightNote: params.stage2Hint.note,
        },
      },
      {
        level: 3,
        label: 'Uji ordo hasil',
        text: 'Pastikan ukuran baris dan kolom matriks yang kamu susun sesuai dengan sifat operasi yang dipilih.',
        kinestheticPrompt: {
          instruction: params.stage2Hint.kinPrompt,
          targetLabel: 'Ordo yang sesuai',
          choices: params.stage2Hint.kinChoices,
          correctChoice: params.stage2Hint.kinCorrect,
        },
      },
    ],
    3: [
      {
        level: 1,
        label: 'Mulai dari elemen awal',
        text: 'Hitung elemen baris ke-1 kolom ke-1 terlebih dahulu secara teliti agar pola sel berikutnya mudah diikuti.',
        auditoryScript: params.stage3Hint.auditory,
      },
      {
        level: 2,
        label: 'Langkah perhitungan',
        text: params.stage3Hint.stepNote,
        visualData: {
          caption: params.stage3Hint.caption,
          leftMatrix: params.stage3Hint.leftMatrix,
          operator: params.stage3Hint.operator,
          rightMatrix: params.stage3Hint.rightMatrix,
          resultMatrix: params.stage3Hint.resultPreview,
          highlightNote: params.stage3Hint.stepNote,
        },
      },
      {
        level: 3,
        label: 'Latihan cepat',
        text: 'Uji perhitunganmu untuk salah satu elemen agar yakin langkahmu sudah benar.',
        kinestheticPrompt: {
          instruction: 'Coba hitung nilai elemen target berikut sebelum mengisi matriks penuh.',
          targetLabel: params.stage3Hint.kinTarget,
          choices: params.stage3Hint.kinChoices,
          correctChoice: params.stage3Hint.kinCorrect,
        },
      },
    ],
    4: [
      {
        level: 1,
        label: 'Cek kewajaran & ordo',
        text: 'Bandingkan ukuran baris × kolom serta besar nilainya dengan situasi nyata pada cerita.',
        auditoryScript: params.stage4Hint.auditory,
      },
      {
        level: 2,
        label: 'Maknai hasil matriks',
        text: params.stage4Hint.note,
        visualData: {
          caption: params.stage4Hint.caption,
          resultMatrix: params.stage4Hint.resultMatrix,
          highlightNote: params.stage4Hint.note,
        },
      },
      {
        level: 3,
        label: 'Pastikan kesimpulan',
        text: 'Pilih kalimat kesimpulan yang menyebut hasil hitungan dan konteks masalah secara tepat.',
        kinestheticPrompt: {
          instruction: 'Tentukan nilai atau pilihan kesimpulan yang sesuai dengan matriks hasil.',
          targetLabel: params.stage4Hint.kinTarget,
          choices: params.stage4Hint.kinChoices,
          correctChoice: params.stage4Hint.kinCorrect,
        },
      },
    ],
  };
}

// ============================================================================
// SOAL 1: Penjumlahan atau Pengurangan Dua Matriks Kontekstual (1 pengecoh)
// ============================================================================

interface S1TemplateSpec {
  id: string;
  contextId: MissionContextId;
  contextLabel: string;
  rowLabels: [string, string];
  colLabels: [string, string];
  unitNoun: string;
  buildStory: (
    mode: 'penjumlahan' | 'pengurangan',
    a: number[][],
    b: number[][]
  ) => {
    sentences: StorySentence[];
    ditanyaKeywordGroups: string[][];
    exampleDitanya: string;
    labelA: string;
    labelB: string;
    recheckCorrect: string;
    recheckWrongs: [string, string, string];
    conclusionBuilder: (res: number[][]) => {
      correct: string;
      wrongs: [string, string, string];
    };
  };
}

const S1_TEMPLATES: S1TemplateSpec[] = [
  {
    id: 's1-perpustakaan',
    contextId: 'perpustakaan',
    contextLabel: 'Perpustakaan',
    rowLabels: ['Fiksi', 'Sains'],
    colLabels: ['Kelas X', 'Kelas XI'],
    unitNoun: 'eksemplar',
    buildStory: (mode, a, b) =>
      mode === 'penjumlahan'
        ? {
            labelA: 'Rak Timur',
            labelB: 'Rak Barat',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Di Rak Timur perpustakaan tersedia ${a[0][0]} buku Fiksi dan ${a[1][0]} buku Sains untuk Kelas X, serta ${a[0][1]} buku Fiksi dan ${a[1][1]} buku Sains untuk Kelas XI.`,
                factSummary: `Rak Timur: Fiksi (${a[0][0]} Kelas X, ${a[0][1]} Kelas XI) dan Sains (${a[1][0]} Kelas X, ${a[1][1]} Kelas XI)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Ruang baca perpustakaan baru saja dicat ulang minggu lalu dengan warna krem.',
                factSummary: 'Ruang baca dicat ulang (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Sementara itu, Rak Barat menyimpan ${b[0][0]} buku Fiksi dan ${b[1][0]} buku Sains untuk Kelas X, serta ${b[0][1]} buku Fiksi dan ${b[1][1]} buku Sains untuk Kelas XI.`,
                factSummary: `Rak Barat: Fiksi (${b[0][0]} Kelas X, ${b[0][1]} Kelas XI) dan Sains (${b[1][0]} Kelas X, ${b[1][1]} Kelas XI)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Menjelang pekan literasi, petugas ingin menggabungkan koleksi kedua rak tersebut untuk mengetahui jumlah total masing-masing buku Fiksi dan Sains bagi Kelas X dan Kelas XI.',
              },
            ],
            ditanyaKeywordGroups: [
              ['jumlah', 'total', 'gabung', 'seluruh', 'semua', 'banyak', 'berapa'],
              ['buku', 'fiksi', 'sains', 'koleksi', 'eksemplar', 'rak'],
            ],
            exampleDitanya:
              'Berapa jumlah total buku Fiksi dan Sains untuk Kelas X dan Kelas XI setelah koleksi Rak Timur dan Rak Barat digabung?',
            recheckCorrect:
              'Hasil berordo 2 × 2 dan setiap nilainya lebih besar atau sama dengan nilai tiap rak karena merupakan gabungan.',
            recheckWrongs: [
              'Hasil berordo 2 × 4 karena jumlah kolom bertambah dua kali lipat.',
              'Hasil harus bernilai negatif agar menunjukkan buku berkurang.',
              'Ordo matriks hasil berubah menjadi 4 × 2.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Total buku gabungan adalah Fiksi Kelas X ${res[0][0]}, Fiksi Kelas XI ${res[0][1]}, Sains Kelas X ${res[1][0]}, dan Sains Kelas XI ${res[1][1]} eksemplar.`,
              wrongs: [
                `Total buku gabungan Fiksi Kelas X menjadi ${res[0][0] + 4} dan Sains Kelas XI ${Math.max(1, res[1][1] - 3)} eksemplar.`,
                'Buku di Rak Timur dan Rak Barat tidak dapat dijumlahkan karena ordonya sama.',
                `Hanya buku Fiksi yang bertambah, sedangkan Sains Kelas XI berjumlah ${res[0][1]} eksemplar.`,
              ],
            }),
          }
        : {
            labelA: 'Tersedia pagi',
            labelB: 'Dipinjam',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Pada pagi hari, rak perpustakaan menyimpan ${a[0][0]} buku Fiksi dan ${a[1][0]} buku Sains untuk Kelas X, serta ${a[0][1]} buku Fiksi dan ${a[1][1]} buku Sains untuk Kelas XI.`,
                factSummary: `Stok awal: Fiksi (${a[0][0]} Kelas X, ${a[0][1]} Kelas XI) dan Sains (${a[1][0]} Kelas X, ${a[1][1]} Kelas XI)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Jam kunjungan perpustakaan dibuka mulai pukul tujuh pagi hingga pukul tiga sore.',
                factSummary: 'Jam buka perpustakaan (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Hingga siang hari, siswa meminjam ${b[0][0]} buku Fiksi dan ${b[1][0]} buku Sains Kelas X, serta ${b[0][1]} buku Fiksi dan ${b[1][1]} buku Sains Kelas XI.`,
                factSummary: `Buku dipinjam: Fiksi (${b[0][0]} Kelas X, ${b[0][1]} Kelas XI) dan Sains (${b[1][0]} Kelas X, ${b[1][1]} Kelas XI)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Petugas perlu menghitung sisa masing-masing buku Fiksi dan Sains untuk Kelas X dan Kelas XI yang masih tersedia di rak.',
              },
            ],
            ditanyaKeywordGroups: [
              ['sisa', 'tersisa', 'selisih', 'kurang', 'tinggal', 'berapa', 'masih'],
              ['buku', 'fiksi', 'sains', 'rak', 'eksemplar', 'tersedia'],
            ],
            exampleDitanya:
              'Berapa sisa buku Fiksi dan Sains untuk Kelas X dan Kelas XI yang masih ada di rak?',
            recheckCorrect:
              'Hasil berordo 2 × 2 dan seluruh sel bernilai non-negatif serta tidak melebihi stok awal.',
            recheckWrongs: [
              'Hasil berordo 2 × 1 karena kolom Kelas XI hilang saat dikurangi.',
              'Nilai sisa boleh lebih besar daripada stok awal.',
              'Hasil berordo 4 × 1.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Sisa buku di rak adalah Fiksi Kelas X ${res[0][0]}, Fiksi Kelas XI ${res[0][1]}, Sains Kelas X ${res[1][0]}, dan Sains Kelas XI ${res[1][1]} eksemplar.`,
              wrongs: [
                `Sisa buku Fiksi Kelas X ${res[0][0] + 5} eksemplar karena peminjaman dijumlahkan.`,
                'Sisa buku Sains Kelas XI bernilai negatif sehingga perlu dihapus.',
                `Sisa buku untuk seluruh kategori sama rata yaitu ${res[0][0]} eksemplar.`,
              ],
            }),
          },
  },
  {
    id: 's1-kantin',
    contextId: 'kantin',
    contextLabel: 'Kantin Sekolah',
    rowLabels: ['Roti Isi', 'Susu Kotak'],
    colLabels: ['Sesi Pagi', 'Sesi Siang'],
    unitNoun: 'buah',
    buildStory: (mode, a, b) =>
      mode === 'penjumlahan'
        ? {
            labelA: 'Hari Senin',
            labelB: 'Hari Selasa',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Pada hari Senin, Kantin Sehat menjual ${a[0][0]} Roti Isi dan ${a[1][0]} Susu Kotak pada Sesi Pagi, serta ${a[0][1]} Roti Isi dan ${a[1][1]} Susu Kotak pada Sesi Siang.`,
                factSummary: `Senin: Roti (${a[0][0]} pagi, ${a[0][1]} siang) dan Susu (${a[1][0]} pagi, ${a[1][1]} siang)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Kantin memiliki empat meja panjang di dekat taman sekolah.',
                factSummary: 'Jumlah meja kantin (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Pada hari Selasa, kantin kembali menjual ${b[0][0]} Roti Isi dan ${b[1][0]} Susu Kotak pada Sesi Pagi, serta ${b[0][1]} Roti Isi dan ${b[1][1]} Susu Kotak pada Sesi Siang.`,
                factSummary: `Selasa: Roti (${b[0][0]} pagi, ${b[0][1]} siang) dan Susu (${b[1][0]} pagi, ${b[1][1]} siang)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Pengelola kantin ingin mengetahui total keseluruhan Roti Isi dan Susu Kotak yang terjual pada Sesi Pagi dan Sesi Siang selama dua hari tersebut.',
              },
            ],
            ditanyaKeywordGroups: [
              ['jumlah', 'total', 'gabung', 'seluruh', 'semua', 'banyak', 'berapa'],
              ['roti', 'susu', 'jual', 'menu', 'kantin', 'pagi', 'siang'],
            ],
            exampleDitanya:
              'Berapa total penjualan Roti Isi dan Susu Kotak pada Sesi Pagi dan Sesi Siang selama Senin dan Selasa?',
            recheckCorrect:
              'Ordo tetap 2 × 2 dan jumlah gabungan tiap sel lebih besar atau sama dengan penjualan tiap hari.',
            recheckWrongs: [
              'Ordo berubah menjadi 4 × 2 karena datanya berasal dari dua hari.',
              'Angka hasil lebih kecil dari data hari Senin.',
              'Ordo hasil seharusnya 1 × 4.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Total terjual selama 2 hari: Roti Isi (${res[0][0]} pagi, ${res[0][1]} siang) dan Susu Kotak (${res[1][0]} pagi, ${res[1][1]} siang).`,
              wrongs: [
                `Total terjual Susu Kotak Sesi Pagi adalah ${res[1][0] + 3} buah dan Sesi Siang ${res[1][1] + 2} buah.`,
                'Penjualan Sesi Pagi lebih sedikit karena data Senin dikurangi Selasa.',
                `Total keseluruhan Roti Isi hanya ${res[0][0]} buah saja.`,
              ],
            }),
          }
        : {
            labelA: 'Stok Awal',
            labelB: 'Terjual',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Awal pekan ini, kantin menyiapkan ${a[0][0]} Roti Isi dan ${a[1][0]} Susu Kotak untuk Sesi Pagi, serta ${a[0][1]} Roti Isi dan ${a[1][1]} Susu Kotak untuk Sesi Siang.`,
                factSummary: `Stok awal: Roti (${a[0][0]} pagi, ${a[0][1]} siang) dan Susu (${a[1][0]} pagi, ${a[1][1]} siang)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Semua kemasan minuman disusun rapi di dalam lemari pendingin berwarna putih.',
                factSummary: 'Warna lemari pendingin (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Sepanjang hari terjual ${b[0][0]} Roti Isi dan ${b[1][0]} Susu Kotak pada Sesi Pagi, serta ${b[0][1]} Roti Isi dan ${b[1][1]} Susu Kotak pada Sesi Siang.`,
                factSummary: `Terjual: Roti (${b[0][0]} pagi, ${b[0][1]} siang) dan Susu (${b[1][0]} pagi, ${b[1][1]} siang)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Kasir ingin mengecek berapa sisa stok Roti Isi dan Susu Kotak yang belum terjual pada Sesi Pagi dan Sesi Siang.',
              },
            ],
            ditanyaKeywordGroups: [
              ['sisa', 'tersisa', 'selisih', 'belum', 'kurang', 'berapa'],
              ['stok', 'roti', 'susu', 'menu', 'jual', 'kantin'],
            ],
            exampleDitanya:
              'Berapa sisa stok Roti Isi dan Susu Kotak pada Sesi Pagi dan Sesi Siang yang belum terjual?',
            recheckCorrect:
              'Ordo tetap 2 × 2 dan setiap sel bernilai non-negatif serta tidak melebihi stok awalnya.',
            recheckWrongs: [
              'Ordo menjadi 2 × 4 karena stok dan terjual digabung menyamping.',
              'Sisa stok harus lebih besar dari stok awal.',
              'Ordo matriks hasil adalah 2 × 1.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Sisa stok di kantin: Roti Isi (${res[0][0]} pagi, ${res[0][1]} siang) dan Susu Kotak (${res[1][0]} pagi, ${res[1][1]} siang).`,
              wrongs: [
                `Sisa stok Roti Isi Sesi Siang adalah ${res[0][1] + 4} buah karena kedua data dijumlahkan.`,
                'Sisa Susu Kotak Sesi Pagi bernilai negatif.',
                'Sisa stok hanya dapat dihitung untuk Sesi Pagi saja.',
              ],
            }),
          },
  },
  {
    id: 's1-bank-sampah',
    contextId: 'bank_sampah',
    contextLabel: 'Bank Sampah',
    rowLabels: ['Plastik', 'Kertas'],
    colLabels: ['Tim A', 'Tim B'],
    unitNoun: 'kg',
    buildStory: (mode, a, b) =>
      mode === 'penjumlahan'
        ? {
            labelA: 'Pekan 1',
            labelB: 'Pekan 2',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Pada Pekan ke-1, Bank Sampah menerima ${a[0][0]} kg Plastik dan ${a[1][0]} kg Kertas dari Tim A, serta ${a[0][1]} kg Plastik dan ${a[1][1]} kg Kertas dari Tim B.`,
                factSummary: `Pekan 1: Plastik (Tim A ${a[0][0]} kg, Tim B ${a[0][1]} kg) dan Kertas (Tim A ${a[1][0]} kg, Tim B ${a[1][1]} kg)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Tempat penimbangan berada tepat di samping lapangan basket sekolah.',
                factSummary: 'Lokasi penimbangan (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Pada Pekan ke-2, terkumpul lagi ${b[0][0]} kg Plastik dan ${b[1][0]} kg Kertas dari Tim A, serta ${b[0][1]} kg Plastik dan ${b[1][1]} kg Kertas dari Tim B.`,
                factSummary: `Pekan 2: Plastik (Tim A ${b[0][0]} kg, Tim B ${b[0][1]} kg) dan Kertas (Tim A ${b[1][0]} kg, Tim B ${b[1][1]} kg)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Pembina ingin mengetahui total berat setoran Plastik dan Kertas dari Tim A dan Tim B selama dua pekan tersebut.',
              },
            ],
            ditanyaKeywordGroups: [
              ['total', 'jumlah', 'gabung', 'seluruh', 'semua', 'berapa'],
              ['berat', 'setoran', 'sampah', 'plastik', 'kertas', 'kg', 'kilogram'],
            ],
            exampleDitanya:
              'Berapa total berat setoran sampah Plastik dan Kertas dari Tim A dan Tim B selama dua pekan?',
            recheckCorrect:
              'Hasil berordo 2 × 2 (kg) dan setiap elemen merupakan gabungan berat kedua pekan.',
            recheckWrongs: [
              'Hasil berordo 2 × 4 karena pekan tidak boleh seletak.',
              'Berat gabungan boleh lebih kecil daripada setoran Pekan 1.',
              'Hasil berordo 3 × 2.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Total dua pekan: Plastik (Tim A ${res[0][0]} kg, Tim B ${res[0][1]} kg) dan Kertas (Tim A ${res[1][0]} kg, Tim B ${res[1][1]} kg).`,
              wrongs: [
                `Total Plastik Tim A menjadi ${res[0][0] + 3} kg dan Kertas Tim B menjadi ${res[1][1] + 2} kg.`,
                'Setoran dua pekan tidak bisa digabung menjadi satu matriks.',
                'Hanya Tim A yang mengalami penambahan berat setoran.',
              ],
            }),
          }
        : {
            labelA: 'Target Bulanan',
            labelB: 'Sudah Terkumpul',
            sentences: [
              {
                id: 'f1',
                role: 'fact',
                text: `Bank Sampah menetapkan target bulanan bagi Tim A sebesar ${a[0][0]} kg Plastik dan ${a[1][0]} kg Kertas, serta bagi Tim B sebesar ${a[0][1]} kg Plastik dan ${a[1][1]} kg Kertas.`,
                factSummary: `Target: Plastik (Tim A ${a[0][0]} kg, Tim B ${a[0][1]} kg) dan Kertas (Tim A ${a[1][0]} kg, Tim B ${a[1][1]} kg)`,
              },
              {
                id: 'd1',
                role: 'distractor',
                text: 'Karung pengemas sampah dibagikan kepada setiap kelas pada hari Senin.',
                factSummary: 'Pembagian karung (pengecoh)',
              },
              {
                id: 'f2',
                role: 'fact',
                text: `Hingga pertengahan bulan, Tim A baru menyetor ${b[0][0]} kg Plastik dan ${b[1][0]} kg Kertas, sedangkan Tim B baru menyetor ${b[0][1]} kg Plastik dan ${b[1][1]} kg Kertas.`,
                factSummary: `Terkumpul: Plastik (Tim A ${b[0][0]} kg, Tim B ${b[0][1]} kg) dan Kertas (Tim A ${b[1][0]} kg, Tim B ${b[1][1]} kg)`,
              },
              {
                id: 'q1',
                role: 'question',
                text: 'Pembina ingin menghitung kekurangan target berat Plastik dan Kertas yang masih harus dicapai Tim A dan Tim B.',
              },
            ],
            ditanyaKeywordGroups: [
              ['sisa', 'kurang', 'selisih', 'capai', 'harus', 'berapa'],
              ['target', 'berat', 'setoran', 'plastik', 'kertas', 'sampah', 'kg'],
            ],
            exampleDitanya:
              'Berapa kekurangan target berat Plastik dan Kertas yang masih harus dicapai Tim A dan Tim B?',
            recheckCorrect:
              'Hasil berordo 2 × 2, semua sel bernilai non-negatif, dan masuk akal sebagai sisa target.',
            recheckWrongs: [
              'Sisa target harus lebih besar dari target awal.',
              'Hasil berordo 2 × 1 karena kolom Tim B terabaikan.',
              'Hasil bernilai negatif untuk seluruh elemen.',
            ],
            conclusionBuilder: (res) => ({
              correct: `Sisa target Bank Sampah: Plastik (Tim A ${res[0][0]} kg, Tim B ${res[0][1]} kg) dan Kertas (Tim A ${res[1][0]} kg, Tim B ${res[1][1]} kg).`,
              wrongs: [
                `Sisa target Plastik Tim A adalah ${res[0][0] + 6} kg karena target dijumlahkan dengan capaian.`,
                'Tim B tidak memiliki sisa target karena semua datanya nol.',
                'Hasil akhir berordo 4 × 1 dalam satuan gram.',
              ],
            }),
          },
  },
];

function generateMission1(rng: SeededRng): GeneratedMission {
  const tpl = rng.pick(S1_TEMPLATES);
  const mode: 'penjumlahan' | 'pengurangan' = rng.bool() ? 'penjumlahan' : 'pengurangan';

  let a: number[][];
  let b: number[][];
  if (mode === 'penjumlahan') {
    a = [
      [rng.int(3, 12), rng.int(3, 12)],
      [rng.int(3, 12), rng.int(3, 12)],
    ];
    b = [
      [rng.int(2, 8), rng.int(2, 8)],
      [rng.int(2, 8), rng.int(2, 8)],
    ];
  } else {
    b = [
      [rng.int(2, 9), rng.int(2, 9)],
      [rng.int(2, 9), rng.int(2, 9)],
    ];
    a = [
      [b[0][0] + rng.int(2, 9), b[0][1] + rng.int(2, 9)],
      [b[1][0] + rng.int(2, 9), b[1][1] + rng.int(2, 9)],
    ];
  }

  const expected = mode === 'penjumlahan' ? addMatrices(a, b) : subMatrices(a, b);
  const copy = tpl.buildStory(mode, a, b);

  const checkBuilt = buildShuffledOptions(rng, [
    { label: copy.recheckCorrect, isCorrect: true },
    ...copy.recheckWrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const concData = copy.conclusionBuilder(expected);
  const conclusionBuilt = buildShuffledOptions(rng, [
    { label: concData.correct, isCorrect: true },
    ...concData.wrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const opSym = mode === 'penjumlahan' ? '+' : '−';
  const cell00Expr = `${a[0][0]} ${opSym} ${b[0][0]}`;

  return {
    missionNumber: 1,
    templateId: `${tpl.id}-${mode}`,
    contextId: tpl.contextId,
    contextLabel: tpl.contextLabel,
    difficulty: 'menengah',
    weightPerStage: 3,
    title: `Soal 1 · ${tpl.contextLabel}`,
    stage1: {
      sentences: copy.sentences,
      ditanyaKeywordGroups: copy.ditanyaKeywordGroups,
      exampleDitanya: copy.exampleDitanya,
      feedbackWrongGeneral:
        'Periksa kembali kalimat yang kamu pilih di Diketahui dan jawaban pada kolom Ditanya.',
      feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
      feedbackCorrect:
        'Tepat! Kamu berhasil memilah fakta inti dari cerita dan merumuskan yang ditanyakan.',
      commonMistake:
        'Ikut memasukkan kalimat pengecoh atau belum menuliskan tujuan utama masalah pada kolom Ditanya.',
      reviewDiketahui: copy.sentences
        .filter((s) => s.role === 'fact' && s.factSummary)
        .map((s) => s.factSummary as string),
      reviewDitanya: copy.exampleDitanya,
    },
    stage2: {
      requiresSequence: false,
      expectedOperations: [mode],
      expectedMode: 'same_shape',
      targetMatrices: [
        {
          id: 'm1',
          label: copy.labelA,
          expectedRows: 2,
          expectedCols: 2,
          values: a,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
        },
        {
          id: 'm2',
          label: copy.labelB,
          expectedRows: 2,
          expectedCols: 2,
          values: b,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
        },
      ],
      feedbackWrongOp:
        mode === 'penjumlahan'
          ? 'Cermati kembali tujuan cerita: kedua kelompok data ingin digabungkan menjadi total keseluruhan.'
          : 'Cermati kembali tujuan cerita: kita mencari sisa atau selisih dari kondisi awal.',
      feedbackWrongMatrix:
        'Periksa kembali ukuran baris × kolom dan penempatan angka dari cerita. Pastikan posisi kategori antar kedua matriks konsisten.',
      feedbackCorrect:
        'Strategi rapi! Operasi dan kedua matriks berordo sama sudah tersusun konsisten.',
      commonMistake:
        'Tertukar menempatkan pasangan angka antar baris/kolom antara Matriks 1 dan Matriks 2, atau memilih operasi yang berlawanan dengan cerita.',
      reviewOperationLabel:
        mode === 'penjumlahan' ? 'Penjumlahan matriks (A + B)' : 'Pengurangan matriks (A − B)',
      reviewReason: `Kedua kelompok data memiliki 2 baris (${tpl.rowLabels.join(', ')}) dan 2 kolom (${tpl.colLabels.join(', ')}) sehingga berordo sama 2 × 2 (atau transposnya) dan dapat ${mode === 'penjumlahan' ? 'dijumlahkan' : 'dikurangkan'} elemen seletaknya.`,
    },
    stage3: {
      instructionNote: `Hitung ${mode === 'penjumlahan' ? 'penjumlahan' : 'pengurangan'} elemen demi elemen sesuai susunan matriks yang kamu buat di Tahap 2.`,
      matrices: [
        {
          id: 'main',
          title: mode === 'penjumlahan' ? 'Total' : 'Sisa',
          unitLabel: tpl.unitNoun,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
          expectedMatrix: expected,
        },
      ],
      feedbackWrong:
        'Beberapa elemen masih keliru. Pastikan kamu mengoperasikan elemen pada posisi baris dan kolom yang seletak.',
      feedbackCorrect: 'Hebat! Seluruh elemen matriks hasil sudah benar.',
      commonMistake: `Menukar posisi elemen seletak atau terbalik urutan ${mode === 'pengurangan' ? 'pengurangan' : 'penjumlahan'}.`,
      reviewEquations: [
        {
          label: `Operasi ${mode === 'penjumlahan' ? 'Penjumlahan' : 'Pengurangan'} Matriks`,
          leftMatrix: a,
          leftRowLabels: tpl.rowLabels,
          leftColLabels: tpl.colLabels,
          operator: opSym,
          rightMatrix: b,
          resultMatrix: expected,
        },
      ],
      reviewElementBreakdown: `Contoh elemen baris 1 kolom 1 (${tpl.rowLabels[0]}, ${tpl.colLabels[0]}): ${a[0][0]} ${opSym} ${b[0][0]} = ${expected[0][0]}.`,
    },
    stage4: {
      checkPrompt: 'Manakah pemeriksaan kewajaran hasil dan ordo yang benar?',
      checkOptions: checkBuilt.options,
      correctCheckKey: checkBuilt.correctKey,
      conclusionPrompt: 'Pilih kalimat kesimpulan yang paling sesuai dengan konteks masalah:',
      conclusionOptions: conclusionBuilt.options,
      correctConclusionKey: conclusionBuilt.correctKey,
      summaryExplanation: `Matriks hasil berordo 2 × 2 dihitung per posisi seletak sehingga diperoleh ${tpl.rowLabels[0]} (${expected[0][0]} dan ${expected[0][1]}) serta ${tpl.rowLabels[1]} (${expected[1][0]} dan ${expected[1][1]}).`,
      feedbackWrong:
        'Periksa kembali pilihan kewajaran ordo atau kalimat kesimpulan sesuai angka hasilmu.',
      feedbackCorrect: 'Luar biasa! Kamu memverifikasi hasil dan menyimpulkan dengan tepat.',
      commonMistake:
        'Memilih kesimpulan yang hanya menyebut sebagian kategori atau tidak memeriksa kewajaran angka hasil.',
      reviewConclusion: concData.correct,
      reviewReasonableness: copy.recheckCorrect,
    },
    stageHints: buildDynamicHints({
      stage1Hint: {
        visualCaption: 'Pilihan Kalimat Penting',
        keyFactsSummary: `Kalimat data ${copy.labelA} dan ${copy.labelB}`,
        auditory: `Tandai dua kalimat yang memuat angka ${copy.labelA} dan ${copy.labelB}. Lewati kalimat tambahan tentang tempat atau jam buka.`,
        kinChoices: [
          `Mencari ${mode === 'penjumlahan' ? 'total gabungan' : 'sisa atau selisih'}`,
          'Menghitung biaya rupiah',
          'Mengurutkan jadwal piket',
        ],
        kinCorrect: `Mencari ${mode === 'penjumlahan' ? 'total gabungan' : 'sisa atau selisih'}`,
        kinPrompt: 'Apa inti yang ingin dicari dalam cerita?',
      },
      stage2Hint: {
        opGuide: `Pada soal ini, kedua kelompok data perlu ${mode === 'penjumlahan' ? 'digabungkan' : 'dicari sisanya'}.`,
        leftMatrix: a,
        operator: opSym,
        rightMatrix: b,
        caption: `Susunan Matriks ${mode === 'penjumlahan' ? 'Penjumlahan' : 'Pengurangan'}`,
        note: `Susun 2 baris (${tpl.rowLabels.join(', ')}) dan 2 kolom (${tpl.colLabels.join(', ')}) dengan urutan yang sama pada kedua matriks.`,
        auditory: `Susun kedua matriks dengan ukuran dua kali dua sesuai kategori pada cerita.`,
        kinChoices: ['2 × 2', '2 × 4', '4 × 2'],
        kinCorrect: '2 × 2',
        kinPrompt: 'Ordo matriks yang tepat untuk tiap data adalah:',
      },
      stage3Hint: {
        leftMatrix: a,
        operator: opSym,
        rightMatrix: b,
        resultPreview: [
          [expected[0][0], '?'],
          ['?', '?'],
        ],
        caption: `Contoh sel awal: ${cell00Expr} = ${expected[0][0]}`,
        stepNote: `Hitung posisi seletak: baris 1 kolom 1 bernilai ${cell00Expr} = ${expected[0][0]}.`,
        auditory: `Untuk posisi pertama, hitung ${cell00Expr}, hasilnya ${expected[0][0]}. Lanjutkan ke posisi seletak lainnya.`,
        kinTarget: `Posisi (${a[0][1]} ${opSym} ${b[0][1]})`,
        kinChoices: [
          String(expected[0][1]),
          String(expected[0][1] + 2),
          String(Math.max(1, expected[0][1] - 1)),
        ],
        kinCorrect: String(expected[0][1]),
      },
      stage4Hint: {
        resultMatrix: expected,
        caption: 'Matriks Hasil Akhir',
        note: `Pastikan ukuran matriks tetap konsisten (${tpl.rowLabels[0]} ${tpl.colLabels[0]} = ${expected[0][0]}).`,
        auditory: `Hasil akhirnya memuat angka ${expected[0][0]} dan ${expected[0][1]} pada kelompok pertama.`,
        kinTarget: `${tpl.rowLabels[1]} ${tpl.colLabels[1]}`,
        kinChoices: [
          String(expected[1][1]),
          String(expected[1][1] + 3),
          String(expected[0][0]),
        ],
        kinCorrect: String(expected[1][1]),
      },
    }),
  };
}

// ============================================================================
// SOAL 2: Perkalian Skalar lalu Penjumlahan atau Pengurangan (1 pengecoh)
// ============================================================================

interface S2TemplateSpec {
  id: string;
  contextId: MissionContextId;
  contextLabel: string;
  rowLabels: [string, string];
  colLabels: [string, string];
  unitNoun: string;
  buildStory: (
    k: number,
    op2: 'penjumlahan' | 'pengurangan',
    a: number[][],
    b: number[][]
  ) => {
    sentences: StorySentence[];
    ditanyaKeywordGroups: string[][];
    exampleDitanya: string;
    labelA: string;
    labelB: string;
    recheckCorrect: string;
    recheckWrongs: [string, string, string];
    conclusionBuilder: (res: number[][]) => {
      correct: string;
      wrongs: [string, string, string];
    };
  };
}

const S2_TEMPLATES: S2TemplateSpec[] = [
  {
    id: 's2-pentas-seni',
    contextId: 'pentas_seni',
    contextLabel: 'Panitia Pentas Seni',
    rowLabels: ['Konsumsi', 'Air Minum'],
    colLabels: ['Tim Panggung', 'Tim Dekor'],
    unitNoun: 'paket',
    buildStory: (k, op2, a, b) => ({
      labelA: 'Kebutuhan 1 Hari',
      labelB: op2 === 'penjumlahan' ? 'Cadangan Tambahan' : 'Terpakai Gladi',
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Untuk satu hari kegiatan pentas seni, Tim Panggung membutuhkan ${a[0][0]} paket Konsumsi dan ${a[1][0]} paket Air Minum, sedangkan Tim Dekor membutuhkan ${a[0][1]} paket Konsumsi dan ${a[1][1]} paket Air Minum.`,
          factSummary: `1 hari: Konsumsi (${a[0][0]} Panggung, ${a[0][1]} Dekor) dan Air Minum (${a[1][0]} Panggung, ${a[1][1]} Dekor)`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Acara pembukaan pentas seni akan diiringi oleh paduan suara sekolah.',
          factSummary: 'Pengisi acara paduan suara (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Acara tersebut direncanakan berlangsung selama ${k} hari penuh dengan kebutuhan harian yang sama.`,
          factSummary: `Berlangsung selama ${k} hari (skalar k = ${k})`,
        },
        {
          id: 'f3',
          role: 'fact',
          text:
            op2 === 'penjumlahan'
              ? `Selain jatah harian itu, panitia juga menambahkan cadangan sebanyak ${b[0][0]} paket Konsumsi dan ${b[1][0]} paket Air Minum untuk Tim Panggung, serta ${b[0][1]} paket Konsumsi dan ${b[1][1]} paket Air Minum untuk Tim Dekor.`
              : `Namun, saat gladi bersih panitia sudah lebih dulu memakai ${b[0][0]} paket Konsumsi dan ${b[1][0]} paket Air Minum untuk Tim Panggung, serta ${b[0][1]} paket Konsumsi dan ${b[1][1]} paket Air Minum untuk Tim Dekor.`,
          factSummary:
            op2 === 'penjumlahan'
              ? `Cadangan tambahan: Konsumsi (${b[0][0]}, ${b[0][1]}) & Air Minum (${b[1][0]}, ${b[1][1]})`
              : `Sudah terpakai gladi: Konsumsi (${b[0][0]}, ${b[0][1]}) & Air Minum (${b[1][0]}, ${b[1][1]})`,
        },
        {
          id: 'q1',
          role: 'question',
          text:
            op2 === 'penjumlahan'
              ? `Panitia ingin menghitung total seluruh paket Konsumsi dan Air Minum yang disiapkan untuk ${k} hari ditambah cadangan tersebut.`
              : `Panitia ingin mengetahui sisa paket Konsumsi dan Air Minum untuk ${k} hari setelah dikurangi pemakaian saat gladi bersih.`,
        },
      ],
      ditanyaKeywordGroups: [
        op2 === 'penjumlahan'
          ? ['total', 'jumlah', 'seluruh', 'semua', 'siap', 'berapa']
          : ['sisa', 'tersisa', 'tinggal', 'akhir', 'berapa'],
        ['paket', 'konsumsi', 'minum', 'air', 'logistik', 'panggung', 'dekor'],
      ],
      exampleDitanya:
        op2 === 'penjumlahan'
          ? `Berapa total keseluruhan paket Konsumsi dan Air Minum untuk Tim Panggung dan Tim Dekor selama ${k} hari ditambah cadangan?`
          : `Berapa sisa paket Konsumsi dan Air Minum untuk Tim Panggung dan Tim Dekor setelah dikurangi pemakaian saat gladi bersih?`,
      recheckCorrect: `Ordo tetap 2 × 2; kebutuhan harian sudah dikalikan ${k} lebih dulu baru ${op2 === 'penjumlahan' ? 'ditambah' : 'dikurangi'} data kedua.`,
      recheckWrongs: [
        `Hanya baris pertama yang dikalikan ${k} agar tidak terlalu besar.`,
        'Ordo berubah menjadi 2 × 4 karena ada dua langkah operasi.',
        'Data kedua ikut dikalikan skalar sebelum digabung.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Kebutuhan akhir logistik: Konsumsi (${res[0][0]} Tim Panggung, ${res[0][1]} Tim Dekor) dan Air Minum (${res[1][0]} Tim Panggung, ${res[1][1]} Tim Dekor).`,
        wrongs: [
          `Konsumsi Tim Panggung hanya ${res[0][0] - 2} paket karena data kedua tidak ikut dihitung.`,
          `Air Minum Tim Dekor menjadi ${res[1][1] + 5} paket karena seluruh data kedua ikut dikalikan ${k}.`,
          'Hanya Tim Panggung yang memiliki perubahan jumlah paket.',
        ],
      }),
    }),
  },
  {
    id: 's2-ekstrakurikuler',
    contextId: 'ekstrakurikuler',
    contextLabel: 'Ekstrakurikuler',
    rowLabels: ['Bola Latih', 'Rompi Tim'],
    colLabels: ['Futsal', 'Basket'],
    unitNoun: 'unit',
    buildStory: (k, op2, a, b) => ({
      labelA: 'Kebutuhan 1 Regu',
      labelB: op2 === 'penjumlahan' ? 'Stok Gudang' : 'Alokasi Turnamen',
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Satu regu standar membutuhkan ${a[0][0]} Bola Latih dan ${a[1][0]} Rompi Tim untuk ekskul Futsal, serta ${a[0][1]} Bola Latih dan ${a[1][1]} Rompi Tim untuk ekskul Basket.`,
          factSummary: `1 regu: Bola (${a[0][0]} Futsal, ${a[0][1]} Basket) dan Rompi (${a[1][0]} Futsal, ${a[1][1]} Basket)`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Lapangan olahraga sekolah baru saja dipasang garis pembatas cat putih.',
          factSummary: 'Garis lapangan baru dicat (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Sekolah memesan perlengkapan sebanyak ${k} kali lipat dari kebutuhan satu regu tersebut.`,
          factSummary: `Dipesan ${k} kali kebutuhan regu (skalar k = ${k})`,
        },
        {
          id: 'f3',
          role: 'fact',
          text:
            op2 === 'penjumlahan'
              ? `Di gudang masih tersimpan stok layak pakai berupa ${b[0][0]} Bola Latih dan ${b[1][0]} Rompi Tim Futsal, serta ${b[0][1]} Bola Latih dan ${b[1][1]} Rompi Tim Basket yang akan digabung.`
              : `Dari pesanan itu, pembina menyisihkan untuk turnamen luar sebanyak ${b[0][0]} Bola Latih dan ${b[1][0]} Rompi Tim Futsal, serta ${b[0][1]} Bola Latih dan ${b[1][1]} Rompi Tim Basket.`,
          factSummary:
            op2 === 'penjumlahan'
              ? `Stok gudang: Bola (${b[0][0]}, ${b[0][1]}) & Rompi (${b[1][0]}, ${b[1][1]})`
              : `Alokasi turnamen: Bola (${b[0][0]}, ${b[0][1]}) & Rompi (${b[1][0]}, ${b[1][1]})`,
        },
        {
          id: 'q1',
          role: 'question',
          text:
            op2 === 'penjumlahan'
              ? 'Pembina ingin menghitung total keseluruhan Bola Latih dan Rompi Tim yang tersedia untuk latihan Futsal dan Basket.'
              : 'Pembina ingin mengetahui sisa Bola Latih dan Rompi Tim untuk latihan rutin Futsal dan Basket setelah alokasi turnamen disisihkan.',
        },
      ],
      ditanyaKeywordGroups: [
        op2 === 'penjumlahan'
          ? ['total', 'jumlah', 'seluruh', 'semua', 'tersedia', 'berapa']
          : ['sisa', 'tersisa', 'tinggal', 'akhir', 'berapa'],
        ['bola', 'rompi', 'alat', 'perlengkapan', 'futsal', 'basket'],
      ],
      exampleDitanya:
        op2 === 'penjumlahan'
          ? 'Berapa total Bola Latih dan Rompi Tim yang tersedia untuk ekstrakurikuler Futsal dan Basket?'
          : 'Berapa sisa Bola Latih dan Rompi Tim untuk Futsal dan Basket setelah disisihkan untuk turnamen?',
      recheckCorrect: `Ordo hasil 2 × 2, tiap sel kebutuhan regu dikali ${k} lebih dulu sebelum ${op2 === 'penjumlahan' ? 'dijumlah' : 'dikurangi'} data kedua.`,
      recheckWrongs: [
        'Ordo hasil menjadi 3 × 2 karena melibatkan pengali skalar.',
        `Skalar ${k} hanya mengalikan kolom Futsal saja.`,
        'Kedua kelompok angka dijumlahkan dulu sebelum dikali skalar.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Hasil akhir perlengkapan: Bola Latih (Futsal ${res[0][0]}, Basket ${res[0][1]}) dan Rompi Tim (Futsal ${res[1][0]}, Basket ${res[1][1]}).`,
        wrongs: [
          `Bola Latih Futsal menjadi ${res[0][0] + 4} unit karena stok gudang ikut dikalikan ${k}.`,
          'Rompi Tim Basket bernilai negatif karena stok kurang.',
          'Hanya Bola Latih yang mengalami perubahan jumlah.',
        ],
      }),
    }),
  },
  {
    id: 's2-koperasi',
    contextId: 'koperasi',
    contextLabel: 'Koperasi Siswa',
    rowLabels: ['Buku Tulis', 'Pulpen'],
    colLabels: ['Paket Hemat', 'Paket Reguler'],
    unitNoun: 'buah',
    buildStory: (k, op2, a, b) => ({
      labelA: 'Isi 1 Dus',
      labelB: op2 === 'penjumlahan' ? 'Stok Etalase' : 'Pesanan Diambil',
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Satu dus kiriman berisi ${a[0][0]} Buku Tulis dan ${a[1][0]} Pulpen untuk Paket Hemat, serta ${a[0][1]} Buku Tulis dan ${a[1][1]} Pulpen untuk Paket Reguler.`,
          factSummary: `1 dus: Buku (${a[0][0]} Hemat, ${a[0][1]} Reguler) dan Pulpen (${a[1][0]} Hemat, ${a[1][1]} Reguler)`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Rak etalase koperasi diletakkan di sebelah pintu masuk aula sekolah.',
          factSummary: 'Letak etalase koperasi (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Hari ini koperasi menerima pengiriman sebanyak ${k} dus dengan isi yang sama persis.`,
          factSummary: `Pengiriman ${k} dus (skalar k = ${k})`,
        },
        {
          id: 'f3',
          role: 'fact',
          text:
            op2 === 'penjumlahan'
              ? `Di etalase sebelumnya masih ada stok lama sebanyak ${b[0][0]} Buku Tulis dan ${b[1][0]} Pulpen Paket Hemat, serta ${b[0][1]} Buku Tulis dan ${b[1][1]} Pulpen Paket Reguler.`
              : `Sebagian perlengkapan langsung diambil kelas pemesan sebanyak ${b[0][0]} Buku Tulis dan ${b[1][0]} Pulpen Paket Hemat, serta ${b[0][1]} Buku Tulis dan ${b[1][1]} Pulpen Paket Reguler.`,
          factSummary:
            op2 === 'penjumlahan'
              ? `Stok etalase: Buku (${b[0][0]}, ${b[0][1]}) & Pulpen (${b[1][0]}, ${b[1][1]})`
              : `Pesanan diambil: Buku (${b[0][0]}, ${b[0][1]}) & Pulpen (${b[1][0]}, ${b[1][1]})`,
        },
        {
          id: 'q1',
          role: 'question',
          text:
            op2 === 'penjumlahan'
              ? 'Petugas koperasi ingin mencatat jumlah total masing-masing Buku Tulis dan Pulpen untuk Paket Hemat dan Paket Reguler sekarang.'
              : 'Petugas koperasi ingin menghitung sisa Buku Tulis dan Pulpen pada Paket Hemat dan Paket Reguler yang masih ada di koperasi.',
        },
      ],
      ditanyaKeywordGroups: [
        op2 === 'penjumlahan'
          ? ['total', 'jumlah', 'seluruh', 'semua', 'sekarang', 'berapa']
          : ['sisa', 'tersisa', 'tinggal', 'masih', 'berapa'],
        ['buku', 'pulpen', 'alat', 'paket', 'koperasi', 'hemat', 'reguler'],
      ],
      exampleDitanya:
        op2 === 'penjumlahan'
          ? 'Berapa jumlah total Buku Tulis dan Pulpen pada Paket Hemat dan Paket Reguler di koperasi?'
          : 'Berapa sisa Buku Tulis dan Pulpen pada Paket Hemat dan Paket Reguler yang masih ada di koperasi?',
      recheckCorrect: `Ordo hasil 2 × 2; perkalian skalar ${k} dilakukan pada isi dus terlebih dahulu baru ${op2 === 'penjumlahan' ? 'ditambah' : 'dikurangi'} data kedua.`,
      recheckWrongs: [
        'Ordo hasil adalah 2 × 1 karena kedua paket digabung.',
        `Skalar ${k} mengalikan data etalase/pesanan, bukan isi dus.`,
        'Angka hasil tidak boleh melebihi isi 1 dus.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Stok akhir koperasi: Buku Tulis (${res[0][0]} Hemat, ${res[0][1]} Reguler) dan Pulpen (${res[1][0]} Hemat, ${res[1][1]} Reguler).`,
        wrongs: [
          `Stok Buku Tulis Paket Hemat berjumlah ${res[0][0] + 3} buah setelah pembulatan.`,
          'Pulpen Paket Reguler berkurang menjadi nol.',
          'Total semua alat tulis hanya dihitung untuk Paket Hemat saja.',
        ],
      }),
    }),
  },
];

function generateMission2(rng: SeededRng): GeneratedMission {
  const tpl = rng.pick(S2_TEMPLATES);
  const k = rng.int(2, 3);
  const op2: 'penjumlahan' | 'pengurangan' = rng.bool() ? 'penjumlahan' : 'pengurangan';

  const a: number[][] = [
    [rng.int(2, 6), rng.int(2, 6)],
    [rng.int(2, 6), rng.int(2, 6)],
  ];
  const scaled = scaleMatrix(k, a);
  const b: number[][] = [
    [
      rng.int(1, op2 === 'pengurangan' ? Math.max(1, scaled[0][0] - 1) : 6),
      rng.int(1, op2 === 'pengurangan' ? Math.max(1, scaled[0][1] - 1) : 6),
    ],
    [
      rng.int(1, op2 === 'pengurangan' ? Math.max(1, scaled[1][0] - 1) : 6),
      rng.int(1, op2 === 'pengurangan' ? Math.max(1, scaled[1][1] - 1) : 6),
    ],
  ];

  const expected = op2 === 'penjumlahan' ? addMatrices(scaled, b) : subMatrices(scaled, b);
  const copy = tpl.buildStory(k, op2, a, b);

  const checkBuilt = buildShuffledOptions(rng, [
    { label: copy.recheckCorrect, isCorrect: true },
    ...copy.recheckWrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const concData = copy.conclusionBuilder(expected);
  const conclusionBuilt = buildShuffledOptions(rng, [
    { label: concData.correct, isCorrect: true },
    ...concData.wrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const op2Sym = op2 === 'penjumlahan' ? '+' : '−';
  const cell00Formula = `${k} × ${a[0][0]} ${op2Sym} ${b[0][0]}`;

  return {
    missionNumber: 2,
    templateId: `${tpl.id}-${op2}`,
    contextId: tpl.contextId,
    contextLabel: tpl.contextLabel,
    difficulty: 'menengah',
    weightPerStage: 4,
    title: `Soal 2 · ${tpl.contextLabel}`,
    stage1: {
      sentences: copy.sentences,
      ditanyaKeywordGroups: copy.ditanyaKeywordGroups,
      exampleDitanya: copy.exampleDitanya,
      feedbackWrongGeneral:
        'Periksa kembali kalimat fakta di Diketahui (termasuk pengali dan keterangan lanjutannya) serta rumusan di Ditanya.',
      feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
      feedbackCorrect:
        'Bagus! Kamu berhasil menemukan pengali skalar serta hubungan antarinformasinya.',
      commonMistake: `Melewatkan angka pengali ${k} atau ikut memilih kalimat pengecoh ke dalam Diketahui.`,
      reviewDiketahui: copy.sentences
        .filter((s) => s.role === 'fact' && s.factSummary)
        .map((s) => s.factSummary as string),
      reviewDitanya: copy.exampleDitanya,
    },
    stage2: {
      requiresSequence: true,
      expectedOperations: ['skalar', op2],
      expectedScalar: k,
      expectedMode: 'same_shape',
      targetMatrices: [
        {
          id: 'm1',
          label: copy.labelA,
          expectedRows: 2,
          expectedCols: 2,
          values: a,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
        },
        {
          id: 'm2',
          label: copy.labelB,
          expectedRows: 2,
          expectedCols: 2,
          values: b,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
        },
      ],
      feedbackWrongOp: `Urutan operasi harus dimulai dari Perkalian skalar untuk ${copy.labelA}, lalu diikuti ${op2 === 'penjumlahan' ? 'Penjumlahan' : 'Pengurangan'}.`,
      feedbackWrongScalar: `Periksa nilai pengali skalar yang disebutkan pada cerita (${k}).`,
      feedbackWrongMatrix: `Pastikan Matriks 1 berisi ${copy.labelA}, Matriks 2 berisi ${copy.labelB}, dan susunan baris × kolom keduanya konsisten.`,
      feedbackCorrect:
        'Urutan operasi beruntun, nilai skalar, dan susunan kedua matriks sudah tepat!',
      commonMistake: `Memilih urutan terbalik atau memasukkan angka yang sudah dikalikan ${k} ke Matriks 1.`,
      reviewOperationLabel: `1. Perkalian skalar (${k} × A) → 2. ${op2 === 'penjumlahan' ? 'Penjumlahan (+ B)' : 'Pengurangan (− B)'}`,
      reviewReason: `${copy.labelA} (Matriks 1) digandakan ${k} kali ke seluruh elemen berordo 2 × 2, lalu ${op2 === 'penjumlahan' ? 'dijumlahkan' : 'dikurangkan'} dengan ${copy.labelB} (Matriks 2) yang seordo.`,
    },
    stage3: {
      instructionNote: `Hitung terlebih dahulu ${k} kali Matriks 1, lalu ${op2 === 'penjumlahan' ? 'tambahkan' : 'kurangkan'} hasilnya dengan Matriks 2 sel demi sel.`,
      matrices: [
        {
          id: 'main',
          title: op2 === 'penjumlahan' ? 'Total' : 'Sisa',
          unitLabel: tpl.unitNoun,
          rowLabels: tpl.rowLabels,
          colLabels: tpl.colLabels,
          expectedMatrix: expected,
        },
      ],
      feedbackWrong: `Periksa ulang setiap sel: kalikan angka Matriks 1 dengan ${k} dulu, baru ${op2 === 'penjumlahan' ? 'tambah' : 'kurangi'} Matriks 2.`,
      feedbackCorrect: `Tepat sekali! Perhitungan ${k}A ${op2Sym} B sudah akurat.`,
      commonMistake: `Lupa mengalikan salah satu baris Matriks 1 dengan ${k}, atau ikut mengalikan Matriks 2 dengan ${k}.`,
      reviewEquations: [
        {
          label: `Langkah 1 & 2: ${k} × A ${op2Sym} B = Hasil`,
          scalarPrefix: `${k} ×`,
          leftMatrix: a,
          leftRowLabels: tpl.rowLabels,
          leftColLabels: tpl.colLabels,
          operator: op2Sym,
          rightMatrix: b,
          resultMatrix: expected,
        },
      ],
      reviewElementBreakdown: `Contoh elemen baris 1 kolom 1 (${tpl.rowLabels[0]}, ${tpl.colLabels[0]}): (${k} × ${a[0][0]}) ${op2Sym} ${b[0][0]} = ${scaled[0][0]} ${op2Sym} ${b[0][0]} = ${expected[0][0]}.`,
    },
    stage4: {
      checkPrompt: 'Bagaimana pemeriksaan kebenaran langkah dan ordo pada perhitungan ini?',
      checkOptions: checkBuilt.options,
      correctCheckKey: checkBuilt.correctKey,
      conclusionPrompt: 'Pilih kesimpulan yang sesuai dengan matriks hasil:',
      conclusionOptions: conclusionBuilt.options,
      correctConclusionKey: conclusionBuilt.correctKey,
      summaryExplanation: `Langkah 1 mengalikan seluruh elemen Matriks 1 dengan skalar ${k}, lalu langkah 2 melakukan ${op2} dengan Matriks 2 pada ordo 2 × 2.`,
      feedbackWrong:
        'Cek ulang syarat urutan operasi skalar dan pilih kesimpulan yang memuat angka hasil benar.',
      feedbackCorrect: 'Mantap! Langkah berurutanmu sudah terverifikasi dengan baik.',
      commonMistake:
        'Tidak mengecek ulang apakah Matriks 2 ikut tergandakan oleh skalar atau tidak.',
      reviewConclusion: concData.correct,
      reviewReasonableness: copy.recheckCorrect,
    },
    stageHints: buildDynamicHints({
      stage1Hint: {
        visualCaption: 'Identifikasi Pengali & Data Kedua',
        keyFactsSummary: `Data ${copy.labelA}, pengali ${k}, dan data ${copy.labelB}`,
        auditory: `Tandai tiga kalimat yang berisi ${copy.labelA}, bilangan pengali ${k}, dan ${copy.labelB}.`,
        kinChoices: [
          `Mengalikan A dengan ${k} lalu ${op2 === 'penjumlahan' ? 'menambah' : 'mengurangi'} B`,
          'Mengalikan A dengan B secara langsung',
          'Menjumlahkan A dan B tanpa pengali',
        ],
        kinCorrect: `Mengalikan A dengan ${k} lalu ${op2 === 'penjumlahan' ? 'menambah' : 'mengurangi'} B`,
        kinPrompt: 'Tentukan inti rencana perhitungan dari cerita:',
      },
      stage2Hint: {
        opGuide: `Gunakan Perkalian skalar terlebih dahulu untuk menggandakan ${copy.labelA} sebanyak ${k} kali, lalu lanjutkan dengan ${op2 === 'penjumlahan' ? 'Penjumlahan' : 'Pengurangan'}.`,
        leftMatrix: a,
        operator: `${k}× ... ${op2Sym}`,
        rightMatrix: b,
        caption: `Urutan: (1) Skalar ${k} × Matriks 1, lalu (2) ${op2 === 'penjumlahan' ? 'Penjumlahan' : 'Pengurangan'} Matriks 2`,
        note: `Matriks 1 diisi angka ${copy.labelA} (sebelum dikali ${k}) dan Matriks 2 diisi angka ${copy.labelB}.`,
        auditory: `Pilih urutan operasi: pertama perkalian skalar bernilai ${k}, kedua ${op2}. Kedua matriks berordo dua kali dua.`,
        kinChoices: ['2 × 2', '2 × 3', '3 × 2'],
        kinCorrect: '2 × 2',
        kinPrompt: 'Ordo matriks akhir dari operasi ini adalah:',
      },
      stage3Hint: {
        leftMatrix: scaled,
        operator: op2Sym,
        rightMatrix: b,
        resultPreview: [
          [expected[0][0], '?'],
          ['?', '?'],
        ],
        caption: `${k} × ${a[0][0]} = ${scaled[0][0]}, lalu ${scaled[0][0]} ${op2Sym} ${b[0][0]} = ${expected[0][0]}`,
        stepNote: `Pada posisi baris 1 kolom 1: hitung ${cell00Formula} = ${scaled[0][0]} ${op2Sym} ${b[0][0]} = ${expected[0][0]}.`,
        auditory: `Untuk sel pertama, kalikan ${k} dengan ${a[0][0]} hasilnya ${scaled[0][0]}, lalu ${op2 === 'penjumlahan' ? 'tambah' : 'kurangi'} ${b[0][0]} menjadi ${expected[0][0]}.`,
        kinTarget: `Baris 1 Kolom 2 (${k} × ${a[0][1]} ${op2Sym} ${b[0][1]})`,
        kinChoices: [
          String(expected[0][1]),
          String(a[0][1] + b[0][1]),
          String(expected[0][1] + k),
        ],
        kinCorrect: String(expected[0][1]),
      },
      stage4Hint: {
        resultMatrix: expected,
        caption: 'Verifikasi Ordo & Nilai Akhir',
        note: `Pastikan tidak ada angka yang terlewat dikali ${k}, dan ordo akhir tetap konsisten.`,
        auditory: `Hasil akhirnya bernilai ${expected[0][0]} dan ${expected[0][1]} pada kelompok pertama.`,
        kinTarget: `${tpl.rowLabels[1]} ${tpl.colLabels[0]}`,
        kinChoices: [
          String(expected[1][0]),
          String(a[1][0] + b[1][0]),
          String(expected[1][1]),
        ],
        kinCorrect: String(expected[1][0]),
      },
    }),
  };
}

// ============================================================================
// SOAL 3: Perkalian Matriks (Jumlah × Harga) + Pemeriksaan Ordo (2 pengecoh)
// ============================================================================

interface S3TemplateSpec {
  id: string;
  contextId: MissionContextId;
  contextLabel: string;
  rowGroups: [string, string];
  items: [string, string, string];
  buildStory: (
    q: number[][],
    p: number[][]
  ) => {
    sentences: StorySentence[];
    ditanyaKeywordGroups: string[][];
    exampleDitanya: string;
    checkCorrect: string;
    checkWrongs: [string, string, string];
    conclusionBuilder: (res: number[][]) => {
      correct: string;
      wrongs: [string, string, string];
    };
  };
}

const S3_TEMPLATES: S3TemplateSpec[] = [
  {
    id: 's3-kantin',
    contextId: 'kantin',
    contextLabel: 'Kantin Sekolah',
    rowGroups: ['Kelas XI-A', 'Kelas XI-B'],
    items: ['Nasi Uduk', 'Risoles', 'Teh Manis'],
    buildStory: (q, p) => ({
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Panitia kegiatan memesan konsumsi untuk Kelas XI-A sebanyak ${q[0][0]} porsi Nasi Uduk, ${q[0][1]} Risoles, dan ${q[0][2]} Teh Manis, serta untuk Kelas XI-B sebanyak ${q[1][0]} Nasi Uduk, ${q[1][1]} Risoles, dan ${q[1][2]} Teh Manis.`,
          factSummary: `Pesanan XI-A (${q[0].join(', ')}) dan XI-B (${q[1].join(', ')})`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Kantin baru saja memasang enam kursi kayu berwarna hijau di pojok ruangan.',
          factSummary: 'Enam kursi kayu hijau di kantin (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Harga satuan di kantin tercatat sebesar ${p[0][0]} ribu rupiah untuk Nasi Uduk, ${p[1][0]} ribu rupiah untuk Risoles, dan ${p[2][0]} ribu rupiah untuk Teh Manis.`,
          factSummary: `Harga satuan: ${p[0][0]}, ${p[1][0]}, ${p[2][0]} ribu rupiah`,
        },
        {
          id: 'd2',
          role: 'distractor',
          text: 'Acara pertemuan antar kelas akan dimulai tepat pukul sepuluh pagi di aula.',
          factSummary: 'Jadwal mulai acara pukul 10.00 (pengecoh)',
        },
        {
          id: 'q1',
          role: 'question',
          text: 'Panitia perlu merekap jumlah tagihan biaya konsumsi masing-masing kelas sebelum pembayaran diserahkan ke kasir.',
        },
      ],
      ditanyaKeywordGroups: [
        ['biaya', 'harga', 'bayar', 'tagih', 'uang', 'rupiah', 'total', 'jumlah', 'ongkos', 'berapa'],
        ['kelas', 'masing', 'xi', 'konsumsi', 'pesan', 'menu'],
      ],
      exampleDitanya:
        'Berapa total biaya pesanan (dalam ribu rupiah) yang harus dibayar oleh Kelas XI-A dan Kelas XI-B?',
      checkCorrect:
        'Syarat perkalian terpenuhi karena banyaknya item pada matriks pertama (3 menu) sama dengan matriks harga (3 menu), menghasilkan 1 total biaya per kelas.',
      checkWrongs: [
        'Perkalian tidak memenuhi syarat karena jumlah kelas (2) berbeda dengan jumlah menu (3).',
        'Hasil perkalian seharusnya berordo 3 × 3 karena terdapat 3 jenis menu.',
        'Total biaya dapat diperoleh dengan menjumlahkan jumlah porsi dan harga satuan.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Total biaya pesanan adalah Rp${res[0][0]} ribu untuk Kelas XI-A dan Rp${res[1][0]} ribu untuk Kelas XI-B.`,
        wrongs: [
          `Total biaya Kelas XI-A sebesar Rp${res[0][0] + 12} ribu dan Kelas XI-B sebesar Rp${res[1][0]} ribu.`,
          `Biaya kedua kelas sama persis yaitu Rp${res[0][0]} ribu.`,
          'Perkalian matriks tidak dapat dilakukan sehingga biaya tidak dapat ditentukan.',
        ],
      }),
    }),
  },
  {
    id: 's3-koperasi',
    contextId: 'koperasi',
    contextLabel: 'Koperasi Sekolah',
    rowGroups: ['Kelompok 1', 'Kelompok 2'],
    items: ['Karton', 'Spidol', 'Lem'],
    buildStory: (q, p) => ({
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Kelompok 1 membeli ${q[0][0]} Karton, ${q[0][1]} Spidol, dan ${q[0][2]} Lem, sedangkan Kelompok 2 membeli ${q[1][0]} Karton, ${q[1][1]} Spidol, dan ${q[1][2]} Lem.`,
          factSummary: `Pembelian Kel. 1 (${q[0].join(', ')}) dan Kel. 2 (${q[1].join(', ')})`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Koperasi sekolah buka setiap hari Senin hingga Jumat hingga pukul dua siang.',
          factSummary: 'Jam buka koperasi (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Di daftar harga koperasi, satu buah Karton berharga ${p[0][0]} ribu rupiah, Spidol ${p[1][0]} ribu rupiah, dan Lem ${p[2][0]} ribu rupiah.`,
          factSummary: `Harga satuan: ${p[0][0]}, ${p[1][0]}, ${p[2][0]} ribu rupiah`,
        },
        {
          id: 'd2',
          role: 'distractor',
          text: 'Setiap kelompok beranggotakan lima siswa dari kelas yang sama.',
          factSummary: 'Jumlah anggota kelompok (pengecoh)',
        },
        {
          id: 'q1',
          role: 'question',
          text: 'Bendahara proyek harus menuliskan rincian total pengeluaran tiap kelompok ke dalam laporan keuangan.',
        },
      ],
      ditanyaKeywordGroups: [
        ['biaya', 'harga', 'bayar', 'tagih', 'uang', 'rupiah', 'total', 'jumlah', 'pengeluaran', 'berapa'],
        ['kelompok', 'masing', 'proyek', 'barang', 'perlengkapan', 'koperasi'],
      ],
      exampleDitanya:
        'Berapa total pengeluaran (dalam ribu rupiah) masing-masing Kelompok 1 dan Kelompok 2?',
      checkCorrect:
        'Syarat perkalian terpenuhi (banyaknya jenis barang sepadan = 3) dan hasilnya memuat 1 total tagihan untuk masing-masing kelompok.',
      checkWrongs: [
        'Hasil seharusnya berordo 3 × 1 karena ada tiga jenis barang.',
        'Kolom matriks pertama tidak perlu sama dengan baris matriks kedua.',
        'Tagihan kelompok dihitung dengan membagi jumlah unit dengan harganya.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Total tagihan Kelompok 1 adalah Rp${res[0][0]} ribu dan Kelompok 2 adalah Rp${res[1][0]} ribu.`,
        wrongs: [
          `Total tagihan Kelompok 1 adalah Rp${res[0][0] + 10} ribu dan Kelompok 2 Rp${res[1][0] - 4} ribu.`,
          `Kedua kelompok membayar jumlah yang sama sebesar Rp${res[1][0]} ribu.`,
          'Tagihan berordo 3 × 2 karena setiap barang dihitung terpisah.',
        ],
      }),
    }),
  },
  {
    id: 's3-pentas-seni',
    contextId: 'pentas_seni',
    contextLabel: 'Panitia Pentas Seni',
    rowGroups: ['Divisi Tari', 'Divisi Musik'],
    items: ['Pita Hias', 'Lampu LED', 'Kain Latar'],
    buildStory: (q, p) => ({
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Untuk dekorasi panggung, Divisi Tari memerlukan ${q[0][0]} Pita Hias, ${q[0][1]} Lampu LED, dan ${q[0][2]} Kain Latar, sementara Divisi Musik memerlukan ${q[1][0]} Pita Hias, ${q[1][1]} Lampu LED, dan ${q[1][2]} Kain Latar.`,
          factSummary: `Kebutuhan Tari (${q[0].join(', ')}) dan Musik (${q[1].join(', ')})`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Durasi acara pembukaan pentas seni direncanakan berlangsung empat puluh lima menit.',
          factSummary: 'Durasi pembukaan 45 menit (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Daftar harga dari toko properti adalah ${p[0][0]} ribu rupiah untuk Pita Hias, ${p[1][0]} ribu rupiah untuk Lampu LED, dan ${p[2][0]} ribu rupiah untuk Kain Latar.`,
          factSummary: `Harga properti: ${p[0][0]}, ${p[1][0]}, ${p[2][0]} ribu rupiah`,
        },
        {
          id: 'd2',
          role: 'distractor',
          text: 'Latihan gabungan seluruh penampil akan diadakan sehari sebelum acara dimulai.',
          factSummary: 'Jadwal latihan gabungan (pengecoh)',
        },
        {
          id: 'q1',
          role: 'question',
          text: 'Bendahara panitia ingin melengkapi catatan anggaran biaya properti yang diperlukan oleh Divisi Tari dan Divisi Musik.',
        },
      ],
      ditanyaKeywordGroups: [
        ['biaya', 'harga', 'bayar', 'tagih', 'anggaran', 'rupiah', 'total', 'jumlah', 'berapa'],
        ['divisi', 'tari', 'musik', 'properti', 'masing'],
      ],
      exampleDitanya:
        'Berapa total biaya properti (dalam ribu rupiah) yang dibutuhkan Divisi Tari dan Divisi Musik?',
      checkCorrect:
        'Syarat perkalian terpenuhi karena jumlah kolom matriks kebutuhan (3 properti) = jumlah baris matriks harga (3 properti), sehingga hasilnya memuat 1 total biaya tiap divisi.',
      checkWrongs: [
        'Perkalian matriks menghasilkan ordo 3 × 2.',
        'Syarat perkalian matriks adalah jumlah baris kedua matriks harus sama.',
        'Harga properti harus dikalikan 45 menit terlebih dahulu.',
      ],
      conclusionBuilder: (res) => ({
        correct: `Biaya properti Divisi Tari sebesar Rp${res[0][0]} ribu dan Divisi Musik sebesar Rp${res[1][0]} ribu.`,
        wrongs: [
          `Biaya Divisi Tari adalah Rp${res[0][0] + 15} ribu sedangkan Divisi Musik Rp${res[1][0]} ribu.`,
          'Biaya kedua divisi tidak bisa dihitung karena jumlah item dan divisi berbeda.',
          `Divisi Musik mengeluarkan biaya Rp${res[0][0]} ribu.`,
        ],
      }),
    }),
  },
];

function generateMission3(rng: SeededRng): GeneratedMission {
  const tpl = rng.pick(S3_TEMPLATES);
  const qMat: number[][] = [
    [rng.int(2, 8), rng.int(2, 8), rng.int(1, 6)],
    [rng.int(2, 8), rng.int(2, 8), rng.int(1, 6)],
  ];
  const pMat: number[][] = [[rng.int(3, 12)], [rng.int(2, 10)], [rng.int(4, 15)]];
  const expected = mulMatrices(qMat, pMat);
  const story = tpl.buildStory(qMat, pMat);

  const checkBuilt = buildShuffledOptions(rng, [
    { label: story.checkCorrect, isCorrect: true },
    ...story.checkWrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const concData = story.conclusionBuilder(expected);
  const conclusionBuilt = buildShuffledOptions(rng, [
    { label: concData.correct, isCorrect: true },
    ...concData.wrongs.map((w) => ({ label: w, isCorrect: false })),
  ]);

  const row0Breakdown = `${qMat[0][0]}×${pMat[0][0]} + ${qMat[0][1]}×${pMat[1][0]} + ${qMat[0][2]}×${pMat[2][0]}`;
  const row1Breakdown = `${qMat[1][0]}×${pMat[0][0]} + ${qMat[1][1]}×${pMat[1][0]} + ${qMat[1][2]}×${pMat[2][0]}`;

  return {
    missionNumber: 3,
    templateId: tpl.id,
    contextId: tpl.contextId,
    contextLabel: tpl.contextLabel,
    difficulty: 'hots',
    weightPerStage: 5,
    title: `Soal 3 · ${tpl.contextLabel}`,
    stage1: {
      sentences: story.sentences,
      ditanyaKeywordGroups: story.ditanyaKeywordGroups,
      exampleDitanya: story.exampleDitanya,
      feedbackWrongGeneral:
        'Periksa kembali kalimat fakta di Diketahui (pastikan tidak ada pengecoh) serta rumusan di kolom Ditanya.',
      feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
      feedbackCorrect:
        'Cerdas! Kamu berhasil menyaring pengecoh dan menangkap inti masalah dari cerita.',
      commonMistake:
        'Memasukkan keterangan tambahan yang tidak memengaruhi perhitungan biaya ke kolom Diketahui.',
      reviewDiketahui: story.sentences
        .filter((s) => s.role === 'fact' && s.factSummary)
        .map((s) => s.factSummary as string),
      reviewDitanya: story.exampleDitanya,
    },
    stage2: {
      requiresSequence: false,
      expectedOperations: ['perkalian'],
      expectedMode: 'matmul_pair',
      targetMatrices: [
        {
          id: 'm1',
          label: 'Jumlah Pesanan',
          expectedRows: 2,
          expectedCols: 3,
          values: qMat,
          rowLabels: tpl.rowGroups,
          colLabels: tpl.items,
        },
        {
          id: 'm2',
          label: 'Harga Satuan',
          expectedRows: 3,
          expectedCols: 1,
          values: pMat,
          rowLabels: tpl.items,
          colLabels: ['Harga (ribu Rp)'],
        },
      ],
      feedbackWrongOp:
        'Untuk menghitung total biaya dari banyaknya barang dengan harga satuannya, gunakan operasi Perkalian matriks.',
      feedbackWrongMatrix:
        'Periksa susunan dan ukuran matriks jumlah serta harga. Ingat bahwa kolom matriks pertama harus sama dengan baris matriks kedua.',
      feedbackCorrect:
        'Analisis ordo tepat! Susunan matriks dan syarat perkaliannya sudah sesuai.',
      commonMistake:
        'Menyusun matriks harga menjadi 1 × 3 di samping matriks jumlah 2 × 3 sehingga tidak dapat dikalikan.',
      reviewOperationLabel: 'Perkalian matriks (Jumlah × Harga)',
      reviewReason:
        'Syarat perkalian terpenuhi karena banyaknya kolom matriks pertama sama dengan banyaknya baris matriks kedua (sama-sama 3 item), sehingga menghasilkan 1 total biaya per kelompok.',
    },
    stage3: {
      instructionNote:
        'Kalikan setiap baris matriks pertama dengan kolom matriks kedua dan jumlahkan hasilnya.',
      matrices: [
        {
          id: 'main',
          title: 'Total Biaya',
          unitLabel: 'ribu Rp',
          rowLabels: tpl.rowGroups,
          colLabels: ['Total (ribu Rp)'],
          expectedMatrix: expected,
        },
      ],
      feedbackWrong: 'Cek kembali hasil kali dan penjumlahan tiap pasangan baris × kolom.',
      feedbackCorrect: 'Tepat sekali! Hasil perkalian matriks sudah akurat.',
      commonMistake:
        'Hanya mengalikan dua item pertama dan lupa menjumlahkan hasil kali item ke-3.',
      reviewEquations: [
        {
          label: 'Perkalian Matriks Jumlah (2 × 3) × Harga (3 × 1) = Total Biaya (2 × 1)',
          leftMatrix: qMat,
          leftRowLabels: tpl.rowGroups,
          leftColLabels: tpl.items,
          operator: '×',
          rightMatrix: pMat,
          resultMatrix: expected,
        },
      ],
      reviewElementBreakdown: `Contoh untuk ${tpl.rowGroups[0]}: (${qMat[0][0]} × ${pMat[0][0]}) + (${qMat[0][1]} × ${pMat[1][0]}) + (${qMat[0][2]} × ${pMat[2][0]}) = ${qMat[0][0] * pMat[0][0]} + ${qMat[0][1] * pMat[1][0]} + ${qMat[0][2] * pMat[2][0]} = ${expected[0][0]} ribu Rp.`,
    },
    stage4: {
      checkPrompt:
        'Mengapa matriks jumlah dan harga di atas dapat dikalikan serta menghasilkan ukuran tersebut?',
      checkOptions: checkBuilt.options,
      correctCheckKey: checkBuilt.correctKey,
      conclusionPrompt: 'Pilih kesimpulan kontekstual yang tepat:',
      conclusionOptions: conclusionBuilt.options,
      correctConclusionKey: conclusionBuilt.correctKey,
      summaryExplanation: `Perkalian (2 × 3) × (3 × 1) menghasilkan 2 × 1. ${tpl.rowGroups[0]}: ${row0Breakdown} = ${expected[0][0]} ribu Rp. ${tpl.rowGroups[1]}: ${row1Breakdown} = ${expected[1][0]} ribu Rp.`,
      feedbackWrong:
        'Tinjau kembali syarat ordo perkalian matriks atau angka kesimpulan.',
      feedbackCorrect: 'Luar biasa! Kamu membuktikan syarat ordo dan menarik kesimpulan akurat.',
      commonMistake:
        'Keliru membandingkan syarat ordo (mengira jumlah baris harus sama) saat meninjau kelayakan perkalian matriks.',
      reviewConclusion: concData.correct,
      reviewReasonableness: story.checkCorrect,
    },
    stageHints: buildDynamicHints({
      stage1Hint: {
        visualCaption: 'Waspada Informasi Pengecoh',
        keyFactsSummary: `Data jumlah untuk ${tpl.rowGroups.join(' & ')} (${tpl.items.join(', ')}) serta daftar harga satuan`,
        auditory: 'Terdapat dua kalimat pengecoh yang tidak memengaruhi biaya. Jangan pilih dua kalimat itu untuk Diketahui.',
        kinChoices: [
          'Mengabaikan keterangan yang tidak memengaruhi biaya',
          'Memasukkan semua kalimat termasuk jadwal acara',
          'Hanya memilih nama kelas tanpa daftar harga',
        ],
        kinCorrect: 'Mengabaikan keterangan yang tidak memengaruhi biaya',
        kinPrompt: 'Cara menyaring cerita dengan banyak keterangan adalah:',
      },
      stage2Hint: {
        opGuide:
          'Untuk menghitung total biaya dari daftar jumlah barang dan daftar harga satuan, pilih operasi Perkalian matriks.',
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: pMat,
        caption: 'Syarat Ordo: (2 × 3) × (3 × 1) → hasil (2 × 1)',
        note: 'Pastikan dimensi tengah sama (jumlah kolom matriks pertama = jumlah baris matriks kedua = 3 item).',
        auditory:
          'Kita memasangkan baris berisi tiga item dengan kolom berisi tiga harga. Operasi yang tepat ialah perkalian matriks.',
        kinChoices: ['2 × 1', '3 × 1', '2 × 3'],
        kinCorrect: '2 × 1',
        kinPrompt: 'Tentukan ordo hasil dari (2 × 3) × (3 × 1):',
      },
      stage3Hint: {
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: pMat,
        resultPreview: [[expected[0][0]], ['?']],
        caption: `${tpl.rowGroups[0]}: ${row0Breakdown} = ${expected[0][0]}`,
        stepNote: `Untuk ${tpl.rowGroups[0]}, kalikan masing-masing jumlah dengan harganya lalu jumlahkan: ${row0Breakdown} = ${expected[0][0]}.`,
        auditory: `Kelompok pertama dihitung dengan ${row0Breakdown}, totalnya ${expected[0][0]} ribu rupiah.`,
        kinTarget: `Total ${tpl.rowGroups[1]} (${row1Breakdown})`,
        kinChoices: [
          String(expected[1][0]),
          String(expected[1][0] + 6),
          String(expected[0][0]),
        ],
        kinCorrect: String(expected[1][0]),
      },
      stage4Hint: {
        resultMatrix: expected,
        caption: 'Syarat Ordo & Total Biaya',
        note: `Matriks hasil mewakili 2 kelompok (${tpl.rowGroups[0]} = ${expected[0][0]} ribu, ${tpl.rowGroups[1]} = ${expected[1][0]} ribu).`,
        auditory: `Syarat perkalian terpenuhi dengan hasil ${expected[0][0]} dan ${expected[1][0]} ribu rupiah.`,
        kinTarget: `Total biaya ${tpl.rowGroups[0]}`,
        kinChoices: [
          `Rp${expected[0][0]} ribu`,
          `Rp${expected[0][0] + 10} ribu`,
          `Rp${expected[1][0]} ribu`,
        ],
        kinCorrect: `Rp${expected[0][0]} ribu`,
      },
    }),
  };
}

// ============================================================================
// SOAL 4: Analisis Kesalahan Tokoh Fiktif (data angka di dalam cerita, 2 pengecoh)
// ============================================================================

type ErrorKind = 'scalar_incomplete' | 'wrong_sign_add_sub' | 'elementwise_not_matmul';

interface S4TemplateSpec {
  id: string;
  contextId: MissionContextId;
  contextLabel: string;
  studentName: string;
  errorKind: ErrorKind;
}

const S4_TEMPLATES: S4TemplateSpec[] = [
  {
    id: 's4-bank-sampah',
    contextId: 'bank_sampah',
    contextLabel: 'Bank Sampah',
    studentName: 'Raka',
    errorKind: 'scalar_incomplete',
  },
  {
    id: 's4-perpustakaan',
    contextId: 'perpustakaan',
    contextLabel: 'Perpustakaan',
    studentName: 'Dina',
    errorKind: 'wrong_sign_add_sub',
  },
  {
    id: 's4-ekstrakurikuler',
    contextId: 'ekstrakurikuler',
    contextLabel: 'Ekstrakurikuler',
    studentName: 'Bima',
    errorKind: 'elementwise_not_matmul',
  },
];

function generateMission4(rng: SeededRng): GeneratedMission {
  const tpl = rng.pick(S4_TEMPLATES);

  if (tpl.errorKind === 'scalar_incomplete') {
    const k = rng.int(2, 3);
    const base: number[][] = [
      [rng.int(3, 8), rng.int(2, 7)],
      [rng.int(3, 8), rng.int(2, 7)],
    ];
    const expected = scaleMatrix(k, base);
    const flawed: number[][] = [
      [expected[0][0], expected[0][1]],
      [base[1][0], base[1][1]],
    ];
    const rowLabels = ['Plastik', 'Logam'];
    const colLabels = ['Pekan A', 'Pekan B'];

    const errBuilt = buildShuffledOptions(rng, [
      {
        label: `${tpl.studentName} hanya mengalikan kategori Plastik dengan ${k}, tetapi lupa mengalikan kategori Logam.`,
        isCorrect: true,
      },
      {
        label: `${tpl.studentName} membagi semua elemen dengan ${k} alih-alih mengalikannya.`,
        isCorrect: false,
      },
      {
        label: `${tpl.studentName} salah menuliskan ukuran ordo menjadi 2 × 3.`,
        isCorrect: false,
      },
      {
        label: `${tpl.studentName} menjumlahkan ${k} ke setiap elemen alih-alih mengalikannya.`,
        isCorrect: false,
      },
    ]);

    const checkBuilt = buildShuffledOptions(rng, [
      {
        label: `Pada perkalian skalar, seluruh elemen wajib dikalikan ${k}, sehingga Logam harus menjadi ${expected[1][0]} kg dan ${expected[1][1]} kg.`,
        isCorrect: true,
      },
      {
        label: `Kategori Logam memang tidak perlu dikalikan ${k}.`,
        isCorrect: false,
      },
      {
        label: `Ordo matriks hasil seharusnya membesar menjadi 4 × 2 setelah dikali ${k}.`,
        isCorrect: false,
      },
      {
        label: 'Perkalian skalar hanya boleh mengalikan elemen diagonal utama.',
        isCorrect: false,
      },
    ]);

    const concBuilt = buildShuffledOptions(rng, [
      {
        label: `Kekeliruan ${tpl.studentName} ada pada kategori Logam; hasil perbaikan yang benar adalah Plastik (${expected[0][0]}, ${expected[0][1]}) kg dan Logam (${expected[1][0]}, ${expected[1][1]}) kg.`,
        isCorrect: true,
      },
      {
        label: `Pekerjaan ${tpl.studentName} sudah benar sehingga tidak ada angka yang perlu diubah.`,
        isCorrect: false,
      },
      {
        label: `Kategori Logam seharusnya bernilai ${base[1][0] + k} dan ${base[1][1] + k} kg karena ditambah ${k}.`,
        isCorrect: false,
      },
      {
        label: `Semua elemen seharusnya bernilai ${expected[0][0]} kg.`,
        isCorrect: false,
      },
    ]);

    return {
      missionNumber: 4,
      templateId: tpl.id,
      contextId: tpl.contextId,
      contextLabel: tpl.contextLabel,
      difficulty: 'hots',
      weightPerStage: 6,
      title: `Soal 4 · ${tpl.contextLabel}`,
      stage1: {
        sentences: [
          {
            id: 'f1',
            role: 'fact',
            text: `Data setoran satu kelompok mencatat ${base[0][0]} kg Plastik dan ${base[1][0]} kg Logam pada Pekan A, serta ${base[0][1]} kg Plastik dan ${base[1][1]} kg Logam pada Pekan B.`,
            factSummary: `1 kelompok: Plastik (${base[0][0]}, ${base[0][1]}) kg & Logam (${base[1][0]}, ${base[1][1]}) kg`,
          },
          {
            id: 'd1',
            role: 'distractor',
            text: 'Gudang Bank Sampah memiliki dua timbangan digital berwarna biru.',
            factSummary: 'Timbangan digital berwarna biru (pengecoh)',
          },
          {
            id: 'f2',
            role: 'fact',
            text: `Pembina memperkirakan total setoran apabila terdapat ${k} kelompok dengan jumlah setoran yang sama.`,
            factSummary: `Total perkiraan untuk ${k} kelompok identik`,
          },
          {
            id: 'd2',
            role: 'distractor',
            text: 'Pencatatan setoran rutin dijadwalkan setiap hari Jumat pagi.',
            factSummary: 'Jadwal Jumat pagi (pengecoh)',
          },
          {
            id: 'f3',
            role: 'fact',
            text: `Raka sudah mencoba menghitung total ${k} kelompok dan memperoleh Plastik sebesar ${flawed[0][0]} kg di Pekan A dan ${flawed[0][1]} kg di Pekan B, sementara Logam ditulisnya ${flawed[1][0]} kg di Pekan A dan ${flawed[1][1]} kg di Pekan B.`,
            factSummary: `Hitungan Raka: Plastik (${flawed[0][0]}, ${flawed[0][1]}) kg & Logam (${flawed[1][0]}, ${flawed[1][1]}) kg`,
          },
          {
            id: 'q1',
            role: 'question',
            text: `Pembina melihat kejanggalan pada hitungan ${tpl.studentName} dan meminta pemeriksaan letak kesalahannya sekaligus perbaikan hasil yang benar.`,
          },
        ],
        ditanyaKeywordGroups: [
          ['salah', 'keliru', 'koreksi', 'perbaik', 'audit', 'letak', 'mana', 'benar', 'tepat', 'apa', 'berapa'],
          ['raka', 'setoran', 'logam', 'plastik', 'hasil', 'hitung', 'matriks', 'skalar', 'kelompok'],
        ],
        exampleDitanya: `Apa kekeliruan hitungan ${tpl.studentName} dan berapa matriks hasil perbaikan yang benar untuk ${k} kelompok setoran?`,
        feedbackWrongGeneral:
          'Periksa kembali pilihan kalimat di Diketahui (hindari pengecoh) serta rumusan di kolom Ditanya.',
        feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
        feedbackCorrect: `Tepat! Kamu menemukan fakta inti untuk memeriksa pekerjaan ${tpl.studentName}.`,
        commonMistake:
          'Memasukkan keterangan tentang timbangan atau jadwal Jumat (pengecoh) ke kolom Diketahui.',
        reviewDiketahui: [
          `1 kelompok: Plastik (${base[0][0]}, ${base[0][1]}) kg & Logam (${base[1][0]}, ${base[1][1]}) kg`,
          `Perkiraan untuk ${k} kelompok identik`,
          `Hitungan ${tpl.studentName}: Plastik (${flawed[0][0]}, ${flawed[0][1]}) & Logam (${flawed[1][0]}, ${flawed[1][1]})`,
        ],
        reviewDitanya: `Apa kekeliruan hitungan ${tpl.studentName} dan berapa matriks hasil perbaikan yang benar untuk ${k} kelompok setoran?`,
      },
      stage2: {
        requiresSequence: false,
        expectedOperations: ['skalar'],
        expectedScalar: k,
        expectedMode: 'single_scalar',
        targetMatrices: [
          {
            id: 'm1',
            label: 'Setoran 1 Kelompok',
            expectedRows: 2,
            expectedCols: 2,
            values: base,
            rowLabels,
            colLabels,
          },
        ],
        errorTypeOptions: errBuilt.options,
        correctErrorTypeKey: errBuilt.correctKey,
        feedbackWrongOp:
          'Operasi yang seharusnya digunakan untuk menggandakan sebanyak k kelompok identik ialah Perkalian skalar.',
        feedbackWrongScalar: `Periksa nilai pengali skalar dari jumlah kelompok pada cerita (${k}).`,
        feedbackWrongMatrix:
          'Susun matriks data awal 1 kelompok (sebelum dikalikan) dari cerita dengan baris dan kolom yang konsisten.',
        feedbackWrongErrorType:
          'Bandingkan setiap angka hasil Raka dengan data awal 1 kelompok—bagian mana yang tidak berubah?',
        feedbackCorrect:
          'Analisismu tajam! Sekarang perbaiki seluruh perhitungan pada tahap berikutnya.',
        commonMistake:
          'Mengira hanya perlu menjumlahkan atau memasukkan angka hasil yang salah milik Raka ke dalam matriks data awal.',
        reviewOperationLabel: `Perkalian skalar (${k} × Data)`,
        reviewReason: `${tpl.studentName} hanya mengalikan Plastik dengan ${k}. Dalam perkalian skalar, setiap elemen di semua baris dan kolom wajib dikalikan ${k}.`,
      },
      stage3: {
        instructionNote: `Perbaiki matriks hasil ${tpl.studentName} dengan mengalikan seluruh elemen data awal oleh ${k}.`,
        matrices: [
          {
            id: 'main',
            title: 'Total Perbaikan',
            unitLabel: 'kg',
            rowLabels,
            colLabels,
            expectedMatrix: expected,
          },
        ],
        feedbackWrong: `Pastikan kategori Plastik maupun Logam semuanya sudah dikalikan dengan ${k}.`,
        feedbackCorrect: `Tepat! Seluruh elemen kini sudah dikalikan ${k} secara merata.`,
        commonMistake: `Menyalin ulang angka Logam milik ${tpl.studentName} (${base[1][0]} dan ${base[1][1]}) tanpa mengalikannya dengan ${k}.`,
        reviewEquations: [
          {
            label: `Perbaikan Perkalian Skalar ${k} × Matriks Data`,
            scalarPrefix: `${k} ×`,
            leftMatrix: base,
            leftRowLabels: rowLabels,
            leftColLabels: colLabels,
            operator: '=',
            resultMatrix: expected,
          },
        ],
        reviewElementBreakdown: `Contoh elemen (${rowLabels[1]}, ${colLabels[0]}): ${k} × ${base[1][0]} = ${expected[1][0]} (bukan ${base[1][0]}).`,
      },
      stage4: {
        checkPrompt: `Mengapa hasil perbaikanmu jauh lebih masuk akal dibandingkan hasil ${tpl.studentName}?`,
        checkOptions: checkBuilt.options,
        correctCheckKey: checkBuilt.correctKey,
        conclusionPrompt: 'Pilih kesimpulan hasil pemeriksaan yang benar:',
        conclusionOptions: concBuilt.options,
        correctConclusionKey: concBuilt.correctKey,
        summaryExplanation: `${tpl.studentName} hanya mengalikan Plastik dengan ${k}. Seharusnya Logam (${base[1][0]} dan ${base[1][1]}) juga dikalikan ${k} menjadi ${expected[1][0]} dan ${expected[1][1]}.`,
        feedbackWrong:
          'Pastikan alasan kesalahan dan kalimat kesimpulan memuat hasil perbaikan kategori Logam.',
        feedbackCorrect: 'Sempurna! Pemeriksaan kesalahan dan perbaikannya sudah tuntas.',
        commonMistake:
          'Hanya menyebut angka akhir tanpa menjelaskan letak kesalahan pada elemen yang tidak dikalikan skalar.',
        reviewConclusion: `Kekeliruan ${tpl.studentName} ada pada kategori Logam; hasil perbaikan yang benar adalah Plastik (${expected[0][0]}, ${expected[0][1]}) kg dan Logam (${expected[1][0]}, ${expected[1][1]}) kg.`,
        reviewReasonableness: `Pada perkalian skalar, seluruh elemen wajib dikalikan ${k}, sehingga Logam berubah menjadi ${expected[1][0]} dan ${expected[1][1]}.`,
      },
      stageHints: buildDynamicHints({
        stage1Hint: {
          visualCaption: 'Fokus Audit & Hindari Pengecoh',
          keyFactsSummary: `Data 1 kelompok, jumlah ${k} kelompok, dan hasil hitungan ${tpl.studentName}`,
          auditory: `Keterangan warna timbangan dan jadwal hari Jumat adalah pengecoh. Fokus pada data setoran, pengali ${k}, dan hitungan Raka.`,
          kinChoices: [
            'Mencari letak kesalahan dan memperbaiki matriks',
            'Menghitung berat timbangan digital',
            'Mengganti jadwal setor sampah',
          ],
          kinCorrect: 'Mencari letak kesalahan dan memperbaiki matriks',
          kinPrompt: 'Apa tujuan utama dari cerita ini?',
        },
        stage2Hint: {
          opGuide: `Gunakan Perkalian skalar dengan bilangan pengali ${k}, lalu susun data awal 1 kelompok menjadi matriks 2 × 2.`,
          leftMatrix: base,
          operator: `${k}×`,
          caption: `Bandingkan ${k} × Data dengan Hasil ${tpl.studentName}`,
          note: `Lihat kategori ${rowLabels[1]}: Raka menuliskan (${flawed[1][0]}, ${flawed[1][1]}) yang ternyata sama persis dengan data awal, bukan dikali ${k}!`,
          auditory: `Raka lupa mengalikan kategori kedua dengan ${k}. Operasi yang benar tetap perkalian skalar dengan ordo 2 kali 2.`,
          kinChoices: ['2 × 2', '2 × 4', '4 × 2'],
          kinCorrect: '2 × 2',
          kinPrompt: 'Ordo matriks hasil perbaikan seharusnya:',
        },
        stage3Hint: {
          leftMatrix: base,
          operator: `${k}×`,
          resultPreview: [
            [expected[0][0], expected[0][1]],
            ['?', '?'],
          ],
          caption: `Kategori Logam: ${k} × ${base[1][0]} = ${expected[1][0]} dan ${k} × ${base[1][1]} = ${expected[1][1]}`,
          stepNote: `Plastik sudah benar (${expected[0][0]}, ${expected[0][1]}). Sekarang kalikan Logam dengan ${k}.`,
          auditory: `Pada kategori kedua, kalikan ${k} dengan ${base[1][0]} menjadi ${expected[1][0]}, dan ${k} dengan ${base[1][1]} menjadi ${expected[1][1]}.`,
          kinTarget: `${rowLabels[1]} ${colLabels[0]} (${k} × ${base[1][0]})`,
          kinChoices: [String(expected[1][0]), String(base[1][0]), String(base[1][0] + k)],
          kinCorrect: String(expected[1][0]),
        },
        stage4Hint: {
          resultMatrix: expected,
          caption: 'Perbandingan Sebelum vs Perbaikan',
          note: `Setiap elemen matriks wajib dikalikan skalar ${k}, tidak boleh hanya sebagian baris.`,
          auditory: `Kesimpulan yang benar menyebut letak kesalahan Raka serta hasil perbaikannya.`,
          kinTarget: `${rowLabels[1]} ${colLabels[1]} yang benar`,
          kinChoices: [String(expected[1][1]), String(base[1][1]), String(expected[0][1])],
          kinCorrect: String(expected[1][1]),
        },
      }),
    };
  }

  if (tpl.errorKind === 'wrong_sign_add_sub') {
    const sold: number[][] = [
      [rng.int(2, 7), rng.int(2, 7)],
      [rng.int(2, 7), rng.int(2, 7)],
    ];
    const start: number[][] = [
      [sold[0][0] + rng.int(3, 9), sold[0][1] + rng.int(3, 9)],
      [sold[1][0] + rng.int(3, 9), sold[1][1] + rng.int(3, 9)],
    ];
    const expected = subMatrices(start, sold);
    const flawed = addMatrices(start, sold);
    const rowLabels = ['Ensiklopedia', 'Biografi'];
    const colLabels = ['Rak A', 'Rak B'];

    const errBuilt = buildShuffledOptions(rng, [
      {
        label: `${tpl.studentName} menjumlahkan kedua matriks (Awal + Dipinjam), padahal mencari sisa buku seharusnya dikurangkan (Awal − Dipinjam).`,
        isCorrect: true,
      },
      {
        label: `${tpl.studentName} mengalikan stok awal dengan jumlah halaman buku.`,
        isCorrect: false,
      },
      {
        label: `${tpl.studentName} hanya menghitung Rak A saja dan melewatkan Rak B.`,
        isCorrect: false,
      },
      {
        label: `${tpl.studentName} menuliskan ordo 3 × 2 padahal datanya 2 × 2.`,
        isCorrect: false,
      },
    ]);

    const checkBuilt = buildShuffledOptions(rng, [
      {
        label: `Masuk akal: sisa buku hasil pengurangan bernilai lebih kecil dari stok awal (${expected[0][0]} < ${start[0][0]}), sedangkan hasil ${tpl.studentName} (${flawed[0][0]}) justru melebihi stok awal.`,
        isCorrect: true,
      },
      {
        label: 'Sisa buku memang wajar jika lebih besar dari stok awal.',
        isCorrect: false,
      },
      {
        label: 'Ordo sisa buku seharusnya berubah menjadi 2 × 4.',
        isCorrect: false,
      },
      {
        label: 'Pengurangan matriks harus menghasilkan angka negatif.',
        isCorrect: false,
      },
    ]);

    const concBuilt = buildShuffledOptions(rng, [
      {
        label: `${tpl.studentName} keliru memakai operasi penjumlahan; sisa buku yang benar adalah Ensiklopedia (${expected[0][0]}, ${expected[0][1]}) dan Biografi (${expected[1][0]}, ${expected[1][1]}).`,
        isCorrect: true,
      },
      {
        label: `Hasil hitungan ${tpl.studentName} (${flawed[0][0]}, ${flawed[0][1]}) sudah tepat karena buku bertambah.`,
        isCorrect: false,
      },
      {
        label: 'Sisa buku Ensiklopedia Rak A menjadi nol eksemplar.',
        isCorrect: false,
      },
      {
        label: 'Kedua matriks tidak dapat dikurangkan karena konteksnya berbeda.',
        isCorrect: false,
      },
    ]);

    return {
      missionNumber: 4,
      templateId: tpl.id,
      contextId: tpl.contextId,
      contextLabel: tpl.contextLabel,
      difficulty: 'hots',
      weightPerStage: 6,
      title: `Soal 4 · ${tpl.contextLabel}`,
      stage1: {
        sentences: [
          {
            id: 'f1',
            role: 'fact',
            text: `Stok awal perpustakaan pada Rak A terdiri atas ${start[0][0]} Ensiklopedia dan ${start[1][0]} Biografi, sedangkan Rak B berisi ${start[0][1]} Ensiklopedia dan ${start[1][1]} Biografi.`,
            factSummary: `Stok awal: Ensiklopedia (${start[0][0]}, ${start[0][1]}) & Biografi (${start[1][0]}, ${start[1][1]})`,
          },
          {
            id: 'd1',
            role: 'distractor',
            text: 'Lampu meja baca di ruang referensi baru saja diganti minggu lalu.',
            factSummary: 'Lampu meja baca diganti (pengecoh)',
          },
          {
            id: 'f2',
            role: 'fact',
            text: `Selama pekan ini siswa meminjam dari Rak A sebanyak ${sold[0][0]} Ensiklopedia dan ${sold[1][0]} Biografi, serta dari Rak B sebanyak ${sold[0][1]} Ensiklopedia dan ${sold[1][1]} Biografi.`,
            factSummary: `Dipinjam: Ensiklopedia (${sold[0][0]}, ${sold[0][1]}) & Biografi (${sold[1][0]}, ${sold[1][1]})`,
          },
          {
            id: 'd2',
            role: 'distractor',
            text: 'Kartu anggota perpustakaan siswa dicetak berwarna biru muda.',
            factSummary: 'Warna kartu anggota (pengecoh)',
          },
          {
            id: 'f3',
            role: 'fact',
            text: `Ketika diminta mencari sisa buku, ${tpl.studentName} menulis sisa pada Rak A adalah ${flawed[0][0]} Ensiklopedia dan ${flawed[1][0]} Biografi, serta pada Rak B adalah ${flawed[0][1]} Ensiklopedia dan ${flawed[1][1]} Biografi.`,
            factSummary: `Hitungan ${tpl.studentName}: Ensiklopedia (${flawed[0][0]}, ${flawed[0][1]}) & Biografi (${flawed[1][0]}, ${flawed[1][1]})`,
          },
          {
            id: 'q1',
            role: 'question',
            text: `Petugas heran karena hasil ${tpl.studentName} melebihi stok awal dan ingin mengetahui kekeliruan operasinya sekaligus sisa buku yang seharusnya.`,
          },
        ],
        ditanyaKeywordGroups: [
          ['salah', 'keliru', 'koreksi', 'perbaik', 'sisa', 'apa', 'mana', 'operasi', 'berapa'],
          ['dina', 'buku', 'rak', 'ensiklopedia', 'biografi', 'hasil', 'sisa', 'matriks'],
        ],
        exampleDitanya: `Apa kekeliruan ${tpl.studentName} dalam menghitung sisa buku dan berapa matriks sisa buku yang benar?`,
        feedbackWrongGeneral:
          'Periksa kembali kalimat fakta di Diketahui (hindari pengecoh) serta rumusan di kolom Ditanya.',
        feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
        feedbackCorrect: 'Tepat! Fakta kejanggalan hasil melebihi stok awal menjadi kunci analisisnya.',
        commonMistake:
          'Memasukkan keterangan lampu meja atau kartu anggota (pengecoh) ke kolom Diketahui.',
        reviewDiketahui: [
          `Stok awal: Ensiklopedia (${start[0][0]}, ${start[0][1]}) & Biografi (${start[1][0]}, ${start[1][1]})`,
          `Dipinjam: Ensiklopedia (${sold[0][0]}, ${sold[0][1]}) & Biografi (${sold[1][0]}, ${sold[1][1]})`,
          `Hitungan ${tpl.studentName}: Ensiklopedia (${flawed[0][0]}, ${flawed[0][1]}) & Biografi (${flawed[1][0]}, ${flawed[1][1]})`,
        ],
        reviewDitanya: `Apa kekeliruan ${tpl.studentName} dalam menghitung sisa buku dan berapa matriks sisa buku yang benar?`,
      },
      stage2: {
        requiresSequence: false,
        expectedOperations: ['pengurangan'],
        expectedMode: 'same_shape',
        targetMatrices: [
          {
            id: 'm1',
            label: 'Stok Awal',
            expectedRows: 2,
            expectedCols: 2,
            values: start,
            rowLabels,
            colLabels,
          },
          {
            id: 'm2',
            label: 'Dipinjam',
            expectedRows: 2,
            expectedCols: 2,
            values: sold,
            rowLabels,
            colLabels,
          },
        ],
        errorTypeOptions: errBuilt.options,
        correctErrorTypeKey: errBuilt.correctKey,
        feedbackWrongOp:
          'Mencari sisa buku setelah dipinjam berarti menggunakan Pengurangan matriks.',
        feedbackWrongMatrix:
          'Pastikan Matriks 1 berisi Stok Awal dan Matriks 2 berisi Buku Dipinjam dengan susunan kategori yang sama.',
        feedbackWrongErrorType: `Perhatikan angka ${flawed[0][0]} milik ${tpl.studentName}: itu berasal dari ${start[0][0]} + ${sold[0][0]}!`,
        feedbackCorrect: 'Diagnosis kesalahanmu tepat! Sekarang hitung hasil pengurangan yang benar.',
        commonMistake:
          'Memilih Penjumlahan seperti kesalahan tokoh, padahal cerita menanyakan sisa setelah dipinjam.',
        reviewOperationLabel: 'Pengurangan matriks (Stok Awal − Dipinjam)',
        reviewReason: `${tpl.studentName} keliru menjumlahkan (Awal + Dipinjam). Sisa buku dicari dengan pengurangan elemen seletak pada kedua matriks seordo.`,
      },
      stage3: {
        instructionNote: 'Hitung matriks sisa buku yang benar dengan mengurangi Stok Awal − Dipinjam.',
        matrices: [
          {
            id: 'main',
            title: 'Sisa Buku',
            unitLabel: 'eksemplar',
            rowLabels,
            colLabels,
            expectedMatrix: expected,
          },
        ],
        feedbackWrong:
          'Masih ada sel yang keliru. Kurangi setiap elemen Stok Awal dengan elemen seletak pada Buku Dipinjam.',
        feedbackCorrect: 'Tepat sekali! Matriks sisa buku kini sudah masuk akal dan akurat.',
        commonMistake:
          'Tertukar urutan pengurangan atau masih memakai hasil penjumlahan tokoh.',
        reviewEquations: [
          {
            label: 'Perbaikan: Stok Awal − Dipinjam = Sisa Buku',
            leftMatrix: start,
            leftRowLabels: rowLabels,
            leftColLabels: colLabels,
            operator: '−',
            rightMatrix: sold,
            resultMatrix: expected,
          },
        ],
        reviewElementBreakdown: `Contoh elemen (${rowLabels[0]}, ${colLabels[0]}): ${start[0][0]} − ${sold[0][0]} = ${expected[0][0]} (bukan ${start[0][0]} + ${sold[0][0]} = ${flawed[0][0]}).`,
      },
      stage4: {
        checkPrompt: `Bagaimana perbandingan kewajaran hasilmu dengan hasil awal ${tpl.studentName}?`,
        checkOptions: checkBuilt.options,
        correctCheckKey: checkBuilt.correctKey,
        conclusionPrompt: 'Pilih kalimat kesimpulan pemeriksaan yang paling tepat:',
        conclusionOptions: concBuilt.options,
        correctConclusionKey: concBuilt.correctKey,
        summaryExplanation: `${tpl.studentName} salah menjumlahkan ${start[0][0]} + ${sold[0][0]} = ${flawed[0][0]}. Seharusnya dikurangi: ${start[0][0]} − ${sold[0][0]} = ${expected[0][0]} dan seterusnya.`,
        feedbackWrong:
          'Periksa kembali alasan kesalahan tanda operasi dan kesimpulan matriks perbaikannya.',
        feedbackCorrect: 'Hebat! Kamu berhasil mengoreksi kekeliruan operasi secara tuntas.',
        commonMistake:
          'Tidak membandingkan bahwa nilai sisa yang wajar harus lebih kecil daripada stok awal.',
        reviewConclusion: `${tpl.studentName} keliru memakai operasi penjumlahan; sisa buku yang benar adalah Ensiklopedia (${expected[0][0]}, ${expected[0][1]}) dan Biografi (${expected[1][0]}, ${expected[1][1]}).`,
        reviewReasonableness: `Masuk akal: sisa buku hasil pengurangan bernilai lebih kecil dari stok awal (${expected[0][0]} < ${start[0][0]}), sedangkan hasil ${tpl.studentName} (${flawed[0][0]}) justru melebihi stok awal.`,
      },
      stageHints: buildDynamicHints({
        stage1Hint: {
          visualCaption: 'Temukan Fakta Kejanggalan',
          keyFactsSummary: `Stok awal, buku dipinjam, dan hitungan ${tpl.studentName}`,
          auditory: 'Keterangan lampu meja baca dan warna kartu adalah pengecoh. Fokus pada data awal, peminjaman, dan hasil hitungan Dina.',
          kinChoices: [
            'Menganalisis salah operasi dan memperbaiki sisa buku',
            'Menambah lampu baru di perpustakaan',
            'Menjumlahkan semua buku yang pernah ada',
          ],
          kinCorrect: 'Menganalisis salah operasi dan memperbaiki sisa buku',
          kinPrompt: 'Tujuan utama dari cerita ini adalah:',
        },
        stage2Hint: {
          opGuide: `Gunakan Pengurangan (Stok Awal − Dipinjam). Matriks 1 berisi Stok Awal dan Matriks 2 berisi Buku Dipinjam.`,
          leftMatrix: start,
          operator: '−',
          rightMatrix: sold,
          caption: `Bandingkan: ${start[0][0]} + ${sold[0][0]} = ${flawed[0][0]} (salah) vs ${start[0][0]} − ${sold[0][0]} = ${expected[0][0]} (benar)`,
          note: `${tpl.studentName} menjumlahkan padahal mencari sisa buku memerlukan pengurangan. Kedua matriks berukuran 2 × 2.`,
          auditory:
            'Dina keliru menjumlahkan matriks awal dan dipinjam. Seharusnya kita memakai operasi pengurangan berordo dua kali dua.',
          kinChoices: ['2 × 2', '2 × 4', '1 × 4'],
          kinCorrect: '2 × 2',
          kinPrompt: 'Ordo matriks sisa buku adalah:',
        },
        stage3Hint: {
          leftMatrix: start,
          operator: '−',
          rightMatrix: sold,
          resultPreview: [
            [expected[0][0], '?'],
            ['?', '?'],
          ],
          caption: `Contoh: ${start[0][0]} − ${sold[0][0]} = ${expected[0][0]}`,
          stepNote: `Kurangi posisi seletak: baris 1 kolom 1 adalah ${start[0][0]} − ${sold[0][0]} = ${expected[0][0]}.`,
          auditory: `Hitung ${start[0][0]} dikurangi ${sold[0][0]} hasilnya ${expected[0][0]}. Teruskan ke tiga sel lainnya.`,
          kinTarget: `${rowLabels[0]} ${colLabels[1]} (${start[0][1]} − ${sold[0][1]})`,
          kinChoices: [String(expected[0][1]), String(flawed[0][1]), String(expected[0][1] + 2)],
          kinCorrect: String(expected[0][1]),
        },
        stage4Hint: {
          resultMatrix: expected,
          caption: 'Sisa Buku Lebih Kecil dari Stok Awal',
          note: `Setiap elemen hasil pengurangan (${expected[0][0]}, ${expected[0][1]}, ${expected[1][0]}, ${expected[1][1]}) lebih kecil dari stok awal.`,
          auditory: `Hasil perbaikan nilainya lebih kecil dari stok awal, berbeda dari hasil Dina sebelumnya.`,
          kinTarget: `${rowLabels[1]} ${colLabels[0]}`,
          kinChoices: [String(expected[1][0]), String(flawed[1][0]), String(start[1][0])],
          kinCorrect: String(expected[1][0]),
        },
      }),
    };
  }

  // Kasus 3: elementwise_not_matmul (Bima)
  const qMat: number[][] = [
    [rng.int(2, 6), rng.int(2, 6)],
    [rng.int(2, 6), rng.int(2, 6)],
  ];
  const pMat: number[][] = [[rng.int(4, 12)], [rng.int(3, 10)]];
  const expected = mulMatrices(qMat, pMat);
  const flawed: number[][] = [
    [qMat[0][0] * pMat[0][0], qMat[0][1] * pMat[1][0]],
    [qMat[1][0] * pMat[0][0], qMat[1][1] * pMat[1][0]],
  ];
  const rowGroups = ['Regu A', 'Regu B'];
  const items = ['Kaos Tim', 'Botol Minum'];

  const errBuilt = buildShuffledOptions(rng, [
    {
      label: `${tpl.studentName} hanya mengalikan angka per kolom tanpa menjumlahkan hasil kali (baris × kolom), sehingga ordonya keliru 2 × 2 alih-alih 2 × 1.`,
      isCorrect: true,
    },
    {
      label: `${tpl.studentName} salah menuliskan harga barang dari ribuan menjadi ratusan.`,
      isCorrect: false,
    },
    {
      label: `${tpl.studentName} melakukan pengurangan alih-alih perkalian.`,
      isCorrect: false,
    },
    {
      label: `${tpl.studentName} lupa memasukkan Regu B ke dalam perhitungan.`,
      isCorrect: false,
    },
  ]);

  const checkBuilt = buildShuffledOptions(rng, [
    {
      label: `Perkalian (2 × 2) × (2 × 1) harus menghasilkan 1 nilai total biaya untuk tiap regu (${expected[0][0]} dan ${expected[1][0]} ribu Rp), bukan terpecah dua kolom seperti milik ${tpl.studentName}.`,
      isCorrect: true,
    },
    {
      label: 'Perkalian matriks (2 × 2) × (2 × 1) memang seharusnya menghasilkan ordo 2 × 2.',
      isCorrect: false,
    },
    {
      label: 'Kedua baris harga harus dijumlahkan menjadi satu angka terlebih dahulu.',
      isCorrect: false,
    },
    {
      label: 'Total biaya Regu A lebih kecil dari harga 1 buah kaos.',
      isCorrect: false,
    },
  ]);

  const concBuilt = buildShuffledOptions(rng, [
    {
      label: `${tpl.studentName} belum menjumlahkan hasil kali pada tiap baris; total biaya yang benar adalah Regu A Rp${expected[0][0]} ribu dan Regu B Rp${expected[1][0]} ribu.`,
      isCorrect: true,
    },
    {
      label: `Matriks 2 × 2 milik ${tpl.studentName} sudah menunjukkan total biaya akhir tiap regu.`,
      isCorrect: false,
    },
    {
      label: `Total biaya Regu A sebesar Rp${flawed[0][0]} ribu dan Regu B Rp${flawed[1][1]} ribu.`,
      isCorrect: false,
    },
    {
      label: 'Matriks tidak bisa dikalikan karena kolom tidak sama dengan baris.',
      isCorrect: false,
    },
  ]);

  return {
    missionNumber: 4,
    templateId: tpl.id,
    contextId: tpl.contextId,
    contextLabel: tpl.contextLabel,
    difficulty: 'hots',
    weightPerStage: 6,
    title: `Soal 4 · ${tpl.contextLabel}`,
    stage1: {
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Ekstrakurikuler olahraga memesan untuk Regu A sebanyak ${qMat[0][0]} Kaos Tim dan ${qMat[0][1]} Botol Minum, serta untuk Regu B sebanyak ${qMat[1][0]} Kaos Tim dan ${qMat[1][1]} Botol Minum.`,
          factSummary: `Pesanan Regu A (${qMat[0].join(', ')}) dan Regu B (${qMat[1].join(', ')})`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: 'Jadwal latihan rutin diadakan setiap hari Sabtu pagi di lapangan utama.',
          factSummary: 'Jadwal latihan Sabtu pagi (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Harga satuan perlengkapan tersebut adalah ${pMat[0][0]} ribu rupiah untuk satu Kaos Tim dan ${pMat[1][0]} ribu rupiah untuk satu Botol Minum.`,
          factSummary: `Harga satuan: ${pMat[0][0]} ribu (Kaos), ${pMat[1][0]} ribu (Botol)`,
        },
        {
          id: 'd2',
          role: 'distractor',
          text: 'Setiap regu dipimpin oleh satu orang kapten kelas.',
          factSummary: 'Satu kapten per regu (pengecoh)',
        },
        {
          id: 'f3',
          role: 'fact',
          text: `${tpl.studentName} mencoba menghitung biaya tetapi hasil matriksnya berukuran 2 baris kali 2 kolom yang berisi angka ${flawed[0][0]} dan ${flawed[0][1]} pada baris Regu A, serta ${flawed[1][0]} dan ${flawed[1][1]} pada baris Regu B.`,
          factSummary: `Hitungan ${tpl.studentName}: Regu A (${flawed[0][0]}, ${flawed[0][1]}) & Regu B (${flawed[1][0]}, ${flawed[1][1]})`,
        },
        {
          id: 'q1',
          role: 'question',
          text: `Pembina meminta pemeriksaan letak kekeliruan cara hitung ${tpl.studentName} sekaligus menentukan total biaya masing-masing regu.`,
        },
      ],
      ditanyaKeywordGroups: [
        ['salah', 'keliru', 'koreksi', 'perbaik', 'biaya', 'total', 'apa', 'mana', 'berapa'],
        ['bima', 'regu', 'kaos', 'botol', 'matriks', 'perkalian', 'hasil'],
      ],
      exampleDitanya: `Apa kekeliruan cara hitung ${tpl.studentName} dan berapa matriks total biaya masing-masing regu (dalam ribu rupiah)?`,
      feedbackWrongGeneral:
        'Periksa kembali kalimat fakta di Diketahui (hindari pengecoh) serta rumusan di kolom Ditanya.',
      feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
      feedbackCorrect: `Tepat! Kamu menemukan fakta kebutuhan, harga, dan hasil ${tpl.studentName} yang perlu diperiksa.`,
      commonMistake:
        'Memasukkan jadwal latihan Sabtu atau kapten kelas (pengecoh) ke dalam kolom Diketahui.',
      reviewDiketahui: [
        `Pesanan Regu A (${qMat[0].join(', ')}) dan Regu B (${qMat[1].join(', ')})`,
        `Harga satuan: ${pMat[0][0]} ribu (Kaos) & ${pMat[1][0]} ribu (Botol)`,
        `Hitungan ${tpl.studentName}: Regu A (${flawed[0][0]}, ${flawed[0][1]}) & Regu B (${flawed[1][0]}, ${flawed[1][1]})`,
      ],
      reviewDitanya: `Apa kekeliruan cara hitung ${tpl.studentName} dan berapa matriks total biaya masing-masing regu (dalam ribu rupiah)?`,
    },
    stage2: {
      requiresSequence: false,
      expectedOperations: ['perkalian'],
      expectedMode: 'matmul_pair',
      targetMatrices: [
        {
          id: 'm1',
          label: 'Jumlah Pesanan',
          expectedRows: 2,
          expectedCols: 2,
          values: qMat,
          rowLabels: rowGroups,
          colLabels: items,
        },
        {
          id: 'm2',
          label: 'Harga Satuan',
          expectedRows: 2,
          expectedCols: 1,
          values: pMat,
          rowLabels: items,
          colLabels: ['Harga (ribu Rp)'],
        },
      ],
      errorTypeOptions: errBuilt.options,
      correctErrorTypeKey: errBuilt.correctKey,
      feedbackWrongOp:
        'Menghitung total biaya dari jumlah barang × harga membutuhkan operasi Perkalian matriks.',
      feedbackWrongMatrix:
        'Susun Matriks 1 berisi jumlah pesanan tiap regu dan Matriks 2 berisi daftar harga satuan dengan dimensi perkalian yang cocok.',
      feedbackWrongErrorType:
        'Lihat hasil Bima: setiap baris belum dijumlahkan menjadi 1 angka total per regu!',
      feedbackCorrect: 'Diagnosis kesalahan dan rencana perkalian matriks sudah tepat!',
      commonMistake:
        'Mengira hasil (2 × 2) × (2 × 1) tetap berordo 2 × 2 seperti pengerjaan Bima yang belum menjumlahkan baris × kolom.',
      reviewOperationLabel: 'Perkalian matriks (2 × 2) × (2 × 1)',
      reviewReason: `${tpl.studentName} mengalikan per kolom tanpa menjumlahkan hasil kali tiap baris × kolom. Perkalian (2 × 2) × (2 × 1) menghasilkan 1 total biaya per regu.`,
    },
    stage3: {
      instructionNote:
        'Perbaiki matriks dengan menjumlahkan hasil kali baris × kolom sehingga diperoleh total biaya tiap regu.',
      matrices: [
        {
          id: 'main',
          title: 'Total Biaya',
          unitLabel: 'ribu Rp',
          rowLabels: rowGroups,
          colLabels: ['Total (ribu Rp)'],
          expectedMatrix: expected,
        },
      ],
      feedbackWrong:
        'Jumlahkan kedua komponen biaya pada tiap baris (misalnya Regu A: hasil kali Kaos + hasil kali Botol).',
      feedbackCorrect: 'Tepat! Matriks total biaya sudah diperbaiki dengan benar.',
      commonMistake:
        'Lupa menjumlahkan hasil kali Kaos dan Botol atau terbalik memasangkan baris × kolom.',
      reviewEquations: [
        {
          label: 'Perbaikan: Matriks Jumlah (2 × 2) × Harga (2 × 1) = Total Biaya (2 × 1)',
          leftMatrix: qMat,
          leftRowLabels: rowGroups,
          leftColLabels: items,
          operator: '×',
          rightMatrix: pMat,
          resultMatrix: expected,
        },
      ],
      reviewElementBreakdown: `Contoh untuk ${rowGroups[0]}: (${qMat[0][0]} × ${pMat[0][0]}) + (${qMat[0][1]} × ${pMat[1][0]}) = ${flawed[0][0]} + ${flawed[0][1]} = ${expected[0][0]} ribu Rp.`,
    },
    stage4: {
      checkPrompt: `Mengapa hasilmu benar sedangkan matriks 2 × 2 milik ${tpl.studentName} keliru?`,
      checkOptions: checkBuilt.options,
      correctCheckKey: checkBuilt.correctKey,
      conclusionPrompt: `Pilih kesimpulan hasil pemeriksaan pekerjaan ${tpl.studentName}:`,
      conclusionOptions: concBuilt.options,
      correctConclusionKey: concBuilt.correctKey,
      summaryExplanation: `${tpl.studentName} mengalikan tiap item (${flawed[0][0]} dan ${flawed[0][1]}) tanpa menjumlahkannya. Dalam perkalian matriks, baris × kolom dijumlahkan: Regu A = ${expected[0][0]} dan Regu B = ${expected[1][0]}.`,
      feedbackWrong:
        'Periksa lagi alasan perubahan ordo serta kesimpulan angkanya.',
      feedbackCorrect: 'Sempurna! Kamu menguasai konsep perkalian matriks sekaligus analisis kesalahannya.',
      commonMistake:
        'Belum menjelaskan mengapa ukuran hasil berbeda dari matriks pekerjaan Bima.',
      reviewConclusion: `${tpl.studentName} belum menjumlahkan hasil kali pada tiap baris; total biaya yang benar adalah Regu A Rp${expected[0][0]} ribu dan Regu B Rp${expected[1][0]} ribu.`,
      reviewReasonableness: `Perkalian (2 × 2) × (2 × 1) menghasilkan ordo 2 × 1, yaitu 1 nilai total biaya per regu (${expected[0][0]} dan ${expected[1][0]} ribu Rp).`,
    },
    stageHints: buildDynamicHints({
      stage1Hint: {
        visualCaption: 'Fokus Audit Perkalian',
        keyFactsSummary: `Data kebutuhan, daftar harga, dan hasil ${tpl.studentName}`,
        auditory: 'Jadwal hari Sabtu dan keterangan kapten adalah pengecoh. Fokus pada pesanan regu, harga satuan, dan pekerjaan Bima.',
        kinChoices: [
          'Mencari kesalahan perkalian matriks dan memperbaikinya',
          'Mengubah jadwal latihan ekskul',
          'Menambah jumlah botol minum',
        ],
        kinCorrect: 'Mencari kesalahan perkalian matriks dan memperbaikinya',
        kinPrompt: 'Tujuan utama dari masalah ini adalah:',
      },
      stage2Hint: {
        opGuide:
          'Gunakan Perkalian matriks untuk mengalikan matriks jumlah pesanan (2 × 2) dengan matriks harga satuan (2 × 1).',
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: pMat,
        caption: 'Syarat Ordo: (2 × 2) × (2 × 1) → hasil (2 × 1)',
        note: `Bima lupa menjumlahkan hasil kali pada tiap baris sehingga ordonya keliru 2 × 2. Susun jumlah pesanan (2 × 2) dan harga (2 × 1).`,
        auditory:
          'Dalam perkalian matriks dua kali dua dikali dua kali satu, hasilnya berordo dua kali satu.',
        kinChoices: ['2 × 1', '2 × 2', '1 × 2'],
        kinCorrect: '2 × 1',
        kinPrompt: 'Ordo yang benar untuk hasil (2 × 2) × (2 × 1) adalah:',
      },
      stage3Hint: {
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: pMat,
        resultPreview: [[expected[0][0]], ['?']],
        caption: `Regu A: (${qMat[0][0]}×${pMat[0][0]}) + (${qMat[0][1]}×${pMat[1][0]}) = ${flawed[0][0]} + ${flawed[0][1]} = ${expected[0][0]}`,
        stepNote: `Jumlahkan angka-angka pada tiap baris matriks milik ${tpl.studentName}: Regu A = ${flawed[0][0]} + ${flawed[0][1]} = ${expected[0][0]}.`,
        auditory: `Untuk Regu A, jumlahkan ${flawed[0][0]} ditambah ${flawed[0][1]}, hasilnya ${expected[0][0]} ribu rupiah.`,
        kinTarget: `Total biaya ${rowGroups[1]} (${flawed[1][0]} + ${flawed[1][1]})`,
        kinChoices: [String(expected[1][0]), String(flawed[1][0]), String(expected[0][0])],
        kinCorrect: String(expected[1][0]),
      },
      stage4Hint: {
        resultMatrix: expected,
        caption: 'Hasil Akhir 2 × 1 (Total per Regu)',
        note: `Regu A membayar Rp${expected[0][0]} ribu dan Regu B membayar Rp${expected[1][0]} ribu.`,
        auditory:
          'Setiap regu hanya memiliki satu nilai total biaya sehingga hasilnya berordo dua kali satu.',
        kinTarget: 'Total Regu A (ribu Rp)',
        kinChoices: [String(expected[0][0]), String(flawed[0][0]), String(flawed[0][1])],
        kinCorrect: String(expected[0][0]),
      },
    }),
  };
}

// ============================================================================
// SOAL 5: Evaluasi & Keputusan Membandingkan Dua Pilihan (2 pengecoh)
// ============================================================================

interface S5TemplateSpec {
  id: string;
  contextId: MissionContextId;
  contextLabel: string;
  optAName: string;
  optBName: string;
  rowGroups: [string, string];
  items: [string, string, string];
  distractor1: string;
  distractor2: string;
  unitNoun: string;
}

const S5_TEMPLATES: S5TemplateSpec[] = [
  {
    id: 's5-koperasi',
    contextId: 'koperasi',
    contextLabel: 'Koperasi Siswa',
    optAName: 'Toko Pelita',
    optBName: 'Toko Harapan',
    rowGroups: ['Paket X', 'Paket Y'],
    items: ['Buku Tulis', 'Bolpoin', 'Penghapus'],
    distractor1: 'Jarak kedua toko dari gerbang sekolah sama-sama sekitar lima ratus meter.',
    distractor2: 'Pengiriman barang ke koperasi biasanya tiba pada hari Rabu pagi.',
    unitNoun: 'alat tulis',
  },
  {
    id: 's5-kantin',
    contextId: 'kantin',
    contextLabel: 'Kantin Sekolah',
    optAName: 'Paket Mitra',
    optBName: 'Paket Segar',
    rowGroups: ['Stand Pagi', 'Stand Siang'],
    items: ['Roti', 'Jus Buah', 'Kue Basah'],
    distractor1: 'Tenda bazar dipasang menggunakan empat tiang besi di halaman tengah.',
    distractor2: 'Spanduk menu bazar dicetak menggunakan bahan kain berwarna kuning.',
    unitNoun: 'konsumsi bazar',
  },
  {
    id: 's5-pentas-seni',
    contextId: 'pentas_seni',
    contextLabel: 'Panitia Pentas Seni',
    optAName: 'Vendor Karya',
    optBName: 'Vendor Warna',
    rowGroups: ['Tim Utama', 'Tim Lobi'],
    items: ['Kertas Krep', 'Cat Poster', 'Selotip'],
    distractor1: 'Spanduk acara akan dipasang setelah ujian tengah semester selesai.',
    distractor2: 'Panitia dekorasi beranggotakan delapan siswa dari kelas seni.',
    unitNoun: 'bahan dekorasi',
  },
];

function generateMission5(rng: SeededRng): GeneratedMission {
  const tpl = rng.pick(S5_TEMPLATES);

  const qMat: number[][] = [
    [rng.int(2, 6), rng.int(2, 6), rng.int(1, 5)],
    [rng.int(2, 6), rng.int(2, 6), rng.int(1, 5)],
  ];
  const priceA: number[][] = [[rng.int(3, 10)], [rng.int(2, 9)], [rng.int(2, 8)]];
  let priceB: number[][] = [[rng.int(3, 10)], [rng.int(2, 9)], [rng.int(2, 8)]];

  let resA = mulMatrices(qMat, priceA);
  let resB = mulMatrices(qMat, priceB);
  let totalA = sumMatrix(resA);
  let totalB = sumMatrix(resB);

  if (Math.abs(totalA - totalB) < 4) {
    if (rng.bool()) {
      priceB = [
        [Math.max(1, priceA[0][0] - 1)],
        [priceA[1][0] + 2],
        [priceA[2][0] + 1],
      ];
    } else {
      priceB = [
        [Math.max(1, priceA[0][0] - 2)],
        [Math.max(1, priceA[1][0] - 1)],
        [priceA[2][0]],
      ];
    }
    resB = mulMatrices(qMat, priceB);
    totalB = sumMatrix(resB);
    if (totalA === totalB) {
      priceB[0][0] = priceA[0][0] + 2;
      resB = mulMatrices(qMat, priceB);
      totalB = sumMatrix(resB);
    }
  }

  const cheaperName = totalA < totalB ? tpl.optAName : tpl.optBName;
  const pricierName = totalA < totalB ? tpl.optBName : tpl.optAName;
  const cheaperTotal = Math.min(totalA, totalB);
  const pricierTotal = Math.max(totalA, totalB);
  const savings = pricierTotal - cheaperTotal;

  const checkBuilt = buildShuffledOptions(rng, [
    {
      label: `Kedua perkalian (2 × 3) × (3 × 1) menghasilkan dua matriks biaya tiap kelompok: total ${tpl.optAName} Rp${totalA} ribu dan ${tpl.optBName} Rp${totalB} ribu.`,
      isCorrect: true,
    },
    {
      label: 'Perkalian menghasilkan matriks 3 × 3 sehingga total biaya tidak bisa dibandingkan.',
      isCorrect: false,
    },
    {
      label: `Total biaya ${tpl.optAName} lebih kecil padahal nilainya Rp${pricierTotal + 5} ribu.`,
      isCorrect: false,
    },
    {
      label: 'Syarat perkalian hanya berlaku untuk pilihan pertama saja.',
      isCorrect: false,
    },
  ]);

  const econBuilt = buildShuffledOptions(rng, [
    { label: `${cheaperName} (lebih hemat Rp${savings} ribu)`, isCorrect: true },
    { label: `${pricierName} (lebih hemat Rp${savings} ribu)`, isCorrect: false },
    { label: 'Keduanya sama mahal dengan selisih Rp0', isCorrect: false },
    { label: 'Tidak ada yang hemat karena jumlah barang terlalu banyak', isCorrect: false },
  ]);

  const concBuilt = buildShuffledOptions(rng, [
    {
      label: `Pilih ${cheaperName} karena total biayanya Rp${cheaperTotal} ribu, lebih hemat Rp${savings} ribu dibanding ${pricierName} (Rp${pricierTotal} ribu).`,
      isCorrect: true,
    },
    {
      label: `Pilih ${pricierName} karena total biayanya Rp${pricierTotal} ribu lebih kecil daripada ${tpl.optAName}.`,
      isCorrect: false,
    },
    {
      label: `Pilih ${cheaperName} karena seluruh harga satuannya pasti paling murah di setiap item.`,
      isCorrect: false,
    },
    {
      label: 'Kedua pilihan memberikan biaya total yang sama persis.',
      isCorrect: false,
    },
  ]);

  return {
    missionNumber: 5,
    templateId: tpl.id,
    contextId: tpl.contextId,
    contextLabel: tpl.contextLabel,
    difficulty: 'hots',
    weightPerStage: 7,
    title: `Soal 5 · ${tpl.contextLabel}`,
    stage1: {
      sentences: [
        {
          id: 'f1',
          role: 'fact',
          text: `Panitia menyiapkan kebutuhan untuk ${tpl.rowGroups[0]} sebanyak ${qMat[0][0]} ${tpl.items[0]}, ${qMat[0][1]} ${tpl.items[1]}, dan ${qMat[0][2]} ${tpl.items[2]}, serta untuk ${tpl.rowGroups[1]} sebanyak ${qMat[1][0]} ${tpl.items[0]}, ${qMat[1][1]} ${tpl.items[1]}, dan ${qMat[1][2]} ${tpl.items[2]}.`,
          factSummary: `Kebutuhan ${tpl.rowGroups[0]} (${qMat[0].join(', ')}) dan ${tpl.rowGroups[1]} (${qMat[1].join(', ')})`,
        },
        {
          id: 'd1',
          role: 'distractor',
          text: tpl.distractor1,
          factSummary: 'Keterangan tambahan lokasi/peralatan (pengecoh)',
        },
        {
          id: 'f2',
          role: 'fact',
          text: `Penawaran ${tpl.optAName} mematok harga satuan ${priceA[0][0]} ribu rupiah untuk ${tpl.items[0]}, ${priceA[1][0]} ribu rupiah untuk ${tpl.items[1]}, dan ${priceA[2][0]} ribu rupiah untuk ${tpl.items[2]}.`,
          factSummary: `Harga ${tpl.optAName}: ${priceA[0][0]}, ${priceA[1][0]}, ${priceA[2][0]} ribu rupiah`,
        },
        {
          id: 'f3',
          role: 'fact',
          text: `Sementara itu, ${tpl.optBName} menawarkan harga ${priceB[0][0]} ribu rupiah untuk ${tpl.items[0]}, ${priceB[1][0]} ribu rupiah untuk ${tpl.items[1]}, dan ${priceB[2][0]} ribu rupiah untuk ${tpl.items[2]}.`,
          factSummary: `Harga ${tpl.optBName}: ${priceB[0][0]}, ${priceB[1][0]}, ${priceB[2][0]} ribu rupiah`,
        },
        {
          id: 'd2',
          role: 'distractor',
          text: tpl.distractor2,
          factSummary: 'Keterangan jadwal/anggota tambahan (pengecoh)',
        },
        {
          id: 'q1',
          role: 'question',
          text: `Sebelum menyetujui pembelian, bendahara harus membandingkan total keseluruhan biaya dari ${tpl.optAName} dan ${tpl.optBName} guna memilih penawaran paling hemat.`,
        },
      ],
      ditanyaKeywordGroups: [
        ['hemat', 'murah', 'banding', 'pilih', 'rendah', 'kecil', 'efisien', 'mana'],
        ['biaya', 'harga', 'total', 'toko', 'paket', 'vendor', 'tawar', 'bayar'],
      ],
      exampleDitanya: `Manakah yang memberikan total biaya paling hemat antara ${tpl.optAName} dan ${tpl.optBName}?`,
      feedbackWrongGeneral:
        'Periksa kembali kalimat fakta di Diketahui (hindari pengecoh) serta rumusan di kolom Ditanya.',
      feedbackWrongHintLastSentence: 'Perhatikan kalimat terakhir cerita.',
      feedbackCorrect: 'Tepat! Kamu siap merancang strategi perbandingan dua penawaran.',
      commonMistake:
        'Memasukkan keterangan tambahan yang tidak memengaruhi biaya ke dalam kolom Diketahui.',
      reviewDiketahui: [
        `Kebutuhan ${tpl.rowGroups[0]} (${qMat[0].join(', ')}) dan ${tpl.rowGroups[1]} (${qMat[1].join(', ')})`,
        `Harga ${tpl.optAName}: ${priceA[0][0]}, ${priceA[1][0]}, ${priceA[2][0]} ribu Rp`,
        `Harga ${tpl.optBName}: ${priceB[0][0]}, ${priceB[1][0]}, ${priceB[2][0]} ribu Rp`,
      ],
      reviewDitanya: `Manakah yang memberikan total biaya paling hemat antara ${tpl.optAName} dan ${tpl.optBName}?`,
    },
    stage2: {
      requiresSequence: false,
      expectedOperations: ['perkalian'],
      expectedMode: 'matmul_compare',
      targetMatrices: [
        {
          id: 'm1',
          label: 'Jumlah Kebutuhan',
          expectedRows: 2,
          expectedCols: 3,
          values: qMat,
          rowLabels: tpl.rowGroups,
          colLabels: tpl.items,
        },
        {
          id: 'm2',
          label: `Harga ${tpl.optAName}`,
          expectedRows: 3,
          expectedCols: 1,
          values: priceA,
          rowLabels: tpl.items,
          colLabels: ['Harga (ribu Rp)'],
        },
        {
          id: 'm3',
          label: `Harga ${tpl.optBName}`,
          expectedRows: 3,
          expectedCols: 1,
          values: priceB,
          rowLabels: tpl.items,
          colLabels: ['Harga (ribu Rp)'],
        },
      ],
      feedbackWrongOp:
        'Untuk menghitung biaya dari jumlah kebutuhan × harga satuan pada tiap penawaran, gunakan Perkalian matriks.',
      feedbackWrongMatrix:
        'Pastikan ketiga matriks memuat jumlah kebutuhan serta kedua daftar harga dengan dimensi perkalian yang cocok.',
      feedbackCorrect: 'Strategi tepat! Hitung kedua matriks biaya pada tahap berikutnya.',
      commonMistake:
        'Menjumlahkan harga kedua toko terlebih dahulu atau menyusun ukuran matriks harga yang tidak cocok untuk perkalian.',
      reviewOperationLabel: 'Perkalian matriks terpisah untuk dua pilihan',
      reviewReason:
        'Perkalian (2 × 3) × (3 × 1) dilakukan terpisah untuk masing-masing penawaran agar diperoleh total biaya keduanya.',
    },
    stage3: {
      instructionNote: `Hitung biaya (ribu Rp) untuk ${tpl.optAName} dan ${tpl.optBName} berdasarkan matriks yang kamu susun di Tahap 2.`,
      matrices: [
        {
          id: 'optA',
          title: `Biaya ${tpl.optAName}`,
          unitLabel: 'ribu Rp',
          rowLabels: tpl.rowGroups,
          colLabels: ['Biaya'],
          expectedMatrix: resA,
        },
        {
          id: 'optB',
          title: `Biaya ${tpl.optBName}`,
          unitLabel: 'ribu Rp',
          rowLabels: tpl.rowGroups,
          colLabels: ['Biaya'],
          expectedMatrix: resB,
        },
      ],
      feedbackWrong:
        'Periksa ulang hasil perkalian baris × kolom pada kedua matriks pilihan.',
      feedbackCorrect:
        'Hebat! Biaya kedua pilihan sudah terhitung. Sekarang tentukan mana yang paling hemat!',
      commonMistake:
        'Tertukar menggunakan harga penawaran pertama saat menghitung penawaran kedua atau lupa menjumlahkan ke-3 suku perkalian.',
      reviewEquations: [
        {
          label: `${tpl.optAName}: Jumlah (2 × 3) × Harga ${tpl.optAName} (3 × 1) = Biaya`,
          leftMatrix: qMat,
          leftRowLabels: tpl.rowGroups,
          leftColLabels: tpl.items,
          operator: '×',
          rightMatrix: priceA,
          resultMatrix: resA,
        },
        {
          label: `${tpl.optBName}: Jumlah (2 × 3) × Harga ${tpl.optBName} (3 × 1) = Biaya`,
          leftMatrix: qMat,
          leftRowLabels: tpl.rowGroups,
          leftColLabels: tpl.items,
          operator: '×',
          rightMatrix: priceB,
          resultMatrix: resB,
        },
      ],
      reviewElementBreakdown: `Contoh ${tpl.optAName} (${tpl.rowGroups[0]}): (${qMat[0][0]} × ${priceA[0][0]}) + (${qMat[0][1]} × ${priceA[1][0]}) + (${qMat[0][2]} × ${priceA[2][0]}) = ${resA[0][0]} ribu Rp.`,
    },
    stage4: {
      checkPrompt: 'Apakah perhitungan matriks untuk kedua pilihan sudah memenuhi syarat dan wajar?',
      checkOptions: checkBuilt.options,
      correctCheckKey: checkBuilt.correctKey,
      economicalOptions: econBuilt.options,
      correctEconomicalKey: econBuilt.correctKey,
      conclusionPrompt: 'Pilih keputusan akhir beserta alasan kuantitatif yang paling tepat:',
      conclusionOptions: concBuilt.options,
      correctConclusionKey: concBuilt.correctKey,
      summaryExplanation: `Total ${tpl.optAName} = ${resA[0][0]} + ${resA[1][0]} = Rp${totalA} ribu. Total ${tpl.optBName} = ${resB[0][0]} + ${resB[1][0]} = Rp${totalB} ribu. Pilihan paling hemat ialah ${cheaperName} dengan selisih hemat Rp${savings} ribu.`,
      feedbackWrong:
        'Bandingkan jumlah kedua kelompok dari masing-masing pilihan, lalu pastikan pilihan paling hemat dan alasannya cocok.',
      feedbackCorrect: `Keputusan tepat! ${cheaperName} memang paling hemat dengan selisih Rp${savings} ribu.`,
      commonMistake:
        'Membandingkan hanya baris pertama saja tanpa menjumlahkan seluruh kelompok untuk tiap pilihan.',
      reviewConclusion: `Pilih ${cheaperName} karena total biayanya Rp${cheaperTotal} ribu, lebih hemat Rp${savings} ribu dibanding ${pricierName} (Rp${pricierTotal} ribu).`,
      reviewReasonableness: `Kedua perkalian (2 × 3) × (3 × 1) menghasilkan dua matriks biaya: total ${tpl.optAName} Rp${totalA} ribu dan ${tpl.optBName} Rp${totalB} ribu.`,
    },
    stageHints: buildDynamicHints({
      stage1Hint: {
        visualCaption: 'Fokus Perbandingan Biaya',
        keyFactsSummary: `Kebutuhan 2 kelompok, daftar harga ${tpl.optAName}, dan daftar harga ${tpl.optBName}`,
        auditory: 'Abaikan dua kalimat pengecoh tentang jarak, waktu pengiriman, spanduk, atau jumlah anggota. Fokus pada jumlah barang dan dua daftar harga.',
        kinChoices: [
          'Membandingkan total biaya dua pilihan dengan perkalian matriks',
          'Mengukur jarak toko dari sekolah',
          'Mengambil harga barang pertama saja',
        ],
        kinCorrect: 'Membandingkan total biaya dua pilihan dengan perkalian matriks',
        kinPrompt: 'Cara menyusun tujuan masalah keputusan ini adalah:',
      },
      stage2Hint: {
        opGuide: `Pilih Perkalian matriks, lalu susun Matriks 1 (jumlah kebutuhan 2 × 3), Matriks 2 (harga ${tpl.optAName} 3 × 1), dan Matriks 3 (harga ${tpl.optBName} 3 × 1).`,
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: priceA,
        caption: `Masing-masing opsi dihitung via (2 × 3) × (3 × 1) → ordo 2 × 1`,
        note: `Kalikan matriks Jumlah (2 × 3) dengan harga ${tpl.optAName} (3 × 1) dan harga ${tpl.optBName} (3 × 1).`,
        auditory:
          'Gunakan perkalian matriks untuk kedua opsi secara terpisah. Masing-masing menghasilkan matriks dua kali satu.',
        kinChoices: ['2 × 1', '2 × 3', '3 × 2'],
        kinCorrect: '2 × 1',
        kinPrompt: 'Ordo matriks biaya untuk setiap pilihan adalah:',
      },
      stage3Hint: {
        leftMatrix: qMat,
        operator: '×',
        rightMatrix: priceA,
        resultPreview: [[resA[0][0]], ['?']],
        caption: `${tpl.optAName} ${tpl.rowGroups[0]} = ${qMat[0][0]}×${priceA[0][0]} + ${qMat[0][1]}×${priceA[1][0]} + ${qMat[0][2]}×${priceA[2][0]} = ${resA[0][0]}`,
        stepNote: `Hitung ${tpl.optAName} dulu: ${tpl.rowGroups[0]} = ${resA[0][0]}, ${tpl.rowGroups[1]} = ${resA[1][0]}. Lalu lakukan cara sama untuk ${tpl.optBName}.`,
        auditory: `Untuk ${tpl.optAName} kelompok pertama hasilnya ${resA[0][0]} ribu rupiah. Lanjutkan kelompok kedua dan hitung juga ${tpl.optBName}.`,
        kinTarget: `${tpl.rowGroups[0]} ${tpl.optBName}`,
        kinChoices: [String(resB[0][0]), String(resA[0][0]), String(resB[0][0] + 5)],
        kinCorrect: String(resB[0][0]),
      },
      stage4Hint: {
        resultMatrix: [[totalA, totalB]],
        caption: `Total ${tpl.optAName} = Rp${totalA} rb vs ${tpl.optBName} = Rp${totalB} rb`,
        note: `Jumlahkan kedua komponen tiap pilihan: ${tpl.optAName} = ${resA[0][0]} + ${resA[1][0]} = ${totalA}; ${tpl.optBName} = ${resB[0][0]} + ${resB[1][0]} = ${totalB}. Selisihnya Rp${savings} ribu.`,
        auditory: `Total ${tpl.optAName} sebesar ${totalA} ribu dan ${tpl.optBName} sebesar ${totalB} ribu. Yang paling hemat adalah ${cheaperName}.`,
        kinTarget: 'Pilihan paling hemat',
        kinChoices: [
          `${cheaperName} (hemat Rp${savings} ribu)`,
          `${pricierName} (hemat Rp${savings} ribu)`,
          'Biayanya sama',
        ],
        kinCorrect: `${cheaperName} (hemat Rp${savings} ribu)`,
      },
    }),
  };
}

// ============================================================================
// Generator Utama 5 Soal
// ============================================================================

export function generateMissions(seedStr: string): GeneratedMission[] {
  const rng = new SeededRng(seedStr);
  return [
    generateMission1(rng),
    generateMission2(rng),
    generateMission3(rng),
    generateMission4(rng),
    generateMission5(rng),
  ];
}

export const STAGE_METADATA: {
  id: ExerciseStageId;
  shortLabel: string;
  fullLabel: string;
}[] = [
  { id: 1, shortLabel: 'Memahami', fullLabel: 'Memahami masalah' },
  { id: 2, shortLabel: 'Strategi', fullLabel: 'Merencanakan strategi' },
  { id: 3, shortLabel: 'Melaksanakan', fullLabel: 'Melaksanakan' },
  { id: 4, shortLabel: 'Periksa Kembali', fullLabel: 'Memeriksa kembali' },
];
