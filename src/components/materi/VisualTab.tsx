import { useEffect, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { VISUAL_CONTENT } from '../../data/matrixMaterialData';
import { MatrixOpId } from '../../types';
import { MatrixBracket } from '../MatrixBracket';

interface VisualTabProps {
  activeSubtopic: MatrixOpId;
}

const ADD_A = [
  [3, 5],
  [2, 7],
];
const ADD_B = [
  [4, 1],
  [6, 3],
];

const SUB_A = [
  [9, 6],
  [8, 4],
];
const SUB_B = [
  [4, 2],
  [3, 6],
];

const SCALAR_BASE = [
  [2, 5],
  [-1, 4],
];

const MUL_A = [
  [2, 3, 1],
  [4, 0, 2],
];
const MUL_B = [
  [1, 2],
  [3, 1],
  [2, 4],
];

interface MulFrame {
  targetRow: number;
  targetCol: number;
  pairIndex: number | null;
}

const MUL_FRAMES: MulFrame[] = [];
for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 2; c++) {
    MUL_FRAMES.push({ targetRow: r, targetCol: c, pairIndex: 0 });
    MUL_FRAMES.push({ targetRow: r, targetCol: c, pairIndex: 1 });
    MUL_FRAMES.push({ targetRow: r, targetCol: c, pairIndex: 2 });
    MUL_FRAMES.push({ targetRow: r, targetCol: c, pairIndex: null });
  }
}

const CELL_SEQUENCE = [
  { row: 0, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 1, col: 1 },
];

interface SimpleFrame {
  cellIdx: number;
  phase: 'intro' | 'pair' | 'fill';
  filledCount: number;
  stepIdx: 0 | 1 | 2;
}

const SIMPLE_FRAMES: SimpleFrame[] = [
  { cellIdx: 0, phase: 'intro', filledCount: 0, stepIdx: 0 },
  { cellIdx: 0, phase: 'pair', filledCount: 0, stepIdx: 1 },
  { cellIdx: 0, phase: 'fill', filledCount: 1, stepIdx: 2 },
  { cellIdx: 1, phase: 'pair', filledCount: 1, stepIdx: 1 },
  { cellIdx: 1, phase: 'fill', filledCount: 2, stepIdx: 2 },
  { cellIdx: 2, phase: 'pair', filledCount: 2, stepIdx: 1 },
  { cellIdx: 2, phase: 'fill', filledCount: 3, stepIdx: 2 },
  { cellIdx: 3, phase: 'pair', filledCount: 3, stepIdx: 1 },
  { cellIdx: 3, phase: 'fill', filledCount: 4, stepIdx: 2 },
];

function formatDecimalId(val: number): string {
  return String(Number(val.toFixed(2))).replace('.', ',');
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function VisualTab({ activeSubtopic }: VisualTabProps) {
  const content = VISUAL_CONTENT[activeSubtopic];
  const [scalarK, setScalarK] = useState<number>(3);
  const [frameIdx, setFrameIdx] = useState<number>(0);
  const [simpleFrameIdx, setSimpleFrameIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [mulHasStepped, setMulHasStepped] = useState<boolean>(false);

  const isRevisedOp = activeSubtopic === 'skalar' || activeSubtopic === 'perkalian';

  useEffect(() => {
    setIsPlaying(false);
    setFrameIdx(0);
    setSimpleFrameIdx(0);
    setMulHasStepped(false);
  }, [activeSubtopic]);

  useEffect(() => {
    if (!isPlaying) return;

    if (activeSubtopic === 'perkalian') {
      setMulHasStepped(true);
      const timer = window.setInterval(() => {
        setFrameIdx((prev) => {
          if (prev >= MUL_FRAMES.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1150);
      return () => window.clearInterval(timer);
    }

    const timer = window.setInterval(() => {
      setSimpleFrameIdx((prev) => {
        if (prev >= SIMPLE_FRAMES.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 620);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeSubtopic]);

  const currentFrame = MUL_FRAMES[frameIdx];
  const currentSimpleFrame = SIMPLE_FRAMES[simpleFrameIdx];
  const selectedCell = CELL_SEQUENCE[currentSimpleFrame.cellIdx];

  const activeRightStep =
    activeSubtopic === 'perkalian'
      ? !mulHasStepped && frameIdx === 0
        ? 0
        : currentFrame.pairIndex === null
        ? 2
        : 1
      : currentSimpleFrame.stepIdx;

  const computeMulCell = (r: number, c: number) =>
    MUL_A[r][0] * MUL_B[0][c] + MUL_A[r][1] * MUL_B[1][c] + MUL_A[r][2] * MUL_B[2][c];

  const mulResultDisplay: (string | number)[][] = [
    ['?', '?'],
    ['?', '?'],
  ];
  for (let i = 0; i <= frameIdx; i++) {
    const f = MUL_FRAMES[i];
    if (f.pairIndex === null) {
      mulResultDisplay[f.targetRow][f.targetCol] = computeMulCell(f.targetRow, f.targetCol);
    }
  }

  const isCellFilled = (row: number, col: number): boolean => {
    const idx = CELL_SEQUENCE.findIndex((item) => item.row === row && item.col === col);
    return idx !== -1 && idx < currentSimpleFrame.filledCount;
  };

  const handleCellSelect = (row: number, col: number) => {
    setIsPlaying(false);
    const idx = CELL_SEQUENCE.findIndex((item) => item.row === row && item.col === col);
    if (idx !== -1) {
      setSimpleFrameIdx(idx * 2 + 2);
    }
  };

  const handleTogglePlay = () => {
    if (activeSubtopic === 'perkalian') {
      if (frameIdx >= MUL_FRAMES.length - 1) setFrameIdx(0);
      setIsPlaying((prev) => !prev);
      return;
    }

    if (prefersReducedMotion()) {
      setIsPlaying(false);
      setSimpleFrameIdx(SIMPLE_FRAMES.length - 1);
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    if (simpleFrameIdx >= SIMPLE_FRAMES.length - 1) {
      setSimpleFrameIdx(0);
    }
    setIsPlaying(true);
  };

  const handleReplay = () => {
    if (activeSubtopic === 'perkalian') {
      setIsPlaying(false);
      setFrameIdx(0);
      setMulHasStepped(false);
      return;
    }

    if (prefersReducedMotion()) {
      setIsPlaying(false);
      setSimpleFrameIdx(SIMPLE_FRAMES.length - 1);
      return;
    }

    setSimpleFrameIdx(0);
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    if (activeSubtopic === 'perkalian') {
      setIsPlaying(false);
      if (!mulHasStepped && frameIdx === 0) {
        setMulHasStepped(true);
        return;
      }
      setFrameIdx((prev) => (prev < MUL_FRAMES.length - 1 ? prev + 1 : 0));
      return;
    }

    setIsPlaying(false);
    setSimpleFrameIdx((prev) => (prev < SIMPLE_FRAMES.length - 1 ? prev + 1 : 0));
  };

  const selectedScalarVal = SCALAR_BASE[selectedCell.row][selectedCell.col];
  const selectedScalarRes = scalarK * selectedScalarVal;
  const scalarCurrentFilled = isCellFilled(selectedCell.row, selectedCell.col);

  return (
    <section className="flex w-full flex-col justify-between rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white px-3 py-3 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:px-5 sm:py-3.5 md:min-h-[364px]">
      <div className="mb-2.5 flex items-center gap-2.5">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <Eye className="h-4 w-4" />
        </span>
        <h3 className="truncate text-[17px] font-semibold leading-[1.25] text-[#0F172A]">
          {content.title}
        </h3>
      </div>

      <div
        className={`grid flex-1 grid-cols-1 items-stretch lg:grid-cols-12 ${
          isRevisedOp ? 'gap-4' : 'gap-5'
        }`}
      >
        {/* Area utama kiri (~60%) */}
        <div
          className={`flex w-full min-w-0 flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 lg:col-span-7 ${
            isRevisedOp ? 'gap-1.5 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-2.5 py-2.5 sm:px-3.5 sm:py-3'
          }`}
        >
          {(activeSubtopic === 'penjumlahan' || activeSubtopic === 'pengurangan') && (() => {
            const isAdd = activeSubtopic === 'penjumlahan';
            const left = isAdd ? ADD_A : SUB_A;
            const right = isAdd ? ADD_B : SUB_B;
            const resultDisplay: (string | number)[][] = left.map((row, rIdx) =>
              row.map((val, cIdx) =>
                isCellFilled(rIdx, cIdx)
                  ? isAdd
                    ? val + right[rIdx][cIdx]
                    : val - right[rIdx][cIdx]
                  : '?'
              )
            );
            const r = selectedCell.row;
            const c = selectedCell.col;
            const opSign = isAdd ? '+' : '−';
            const computedVal = isAdd ? left[r][c] + right[r][c] : left[r][c] - right[r][c];
            const isCellHighlighted = currentSimpleFrame.phase !== 'intro';
            const currentCellDone = isCellFilled(r, c);

            return (
              <>
                <div className="flex w-full flex-1 flex-wrap items-center justify-center gap-3 sm:gap-5">
                  <MatrixBracket
                    data={left}
                    label="Matriks A"
                    highlightCell={isCellHighlighted ? selectedCell : null}
                    highlightColor="blue"
                    onCellClick={handleCellSelect}
                  />
                  <span className="text-[22px] font-bold text-[#475569]">{opSign}</span>
                  <MatrixBracket
                    data={right}
                    label="Matriks B"
                    highlightCell={isCellHighlighted ? selectedCell : null}
                    highlightColor="blue"
                    onCellClick={handleCellSelect}
                  />
                  <span className="text-[22px] font-bold text-[#475569]">=</span>
                  <MatrixBracket
                    data={resultDisplay}
                    label="Hasil"
                    highlightCell={isCellHighlighted ? selectedCell : null}
                    highlightColor="blue"
                    onCellClick={handleCellSelect}
                  />
                </div>

                <div className="flex flex-col items-center gap-0.5 text-center">
                  <p className="text-[15px] text-[#475569]">
                    Klik sel untuk melihat pasangannya
                  </p>
                  <p className="tabular-nums text-[15px] font-semibold text-[#0F172A]">
                    Baris {r + 1}, Kolom {c + 1}:{' '}
                    <span className="text-blue-700">
                      {left[r][c]} {opSign} {right[r][c]} = {currentCellDone ? computedVal : '?'}
                    </span>
                  </p>
                </div>
              </>
            );
          })()}

          {activeSubtopic === 'skalar' && (() => {
            const scalarResultDisplay = SCALAR_BASE.map((row, rIdx) =>
              row.map((val, cIdx) =>
                isCellFilled(rIdx, cIdx) ? formatDecimalId(scalarK * val) : '?'
              )
            );
            const isCellHighlighted = currentSimpleFrame.phase !== 'intro';

            return (
              <>
                <div className="flex w-full flex-wrap items-center justify-center gap-2">
                  <span className="text-[15px] font-medium text-[#475569] min-[1100px]:text-[14px]">
                    Pilih skalar k:
                  </span>
                  {[2, 3, -1, 0.5].map((kVal) => (
                    <button
                      key={kVal}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setScalarK(kVal);
                        setSimpleFrameIdx(0);
                      }}
                      className={`tabular-nums min-h-[44px] min-w-[44px] rounded-lg border px-3 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[32px] min-[1100px]:min-h-[32px] min-[1100px]:min-w-0 ${
                        scalarK === kVal
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      {formatDecimalId(kVal)}
                    </button>
                  ))}
                </div>

                <div className="w-full flex-1 overflow-x-auto py-1">
                  <div className="mx-auto flex w-fit flex-nowrap items-center gap-3 sm:gap-5">
                    <div className="inline-flex flex-col items-center gap-1">
                      <span className="text-[15px] font-semibold leading-tight text-[#475569] min-[1100px]:text-[13px]">
                        Skalar k
                      </span>
                      <span
                        className={`tabular-nums flex h-[44px] min-w-[44px] items-center justify-center rounded-xl border px-3 text-[19px] font-bold leading-none transition-colors ${
                          isCellHighlighted
                            ? 'border-blue-700 bg-blue-600 text-white'
                            : 'border-blue-200 bg-blue-50 text-blue-700'
                        }`}
                      >
                        {formatDecimalId(scalarK)}
                      </span>
                    </div>
                    <span className="mt-4 text-[20px] font-bold text-[#475569]">×</span>
                    <MatrixBracket
                      data={SCALAR_BASE.map((row) => row.map(formatDecimalId))}
                      label="Matriks A"
                      size="visual44"
                      highlightCell={isCellHighlighted ? selectedCell : null}
                      highlightColor="blue"
                      onCellClick={handleCellSelect}
                    />
                    <span className="mt-4 text-[20px] font-bold text-[#475569]">=</span>
                    <MatrixBracket
                      data={scalarResultDisplay}
                      label="Hasil"
                      size="visual44"
                      highlightCell={isCellHighlighted ? selectedCell : null}
                      highlightColor="blue"
                      onCellClick={handleCellSelect}
                    />
                  </div>
                </div>

                <p className="tabular-nums text-center text-[15px] text-[#475569]">
                  Klik sel untuk melihat pasangannya:{' '}
                  <span className="font-semibold text-[#0F172A]">
                    {formatDecimalId(scalarK)} ×{' '}
                    {selectedScalarVal < 0
                      ? `(${formatDecimalId(selectedScalarVal)})`
                      : formatDecimalId(selectedScalarVal)}{' '}
                    ={' '}
                    <span className="text-blue-700">
                      {scalarCurrentFilled ? formatDecimalId(selectedScalarRes) : '?'}
                    </span>
                  </span>
                </p>
              </>
            );
          })()}

          {activeSubtopic === 'perkalian' && (
            <>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[15px] font-semibold leading-tight min-[1100px]:text-[13px]">
                <span className="inline-flex items-center gap-1.5 text-blue-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <span>Biru = baris A</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#B45309]">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  <span>Oranye = kolom B</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#047857]">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  <span>Hijau = sel hasil</span>
                </span>
              </div>

              <div className="w-full flex-1 overflow-x-auto py-1">
                <div className="mx-auto flex w-fit flex-nowrap items-center gap-2 sm:gap-3">
                  <MatrixBracket
                    data={MUL_A}
                    label="Matriks A (2×3)"
                    size="visual44"
                    highlightRow={currentFrame.targetRow}
                    focusCell={
                      currentFrame.pairIndex !== null
                        ? { row: currentFrame.targetRow, col: currentFrame.pairIndex }
                        : null
                    }
                  />
                  <span className="mt-4 text-[18px] font-bold text-[#475569]">×</span>
                  <MatrixBracket
                    data={MUL_B}
                    label="Matriks B (3×2)"
                    size="visual44"
                    highlightCol={currentFrame.targetCol}
                    focusCell={
                      currentFrame.pairIndex !== null
                        ? { row: currentFrame.pairIndex, col: currentFrame.targetCol }
                        : null
                    }
                  />
                  <span className="mt-4 text-[18px] font-bold text-[#475569]">=</span>
                  <MatrixBracket
                    data={mulResultDisplay}
                    label="Hasil C (2×2)"
                    size="visual44"
                    highlightCell={{
                      row: currentFrame.targetRow,
                      col: currentFrame.targetCol,
                    }}
                    highlightColor="emerald"
                    onCellClick={(r, c) => {
                      setIsPlaying(false);
                      setMulHasStepped(true);
                      const targetIdx = MUL_FRAMES.findIndex(
                        (f) => f.targetRow === r && f.targetCol === c && f.pairIndex === null
                      );
                      if (targetIdx !== -1) setFrameIdx(targetIdx);
                    }}
                  />
                </div>
              </div>

              <div className="flex w-full flex-col items-center gap-1 text-center">
                <p className="text-[15px] leading-tight text-[#475569] min-[1100px]:text-[14px]">
                  Klik sel untuk melihat pasangannya — C
                  <sub>
                    {currentFrame.targetRow + 1},{currentFrame.targetCol + 1}
                  </sub>{' '}
                  (Baris {currentFrame.targetRow + 1} A × Kolom {currentFrame.targetCol + 1} B)
                </p>
                <div className="w-full overflow-x-auto pb-0.5">
                  <div className="tabular-nums mx-auto flex w-fit flex-nowrap items-center gap-1 text-[15px] font-semibold min-[1100px]:text-[14px]">
                    {[0, 1, 2].map((p) => {
                      const aVal = MUL_A[currentFrame.targetRow][p];
                      const bVal = MUL_B[p][currentFrame.targetCol];
                      const active = currentFrame.pairIndex === p;
                      const done =
                        currentFrame.pairIndex === null || currentFrame.pairIndex > p;

                      return (
                        <span key={p} className="inline-flex shrink-0 items-center gap-1">
                          <span
                            className={`whitespace-nowrap rounded-lg border px-2 py-0.5 transition-colors ${
                              active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : done
                                ? 'border-blue-200 bg-blue-50 text-blue-900'
                                : 'border-slate-200 bg-white text-slate-400'
                            }`}
                          >
                            {aVal} × {bVal}
                          </span>
                          {p < 2 && <span className="text-slate-400">+</span>}
                        </span>
                      );
                    })}
                    <span className="shrink-0 text-[#475569]">=</span>
                    <span
                      className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-0.5 ${
                        currentFrame.pairIndex === null
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-[#475569]'
                      }`}
                    >
                      {currentFrame.pairIndex === null
                        ? computeMulCell(currentFrame.targetRow, currentFrame.targetCol)
                        : '?'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Tombol kontrol di bawah matriks: Putar, Putar ulang, Langkah berikutnya */}
          <div className="flex w-full flex-wrap items-center justify-center gap-2 pt-0.5 sm:flex-nowrap">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-[15px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[36px] min-[1100px]:min-h-[36px]"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[36px] min-[1100px]:min-h-[36px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Putar ulang</span>
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-600 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[36px] min-[1100px]:min-h-[36px]"
            >
              <SkipForward className="h-4 w-4" />
              <span>Langkah berikutnya</span>
            </button>
          </div>
        </div>

        {/* Panel kanan (~40%): tiga langkah bernomor ringkas */}
        <ol
          className={`flex flex-col lg:col-span-5 ${
            isRevisedOp ? 'justify-start gap-2' : 'justify-center gap-2.5'
          }`}
        >
          {content.infographicSteps.map((step, i) => {
            const isActiveStep = activeRightStep === i;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    if (activeSubtopic === 'perkalian') {
                      if (i === 0) {
                        setMulHasStepped(false);
                        setFrameIdx(0);
                      } else if (i === 1) {
                        setMulHasStepped(true);
                        if (currentFrame.pairIndex === null) {
                          setFrameIdx(0);
                        }
                      } else {
                        setMulHasStepped(true);
                        const doneIdx = MUL_FRAMES.findIndex(
                          (f) =>
                            f.targetRow === currentFrame.targetRow &&
                            f.targetCol === currentFrame.targetCol &&
                            f.pairIndex === null
                        );
                        if (doneIdx !== -1) setFrameIdx(doneIdx);
                      }
                    } else if (i === 0) {
                      setSimpleFrameIdx(0);
                    } else if (i === 1) {
                      setSimpleFrameIdx(currentSimpleFrame.cellIdx * 2 + 1);
                    } else {
                      setSimpleFrameIdx(currentSimpleFrame.cellIdx * 2 + 2);
                    }
                  }}
                  className={`flex min-h-[44px] w-full items-start gap-3 rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isRevisedOp ? 'p-3' : 'p-3.5'
                  } ${
                    isActiveStep
                      ? 'border-blue-500 bg-blue-50 text-[#0F172A]'
                      : 'border-slate-200 bg-slate-50 text-[#475569] hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                      isActiveStep
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-[#475569]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-[1.5]">{step}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
