import {
  ExecutionMatrixSpec,
  MatrixOpId,
  MatrixTargetSpec,
  Stage2Config,
  StudentBuiltMatrix,
} from '../types';

export function parseIndoNumber(raw: string): number | null {
  const normalized = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (
    normalized === '' ||
    normalized === '-' ||
    normalized === '.' ||
    normalized === '-.'
  ) {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

// ============================================================================
// Tahap 1: Pemeriksaan Teks "Ditanya" dengan Pencocokan Kata Kunci + Imbuhan
// ============================================================================

const INDO_PREFIXES = [
  'meng',
  'meny',
  'men',
  'mem',
  'me',
  'peng',
  'peny',
  'pen',
  'pem',
  'pe',
  'ber',
  'ter',
  'per',
  'di',
  'ke',
  'se',
];

const INDO_PARTICLES = ['nya', 'kah', 'lah', 'tah'];
const INDO_SUFFIXES = ['kan', 'an', 'i'];

function stemIndoWord(rawWord: string): string[] {
  const variants = new Set<string>([rawWord]);
  let w = rawWord;

  for (const part of INDO_PARTICLES) {
    if (w.length - part.length >= 3 && w.endsWith(part)) {
      w = w.slice(0, -part.length);
      variants.add(w);
      break;
    }
  }

  for (const suf of INDO_SUFFIXES) {
    if (w.length - suf.length >= 3 && w.endsWith(suf)) {
      const stripped = w.slice(0, -suf.length);
      variants.add(stripped);
      w = stripped;
      break;
    }
  }

  for (const pref of INDO_PREFIXES) {
    if (w.length - pref.length >= 3 && w.startsWith(pref)) {
      const root = w.slice(pref.length);
      variants.add(root);
      if (pref === 'meny' || pref === 'peny') {
        variants.add(`s${root}`);
      } else if (pref === 'men' || pref === 'pen') {
        variants.add(`t${root}`);
      } else if (pref === 'mem' || pref === 'pem') {
        variants.add(`p${root}`);
      } else if (pref === 'meng' || pref === 'peng') {
        variants.add(`k${root}`);
      }
      for (const suf of INDO_SUFFIXES) {
        if (root.length - suf.length >= 3 && root.endsWith(suf)) {
          const root2 = root.slice(0, -suf.length);
          variants.add(root2);
          if (pref === 'meny' || pref === 'peny') {
            variants.add(`s${root2}`);
          } else if (pref === 'men' || pref === 'pen') {
            variants.add(`t${root2}`);
          } else if (pref === 'mem' || pref === 'pem') {
            variants.add(`p${root2}`);
          } else if (pref === 'meng' || pref === 'peng') {
            variants.add(`k${root2}`);
          }
        }
      }
      break;
    }
  }

  return Array.from(variants);
}

export function matchesDitanyaKeywords(
  input: string,
  keywordGroups: string[][]
): boolean {
  const cleaned = input
    .toLowerCase()
    .replace(/rp\.?/gi, ' rupiah ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 4) return false;
  const rawWords = cleaned.split(' ').filter((w) => w.length > 0);
  if (!rawWords.some((w) => /[a-z]{2,}/.test(w))) return false;

  const tokenVariants = new Set<string>();
  for (const word of rawWords) {
    for (const v of stemIndoWord(word)) {
      tokenVariants.add(v);
    }
  }

  return keywordGroups.every((group) =>
    group.some((kw) => {
      const normKw = kw.toLowerCase().trim();
      if (normKw.includes(' ')) {
        return cleaned.includes(normKw);
      }
      if (tokenVariants.has(normKw)) return true;
      // Cadangan pencocokan akar kata untuk kata berimbuhan tak beraturan (min 4 huruf)
      if (normKw.length >= 4) {
        for (const variant of tokenVariants) {
          if (variant.includes(normKw)) return true;
        }
      }
      return false;
    })
  );
}

// ============================================================================
// Tahap 2: Validasi Penyusunan Matriks (Baris/Kolom Permutasi & Transpos)
// ============================================================================

function getPermutations(n: number): number[][] {
  if (n <= 0) return [[]];
  if (n === 1) return [[0]];
  const result: number[][] = [];
  const used = Array(n).fill(false);
  const current: number[] = [];

  const backtrack = () => {
    if (current.length === n) {
      result.push([...current]);
      return;
    }
    for (let i = 0; i < n; i += 1) {
      if (used[i]) continue;
      used[i] = true;
      current.push(i);
      backtrack();
      current.pop();
      used[i] = false;
    }
  };
  backtrack();
  return result;
}

function approxEq(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.001;
}

function transposeNumMatrix(m: number[][]): number[][] {
  const rows = m.length;
  const cols = m[0]?.length ?? 0;
  return Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (__, r) => m[r][c])
  );
}

function permuteNumMatrix(
  m: number[][],
  rowPerm: number[],
  colPerm: number[]
): number[][] {
  return rowPerm.map((r) => colPerm.map((c) => m[r][c]));
}

function matricesEqual(a: number[][], b: number[][]): boolean {
  if (a.length !== b.length) return false;
  if ((a[0]?.length ?? 0) !== (b[0]?.length ?? 0)) return false;
  for (let r = 0; r < a.length; r += 1) {
    for (let c = 0; c < a[0].length; c += 1) {
      if (!approxEq(a[r][c], b[r][c])) return false;
    }
  }
  return true;
}

function addNumMatrices(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((v, c) => v + b[r][c]));
}

function subNumMatrices(a: number[][], b: number[][]): number[][] {
  return a.map((row, r) => row.map((v, c) => v - b[r][c]));
}

function scaleNumMatrix(k: number, a: number[][]): number[][] {
  return a.map((row) => row.map((v) => k * v));
}

function mulNumMatrices(a: number[][], b: number[][]): number[][] {
  const rows = a.length;
  const inner = a[0].length;
  const cols = b[0].length;
  const result: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      let sum = 0;
      for (let idx = 0; idx < inner; idx += 1) {
        sum += a[r][idx] * b[idx][c];
      }
      result[r][c] = sum;
    }
  }
  return result;
}

function parseBuiltMatrix(bm: StudentBuiltMatrix | undefined): number[][] | null {
  if (!bm || bm.rows === null || bm.cols === null) return null;
  if (bm.cells.length !== bm.rows) return null;
  const parsed: number[][] = [];
  for (let r = 0; r < bm.rows; r += 1) {
    const row = bm.cells[r];
    if (!row || row.length !== bm.cols) return null;
    const pRow: number[] = [];
    for (let c = 0; c < bm.cols; c += 1) {
      const val = parseIndoNumber(row[c] ?? '');
      if (val === null) return null;
      pRow.push(val);
    }
    parsed.push(pRow);
  }
  return parsed;
}

function matchOrientedTarget(
  studentMat: number[][],
  spec: MatrixTargetSpec,
  transpose: boolean,
  rowPerm: number[],
  colPerm: number[]
): { rowLabels: string[]; colLabels: string[] } | null {
  const baseValues = transpose ? transposeNumMatrix(spec.values) : spec.values;
  const baseRowLabels = transpose ? spec.colLabels : spec.rowLabels;
  const baseColLabels = transpose ? spec.rowLabels : spec.colLabels;

  if (
    studentMat.length !== baseValues.length ||
    (studentMat[0]?.length ?? 0) !== (baseValues[0]?.length ?? 0)
  ) {
    return null;
  }

  const permutedExpected = permuteNumMatrix(baseValues, rowPerm, colPerm);
  if (!matricesEqual(studentMat, permutedExpected)) {
    return null;
  }

  return {
    rowLabels: rowPerm.map((i) => baseRowLabels[i]),
    colLabels: colPerm.map((i) => baseColLabels[i]),
  };
}

function buildResolvedOperand(
  spec: MatrixTargetSpec,
  transpose: boolean,
  rowPerm: number[],
  colPerm: number[],
  matched: { rowLabels: string[]; colLabels: string[] }
): MatrixTargetSpec {
  const baseValues = transpose ? transposeNumMatrix(spec.values) : spec.values;
  const orientedValues = permuteNumMatrix(baseValues, rowPerm, colPerm);
  return {
    id: spec.id,
    label: spec.label,
    expectedRows: orientedValues.length,
    expectedCols: orientedValues[0]?.length ?? 0,
    values: orientedValues,
    rowLabels: matched.rowLabels,
    colLabels: matched.colLabels,
  };
}

export interface Stage2ValidationResult {
  ok: boolean;
  errorKind?: 'errorType' | 'op' | 'scalar' | 'matrix' | 'dimension';
  feedback: string;
  resolvedStage2Operands?: MatrixTargetSpec[];
  resolvedStage3Matrices?: ExecutionMatrixSpec[];
}

export function validateStage2Plan(params: {
  stage2: Stage2Config;
  selectedOps: MatrixOpId[];
  scalarInput: string;
  builtMatrices: StudentBuiltMatrix[];
  errorTypeChoice: 'a' | 'b' | 'c' | 'd' | null;
  stage3TemplateMatrices: ExecutionMatrixSpec[];
}): Stage2ValidationResult {
  const {
    stage2,
    selectedOps,
    scalarInput,
    builtMatrices,
    errorTypeChoice,
    stage3TemplateMatrices,
  } = params;

  if (stage2.errorTypeOptions && errorTypeChoice !== stage2.correctErrorTypeKey) {
    return {
      ok: false,
      errorKind: 'errorType',
      feedback:
        stage2.feedbackWrongErrorType ??
        'Identifikasi kekeliruan pada soal cerita masih belum tepat.',
    };
  }

  const opsMatch =
    selectedOps.length === stage2.expectedOperations.length &&
    stage2.expectedOperations.every((op, idx) => selectedOps[idx] === op);

  if (!opsMatch) {
    return {
      ok: false,
      errorKind: 'op',
      feedback: stage2.feedbackWrongOp,
    };
  }

  if (stage2.expectedScalar !== undefined) {
    const parsedScalar = parseIndoNumber(scalarInput);
    if (parsedScalar === null || !approxEq(parsedScalar, stage2.expectedScalar)) {
      return {
        ok: false,
        errorKind: 'scalar',
        feedback:
          stage2.feedbackWrongScalar ??
          'Nilai pengali skalar belum sesuai dengan cerita.',
      };
    }
  }

  if (builtMatrices.length < stage2.targetMatrices.length) {
    return {
      ok: false,
      errorKind: 'matrix',
      feedback: stage2.feedbackWrongMatrix,
    };
  }

  const parsedMats: number[][] | null = (() => {
    const arr: number[][][] = [];
    for (let i = 0; i < stage2.targetMatrices.length; i += 1) {
      const m = parseBuiltMatrix(builtMatrices[i]);
      if (!m) return null;
      arr.push(m);
    }
    return arr as unknown as number[][];
  })();

  if (!parsedMats) {
    return {
      ok: false,
      errorKind: 'matrix',
      feedback:
        'Pastikan seluruh ukuran baris, kolom, dan angka matriks sudah diisi lengkap dengan bilangan.',
    };
  }

  const studentMats = parsedMats as unknown as number[][][];
  const baseUnit = stage3TemplateMatrices[0]?.unitLabel;
  const baseTitle = stage3TemplateMatrices[0]?.title ?? 'Matriks Hasil';

  // ---- Mode 1: Single Scalar (Soal 4 kasus skalar) ----
  if (stage2.expectedMode === 'single_scalar') {
    const spec0 = stage2.targetMatrices[0];
    const m0 = studentMats[0];
    const k = stage2.expectedScalar ?? 1;

    for (const transpose of [false, true]) {
      const expRows = transpose ? spec0.expectedCols : spec0.expectedRows;
      const expCols = transpose ? spec0.expectedRows : spec0.expectedCols;
      if (m0.length !== expRows || (m0[0]?.length ?? 0) !== expCols) continue;

      for (const rPerm of getPermutations(expRows)) {
        for (const cPerm of getPermutations(expCols)) {
          const matched = matchOrientedTarget(m0, spec0, transpose, rPerm, cPerm);
          if (matched) {
            const resolvedOp0 = buildResolvedOperand(
              spec0,
              transpose,
              rPerm,
              cPerm,
              matched
            );
            return {
              ok: true,
              feedback: stage2.feedbackCorrect,
              resolvedStage2Operands: [resolvedOp0],
              resolvedStage3Matrices: [
                {
                  id: 'main',
                  title: baseTitle,
                  unitLabel: baseUnit,
                  rowLabels: matched.rowLabels,
                  colLabels: matched.colLabels,
                  expectedMatrix: scaleNumMatrix(k, resolvedOp0.values),
                },
              ],
            };
          }
        }
      }
    }

    return {
      ok: false,
      errorKind: 'matrix',
      feedback: stage2.feedbackWrongMatrix,
    };
  }

  // ---- Mode 2: Same Shape (A + B, A - B, kA + B, kA - B) ----
  if (stage2.expectedMode === 'same_shape') {
    const [spec0, spec1] = stage2.targetMatrices;
    const [m0, m1] = studentMats;

    if (
      m0.length !== m1.length ||
      (m0[0]?.length ?? 0) !== (m1[0]?.length ?? 0)
    ) {
      return {
        ok: false,
        errorKind: 'dimension',
        feedback:
          'Untuk penjumlahan atau pengurangan, kedua matriks harus memiliki ordo (baris × kolom) serta susunan kategori yang sama.',
      };
    }

    const isPureAddition =
      stage2.expectedOperations.length === 1 &&
      stage2.expectedOperations[0] === 'penjumlahan';
    const pairOrders: [MatrixTargetSpec, MatrixTargetSpec][] = isPureAddition
      ? [
          [spec0, spec1],
          [spec1, spec0],
        ]
      : [[spec0, spec1]];

    for (const [t0, t1] of pairOrders) {
      for (const transpose of [false, true]) {
        const expRows = transpose ? t0.expectedCols : t0.expectedRows;
        const expCols = transpose ? t0.expectedRows : t0.expectedCols;
        if (m0.length !== expRows || (m0[0]?.length ?? 0) !== expCols) continue;

        for (const rPerm of getPermutations(expRows)) {
          for (const cPerm of getPermutations(expCols)) {
            const match0 = matchOrientedTarget(m0, t0, transpose, rPerm, cPerm);
            if (!match0) continue;
            const match1 = matchOrientedTarget(m1, t1, transpose, rPerm, cPerm);
            if (!match1) continue;

            const resolvedOp0 = buildResolvedOperand(
              t0,
              transpose,
              rPerm,
              cPerm,
              match0
            );
            const resolvedOp1 = buildResolvedOperand(
              t1,
              transpose,
              rPerm,
              cPerm,
              match1
            );

            const k = stage2.expectedScalar ?? 1;
            const hasScalar = stage2.expectedOperations.includes('skalar');
            const isSub = stage2.expectedOperations.includes('pengurangan');
            const leftMat = hasScalar
              ? scaleNumMatrix(k, resolvedOp0.values)
              : resolvedOp0.values;
            const expectedMat = isSub
              ? subNumMatrices(leftMat, resolvedOp1.values)
              : addNumMatrices(leftMat, resolvedOp1.values);

            return {
              ok: true,
              feedback: stage2.feedbackCorrect,
              resolvedStage2Operands: [resolvedOp0, resolvedOp1],
              resolvedStage3Matrices: [
                {
                  id: 'main',
                  title: baseTitle,
                  unitLabel: baseUnit,
                  rowLabels: match0.rowLabels,
                  colLabels: match0.colLabels,
                  expectedMatrix: expectedMat,
                },
              ],
            };
          }
        }
      }
    }

    return {
      ok: false,
      errorKind: 'matrix',
      feedback: stage2.feedbackWrongMatrix,
    };
  }

  // ---- Mode 3: Matmul Pair (Q × P atau P^T × Q^T) ----
  if (stage2.expectedMode === 'matmul_pair') {
    const [specQ, specP] = stage2.targetMatrices;
    const [m0, m1] = studentMats;

    if ((m0[0]?.length ?? 0) !== m1.length) {
      return {
        ok: false,
        errorKind: 'dimension',
        feedback:
          'Untuk perkalian matriks, banyak kolom matriks pertama harus sama dengan banyak baris matriks kedua.',
      };
    }

    // Orientasi normal: Q (r × m) × P (m × 1) -> (r × 1)
    for (const rPerm of getPermutations(specQ.expectedRows)) {
      for (const mPerm of getPermutations(specQ.expectedCols)) {
        const matchQ = matchOrientedTarget(m0, specQ, false, rPerm, mPerm);
        if (!matchQ) continue;
        const matchP = matchOrientedTarget(m1, specP, false, mPerm, [0]);
        if (!matchP) continue;

        const resolvedQ = buildResolvedOperand(specQ, false, rPerm, mPerm, matchQ);
        const resolvedP = buildResolvedOperand(specP, false, mPerm, [0], matchP);

        return {
          ok: true,
          feedback: stage2.feedbackCorrect,
          resolvedStage2Operands: [resolvedQ, resolvedP],
          resolvedStage3Matrices: [
            {
              id: 'main',
              title: baseTitle,
              unitLabel: baseUnit,
              rowLabels: matchQ.rowLabels,
              colLabels: matchP.colLabels,
              expectedMatrix: mulNumMatrices(resolvedQ.values, resolvedP.values),
            },
          ],
        };
      }
    }

    // Orientasi transpos aljabar sah: P^T (1 × m) × Q^T (m × r) -> (1 × r)
    for (const rPerm of getPermutations(specQ.expectedRows)) {
      for (const mPerm of getPermutations(specQ.expectedCols)) {
        const matchPT = matchOrientedTarget(m0, specP, true, [0], mPerm);
        if (!matchPT) continue;
        const matchQT = matchOrientedTarget(m1, specQ, true, mPerm, rPerm);
        if (!matchQT) continue;

        const resolvedPT = buildResolvedOperand(specP, true, [0], mPerm, matchPT);
        const resolvedQT = buildResolvedOperand(specQ, true, mPerm, rPerm, matchQT);

        return {
          ok: true,
          feedback: stage2.feedbackCorrect,
          resolvedStage2Operands: [resolvedPT, resolvedQT],
          resolvedStage3Matrices: [
            {
              id: 'main',
              title: baseTitle,
              unitLabel: baseUnit,
              rowLabels: matchPT.rowLabels,
              colLabels: matchQT.colLabels,
              expectedMatrix: mulNumMatrices(resolvedPT.values, resolvedQT.values),
            },
          ],
        };
      }
    }

    return {
      ok: false,
      errorKind: 'matrix',
      feedback: stage2.feedbackWrongMatrix,
    };
  }

  // ---- Mode 4: Matmul Compare (Q dengan Harga A dan Harga B) ----
  const [specQ, specPA, specPB] = stage2.targetMatrices;
  const [m0, m1, m2] = studentMats;
  const optSpecs = stage3TemplateMatrices;

  // Cek bentuk orientasi normal: M0 = Q (r × m), M1 = PA (m × 1), M2 = PB (m × 1) (atau PA/PB tertukar)
  const normalSlotOrders: {
    mA: number[][];
    mB: number[][];
  }[] = [
    { mA: m1, mB: m2 },
    { mA: m2, mB: m1 },
  ];

  for (const { mA, mB } of normalSlotOrders) {
    if (
      (m0[0]?.length ?? 0) !== mA.length ||
      (m0[0]?.length ?? 0) !== mB.length
    ) {
      continue;
    }
    for (const rPerm of getPermutations(specQ.expectedRows)) {
      for (const mPerm of getPermutations(specQ.expectedCols)) {
        const matchQ = matchOrientedTarget(m0, specQ, false, rPerm, mPerm);
        if (!matchQ) continue;
        const matchPA = matchOrientedTarget(mA, specPA, false, mPerm, [0]);
        if (!matchPA) continue;
        const matchPB = matchOrientedTarget(mB, specPB, false, mPerm, [0]);
        if (!matchPB) continue;

        const resolvedQ = buildResolvedOperand(specQ, false, rPerm, mPerm, matchQ);
        const resolvedPA = buildResolvedOperand(specPA, false, mPerm, [0], matchPA);
        const resolvedPB = buildResolvedOperand(specPB, false, mPerm, [0], matchPB);
        const resA = mulNumMatrices(resolvedQ.values, resolvedPA.values);
        const resB = mulNumMatrices(resolvedQ.values, resolvedPB.values);

        return {
          ok: true,
          feedback: stage2.feedbackCorrect,
          resolvedStage2Operands: [resolvedQ, resolvedPA, resolvedPB],
          resolvedStage3Matrices: [
            {
              id: 'optA',
              title: optSpecs[0]?.title ?? 'Pilihan 1',
              unitLabel: optSpecs[0]?.unitLabel,
              rowLabels: matchQ.rowLabels,
              colLabels: matchPA.colLabels,
              expectedMatrix: resA,
            },
            {
              id: 'optB',
              title: optSpecs[1]?.title ?? 'Pilihan 2',
              unitLabel: optSpecs[1]?.unitLabel,
              rowLabels: matchQ.rowLabels,
              colLabels: matchPB.colLabels,
              expectedMatrix: resB,
            },
          ],
        };
      }
    }
  }

  // Cek bentuk transpos aljabar sah: P_A^T (1 × m) × Q^T (m × r) & P_B^T (1 × m) × Q^T (m × r)
  const transposeCandidates: {
    qMat: number[][];
    pAMat: number[][];
    pBMat: number[][];
  }[] = [
    { qMat: m0, pAMat: m1, pBMat: m2 },
    { qMat: m0, pAMat: m2, pBMat: m1 },
    { qMat: m1, pAMat: m0, pBMat: m2 },
    { qMat: m1, pAMat: m2, pBMat: m0 },
    { qMat: m2, pAMat: m0, pBMat: m1 },
    { qMat: m2, pAMat: m1, pBMat: m0 },
  ];

  for (const { qMat, pAMat, pBMat } of transposeCandidates) {
    if (
      (pAMat[0]?.length ?? 0) !== qMat.length ||
      (pBMat[0]?.length ?? 0) !== qMat.length
    ) {
      continue;
    }
    for (const rPerm of getPermutations(specQ.expectedRows)) {
      for (const mPerm of getPermutations(specQ.expectedCols)) {
        const matchQT = matchOrientedTarget(qMat, specQ, true, mPerm, rPerm);
        if (!matchQT) continue;
        const matchPAT = matchOrientedTarget(pAMat, specPA, true, [0], mPerm);
        if (!matchPAT) continue;
        const matchPBT = matchOrientedTarget(pBMat, specPB, true, [0], mPerm);
        if (!matchPBT) continue;

        const resolvedQT = buildResolvedOperand(specQ, true, mPerm, rPerm, matchQT);
        const resolvedPAT = buildResolvedOperand(specPA, true, [0], mPerm, matchPAT);
        const resolvedPBT = buildResolvedOperand(specPB, true, [0], mPerm, matchPBT);
        const resA = mulNumMatrices(resolvedPAT.values, resolvedQT.values);
        const resB = mulNumMatrices(resolvedPBT.values, resolvedQT.values);

        return {
          ok: true,
          feedback: stage2.feedbackCorrect,
          resolvedStage2Operands: [resolvedQT, resolvedPAT, resolvedPBT],
          resolvedStage3Matrices: [
            {
              id: 'optA',
              title: optSpecs[0]?.title ?? 'Pilihan 1',
              unitLabel: optSpecs[0]?.unitLabel,
              rowLabels: matchPAT.rowLabels,
              colLabels: matchQT.colLabels,
              expectedMatrix: resA,
            },
            {
              id: 'optB',
              title: optSpecs[1]?.title ?? 'Pilihan 2',
              unitLabel: optSpecs[1]?.unitLabel,
              rowLabels: matchPBT.rowLabels,
              colLabels: matchQT.colLabels,
              expectedMatrix: resB,
            },
          ],
        };
      }
    }
  }

  // Beri pesan dimensi jika jelas ketidakcocokan perkalian
  if ((m0[0]?.length ?? 0) !== m1.length || (m0[0]?.length ?? 0) !== m2.length) {
    return {
      ok: false,
      errorKind: 'dimension',
      feedback:
        'Untuk perkalian matriks pada kedua pilihan, kolom matriks pertama harus sama dengan baris matriks harga.',
    };
  }

  return {
    ok: false,
    errorKind: 'matrix',
    feedback: stage2.feedbackWrongMatrix,
  };
}
