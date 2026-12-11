import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, GripVertical, Hand, RotateCcw, XCircle } from 'lucide-react';
import { KINESTHETIC_QUIZ_DATA } from '../../data/matrixMaterialData';
import { MatrixOpId } from '../../types';
import { MatrixBracket } from '../MatrixBracket';

interface KinestetikTabProps {
  activeSubtopic: MatrixOpId;
}

const DRAG_ADD_LEFT = [
  [5, 2],
  [4, 8],
];
const DRAG_ADD_RIGHT = [
  [3, 7],
  [1, 2],
];
const DRAG_ADD_TARGET = [8, 9, 5, 10];
const DRAG_ADD_BANK = [5, 10, 8, 9, 7, 12];

const DRAG_SUB_LEFT = [
  [10, 7],
  [9, 6],
];
const DRAG_SUB_RIGHT = [
  [4, 2],
  [5, 1],
];
const DRAG_SUB_TARGET = [6, 5, 4, 5];
const DRAG_SUB_BANK = [4, 6, 5, 5, 8, 3];

const DRAG_SCALAR_K = 3;
const DRAG_SCALAR_MAT = [
  [2, 4],
  [-1, 5],
];
const DRAG_SCALAR_TARGET = [6, 12, -3, 15];
const DRAG_SCALAR_BANK = [15, -3, 6, 12, 9, 5];

const FILL_MUL_A = [
  [2, 1],
  [3, 4],
];
const FILL_MUL_B = [
  [5, 2],
  [1, 3],
];
const FILL_MUL_EXPECTED = [11, 7, 19, 18];

const PRACTICE_TITLES: Record<MatrixOpId, string> = {
  penjumlahan: 'Simulasi penjumlahan matriks',
  pengurangan: 'Simulasi pengurangan matriks',
  skalar: 'Simulasi perkalian skalar',
  perkalian: 'Simulasi perkalian matriks',
};

interface TouchDragState {
  value: number;
  x: number;
  y: number;
}

export function KinestetikTab({ activeSubtopic }: KinestetikTabProps) {
  const [mode, setMode] = useState<'praktik' | 'kuis'>('praktik');
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [dragChecked, setDragChecked] = useState<boolean>(false);
  const [mulInputs, setMulInputs] = useState<string[]>(['', '', '', '']);
  const [mulChecked, setMulChecked] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [touchDrag, setTouchDrag] = useState<TouchDragState | null>(null);
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState<number | null>(null);

  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const touchSessionRef = useRef<{
    value: number;
    startX: number;
    startY: number;
    dragging: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  useEffect(() => {
    setSlots([null, null, null, null]);
    setSelectedTile(null);
    setDragChecked(false);
    setMulInputs(['', '', '', '']);
    setMulChecked(false);
    setMode('praktik');
    setTouchDrag(null);
    setHoveredSlotIdx(null);
    touchSessionRef.current = null;
  }, [activeSubtopic]);

  const resetDrag = () => {
    setSlots([null, null, null, null]);
    setSelectedTile(null);
    setDragChecked(false);
    setTouchDrag(null);
    setHoveredSlotIdx(null);
  };

  const handleDropToSlot = (slotIdx: number, val: number) => {
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = val;
      return next;
    });
    setSelectedTile(null);
    setDragChecked(false);
  };

  const findSlotAtPoint = (x: number, y: number): number | null => {
    for (let i = 0; i < slotRefs.current.length; i += 1) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const pad = 8;
      if (
        x >= rect.left - pad &&
        x <= rect.right + pad &&
        y >= rect.top - pad &&
        y <= rect.bottom + pad
      ) {
        return i;
      }
    }
    return null;
  };

  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      const session = touchSessionRef.current;
      if (!session || e.touches.length === 0) return;
      const touch = e.touches[0];
      const dx = touch.clientX - session.startX;
      const dy = touch.clientY - session.startY;
      if (!session.dragging && Math.hypot(dx, dy) >= 8) {
        session.dragging = true;
        setSelectedTile(session.value);
      }
      if (session.dragging) {
        e.preventDefault();
        setTouchDrag({ value: session.value, x: touch.clientX, y: touch.clientY });
        setHoveredSlotIdx(findSlotAtPoint(touch.clientX, touch.clientY));
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const session = touchSessionRef.current;
      if (!session) return;
      if (session.dragging) {
        suppressNextClickRef.current = true;
        const touch = e.changedTouches[0];
        const targetIdx = touch ? findSlotAtPoint(touch.clientX, touch.clientY) : null;
        if (targetIdx !== null) {
          handleDropToSlot(targetIdx, session.value);
        }
      }
      touchSessionRef.current = null;
      setTouchDrag(null);
      setHoveredSlotIdx(null);
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);
    return () => {
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, []);

  const dragConfig =
    activeSubtopic === 'penjumlahan'
      ? {
          bank: DRAG_ADD_BANK,
          expected: DRAG_ADD_TARGET,
          leftVisual: (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <MatrixBracket data={DRAG_ADD_LEFT} label="A" cellColorMode="blue" compact />
              <span className="text-[18px] font-bold text-[#475569]">+</span>
              <MatrixBracket data={DRAG_ADD_RIGHT} label="B" cellColorMode="orange" compact />
            </div>
          ),
        }
      : activeSubtopic === 'pengurangan'
      ? {
          bank: DRAG_SUB_BANK,
          expected: DRAG_SUB_TARGET,
          leftVisual: (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <MatrixBracket data={DRAG_SUB_LEFT} label="A" cellColorMode="blue" compact />
              <span className="text-[18px] font-bold text-[#475569]">−</span>
              <MatrixBracket data={DRAG_SUB_RIGHT} label="B" cellColorMode="orange" compact />
            </div>
          ),
        }
      : {
          bank: DRAG_SCALAR_BANK,
          expected: DRAG_SCALAR_TARGET,
          leftVisual: (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="tabular-nums rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-[18px] font-bold text-blue-700">
                {DRAG_SCALAR_K}
              </span>
              <span className="text-[18px] font-bold text-[#475569]">×</span>
              <MatrixBracket data={DRAG_SCALAR_MAT} label="A" cellColorMode="blue" compact />
            </div>
          ),
        };

  const dragAllCorrect = slots.every((v, idx) => v === dragConfig.expected[idx]);
  const mulAllCorrect = mulInputs.every(
    (v, i) => v.trim() !== '' && Number(v) === FILL_MUL_EXPECTED[i]
  );

  const instructions =
    activeSubtopic === 'perkalian'
      ? [
          'Kalikan setiap baris Matriks A dengan kolom Matriks B yang sesuai.',
          'Isi keempat kotak hasil A × B dengan angka yang tepat.',
          'Tekan tombol Periksa jawaban untuk melihat hasilnya.',
        ]
      : [
          'Amati operasi matriks di sebelah kiri.',
          'Seret atau klik angka dari bank angka ke kotak hasil yang sesuai.',
          'Tekan tombol Periksa susunan untuk mengecek jawabanmu.',
        ];

  return (
    <section className="flex w-full flex-col justify-between rounded-2xl border border-slate-200 border-l-4 border-l-[#047857] bg-white px-3 py-3 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:px-5 sm:py-3.5 md:min-h-[364px]">
      {touchDrag && (
        <div
          aria-hidden="true"
          style={{ left: `${touchDrag.x}px`, top: `${touchDrag.y}px` }}
          className="tabular-nums pointer-events-none fixed z-50 flex h-11 min-w-[48px] -translate-x-1/2 -translate-y-12 items-center justify-center rounded-xl border-2 border-blue-700 bg-blue-600 px-3 text-[16px] font-bold text-white shadow-lg"
        >
          {touchDrag.value}
        </div>
      )}

      {/* Header kartu dengan judul 17px di kiri dan kontrol segmen di kanan atas */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857]">
            <Hand className="h-4 w-4" />
          </span>
          <h3 className="truncate text-[17px] font-semibold leading-[1.25] text-[#0F172A]">
            {mode === 'praktik' ? PRACTICE_TITLES[activeSubtopic] : 'Kuis permainan singkat'}
          </h3>
        </div>

        <div className="max-w-full overflow-x-auto pb-0.5 sm:overflow-visible sm:pb-0">
          <div
            role="tablist"
            aria-label="Pilih aktivitas kinestetik"
            className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'praktik'}
              onClick={() => setMode('praktik')}
              className={`min-h-[44px] whitespace-nowrap rounded-lg px-3 py-1 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] min-[1100px]:text-[14px] ${
                mode === 'praktik'
                  ? 'bg-blue-600 text-white'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              Simulasi praktik
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'kuis'}
              onClick={() => setMode('kuis')}
              className={`min-h-[44px] whitespace-nowrap rounded-lg px-3 py-1 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] min-[1100px]:text-[14px] ${
                mode === 'kuis'
                  ? 'bg-blue-600 text-white'
                  : 'text-[#475569] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              Kuis permainan singkat
            </button>
          </div>
        </div>
      </div>

      {mode === 'praktik' ? (
        <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          {/* Area simulasi kiri (~60%) */}
          <div className="flex w-full min-w-0 flex-col items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 px-2.5 py-2.5 sm:px-3.5 lg:col-span-7">
            {activeSubtopic !== 'perkalian' ? (
              <>
                <div className="flex w-full flex-wrap items-center justify-center gap-3 py-0.5 sm:gap-4">
                  {dragConfig.leftVisual}
                  <span className="text-[18px] font-bold text-[#475569]">=</span>

                  <div className="inline-flex flex-col items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[#047857] min-[1100px]:text-[14px]">
                      Seret atau ketuk angka
                    </span>
                    <div className="matrix-brackets inline-block text-[#0F172A]">
                      <div className="grid grid-cols-2 gap-1.5">
                        {slots.map((val, idx) => {
                          const isCorrect = dragChecked && val === dragConfig.expected[idx];
                          const isWrong = dragChecked && val !== dragConfig.expected[idx];
                          const isHovered = hoveredSlotIdx === idx;
                          return (
                            <div
                              key={idx}
                              ref={(el) => {
                                slotRefs.current[idx] = el;
                              }}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                const raw = e.dataTransfer.getData('text/plain');
                                if (raw !== '') handleDropToSlot(idx, Number(raw));
                              }}
                              onClick={() => {
                                if (selectedTile !== null) {
                                  handleDropToSlot(idx, selectedTile);
                                } else if (val !== null) {
                                  setSlots((prev) => {
                                    const next = [...prev];
                                    next[idx] = null;
                                    return next;
                                  });
                                  setDragChecked(false);
                                }
                              }}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && selectedTile !== null) {
                                  handleDropToSlot(idx, selectedTile);
                                }
                              }}
                              className={`tabular-nums flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed text-[15px] font-bold transition-all min-[1100px]:h-10 min-[1100px]:w-12 ${
                                isHovered
                                  ? 'scale-105 border-blue-600 bg-blue-100 text-blue-900'
                                  : isCorrect
                                  ? 'border-emerald-600 bg-[#ECFDF5] text-[#047857]'
                                  : isWrong
                                  ? 'border-rose-500 bg-rose-50 text-rose-800'
                                  : val !== null
                                  ? 'border-blue-400 bg-blue-50 text-blue-900'
                                  : selectedTile !== null
                                  ? 'border-blue-400 bg-blue-50/70 text-blue-700'
                                  : 'border-slate-300 bg-white text-slate-400'
                              }`}
                            >
                              {val !== null ? val : '?'}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <span className="mr-1 text-[15px] font-medium text-[#475569]">
                    Bank angka:
                  </span>
                  {dragConfig.bank.map((num, idx) => {
                    const active = selectedTile === num;
                    return (
                      <button
                        key={`${num}-${idx}`}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', String(num));
                          setSelectedTile(num);
                        }}
                        onTouchStart={(e) => {
                          if (e.touches.length === 0) return;
                          const t = e.touches[0];
                          touchSessionRef.current = {
                            value: num,
                            startX: t.clientX,
                            startY: t.clientY,
                            dragging: false,
                          };
                        }}
                        onClick={() => {
                          if (suppressNextClickRef.current) {
                            suppressNextClickRef.current = false;
                            return;
                          }
                          setSelectedTile((prev) => (prev === num ? null : num));
                        }}
                        className={`tabular-nums inline-flex min-h-[44px] min-w-[44px] touch-none select-none items-center justify-center gap-1 rounded-lg border px-2.5 py-1 text-[15px] font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[36px] min-[1100px]:min-w-0 ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-[#0F172A] hover:border-blue-300 hover:bg-blue-50'
                        }`}
                      >
                        <GripVertical className="h-3.5 w-3.5 opacity-60" />
                        <span>{num}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDragChecked(true)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[42px]"
                  >
                    Periksa susunan
                  </button>
                  <button
                    type="button"
                    onClick={resetDrag}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[42px]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex w-full flex-wrap items-center justify-center gap-3 py-0.5 sm:gap-4">
                  <MatrixBracket data={FILL_MUL_A} label="Matriks A" cellColorMode="blue" compact />
                  <span className="text-[18px] font-bold text-[#475569]">×</span>
                  <MatrixBracket data={FILL_MUL_B} label="Matriks B" cellColorMode="orange" compact />
                  <span className="text-[18px] font-bold text-[#475569]">=</span>

                  <div className="inline-flex flex-col items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[#047857] min-[1100px]:text-[14px]">
                      Isi hasil A × B
                    </span>
                    <div className="matrix-brackets inline-block text-[#0F172A]">
                      <div className="grid grid-cols-2 gap-1.5">
                        {mulInputs.map((val, idx) => {
                          const parsed = Number(val);
                          const isCorrect =
                            mulChecked && val.trim() !== '' && parsed === FILL_MUL_EXPECTED[idx];
                          const isWrong = mulChecked && !isCorrect;

                          return (
                            <input
                              key={idx}
                              type="text"
                              inputMode="decimal"
                              aria-label={`Sel hasil ${idx + 1}`}
                              value={val}
                              onFocus={(e) => {
                                const el = e.currentTarget;
                                window.setTimeout(() => {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }, 180);
                              }}
                              onChange={(e) => {
                                const next = [...mulInputs];
                                next[idx] = e.target.value;
                                setMulInputs(next);
                                setMulChecked(false);
                              }}
                              placeholder="?"
                              className={`tabular-nums h-12 w-14 rounded-xl border text-center text-[16px] font-bold focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-11 min-[1100px]:text-[15px] ${
                                isCorrect
                                  ? 'border-emerald-600 bg-[#ECFDF5] text-[#047857]'
                                  : isWrong
                                  ? 'border-rose-500 bg-rose-50 text-rose-900'
                                  : 'border-slate-300 bg-white text-[#0F172A]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMulChecked(true)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[42px]"
                  >
                    Periksa jawaban
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMulInputs(['', '', '', '']);
                      setMulChecked(false);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[42px]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Panel kanan (~40%): Cara mencoba + kotak umpan balik bertinggi tetap */}
          <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <h4 className="text-[15px] font-semibold text-[#047857] min-[1100px]:text-[14px]">
                Cara mencoba
              </h4>
              <ol className="mt-2 space-y-1.5">
                {instructions.map((text, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[15px] leading-[1.5] text-[#1E293B]">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[12px] font-bold text-[#047857]">
                      {idx + 1}
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Kotak umpan balik bertinggi tetap agar layout tidak bergeser */}
            <div
              className={`flex min-h-[82px] items-center gap-2.5 rounded-xl border p-3.5 text-[15px] leading-[1.45] transition-colors ${
                activeSubtopic !== 'perkalian'
                  ? !dragChecked
                    ? 'border-slate-200 bg-slate-50 text-[#64748B]'
                    : dragAllCorrect
                    ? 'border-emerald-200 bg-[#ECFDF5] font-semibold text-[#047857]'
                    : 'border-rose-200 bg-rose-50 font-semibold text-rose-700'
                  : !mulChecked
                  ? 'border-slate-200 bg-slate-50 text-[#64748B]'
                  : mulAllCorrect
                  ? 'border-emerald-200 bg-[#ECFDF5] font-semibold text-[#047857]'
                  : 'border-rose-200 bg-rose-50 font-semibold text-rose-700'
              }`}
            >
              {activeSubtopic !== 'perkalian' ? (
                !dragChecked ? (
                  <span>Hasil pemeriksaan akan tampil di sini.</span>
                ) : dragAllCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>Tepat! Semua posisi hasil sudah benar.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 shrink-0" />
                    <span>Masih keliru, coba lagi.</span>
                  </>
                )
              ) : !mulChecked ? (
                <span>Hasil pemeriksaan akan tampil di sini.</span>
              ) : mulAllCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Mantap! (2×5+1×1=11), (2×2+1×3=7), (3×5+4×1=19), (3×2+4×3=18).</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 shrink-0" />
                  <span>Belum tepat semua. Baris 1 [2, 1] × Kolom 1 [5, 1] = 2×5 + 1×1 = 11.</span>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 gap-3.5 md:grid-cols-3">
          {KINESTHETIC_QUIZ_DATA.map((q) => {
            const chosen = quizAnswers[q.id];
            const answered = chosen !== undefined;
            const correct = chosen === q.answerIndex;

            return (
              <div
                key={q.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div>
                  <p className="text-[15px] font-semibold leading-[1.45] text-[#0F172A]">
                    {q.id}. {q.question}
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {q.options.map((opt, idx) => {
                      const isPicked = chosen === idx;
                      const isRightOpt = idx === q.answerIndex;

                      let btnStyle =
                        'border-slate-200 bg-white text-[#1E293B] hover:border-blue-300 hover:bg-blue-50';
                      if (answered && isPicked && isRightOpt) {
                        btnStyle = 'border-emerald-600 bg-[#ECFDF5] text-[#047857]';
                      } else if (answered && isPicked && !isRightOpt) {
                        btnStyle = 'border-rose-500 bg-rose-50 text-rose-800';
                      } else if (answered && isRightOpt) {
                        btnStyle = 'border-emerald-400 bg-[#ECFDF5] text-[#047857]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`min-h-[44px] w-full rounded-lg border px-3 py-1.5 text-left text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[36px] ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2.5 min-h-[42px] text-[15px] leading-[1.4] min-[1100px]:text-[14px]">
                  {answered ? (
                    <p
                      className={`font-semibold ${
                        correct ? 'text-[#047857]' : 'text-rose-700'
                      }`}
                    >
                      {q.feedback}
                    </p>
                  ) : (
                    <p className="text-[#64748B]">Pilih satu jawaban.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
