import {
  CheckCircle2,
  Compass,
  Crown,
  Layers,
  Lock,
  SearchCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { formatIndoNumber } from '../../data/exercisesData';
import { GeneratedMission } from '../../types';

export interface BoxVisualTheme {
  accentHex: string;
  lidHex: string;
  bodyHex: string;
  trimHex: string;
  glowHex: string;
  cardBorder: string;
  cardBg: string;
  badgeClass: string;
  ringClass: string;
  iconBg: string;
  label: string;
}

export const MISSION_BOX_THEMES: Record<1 | 2 | 3 | 4 | 5, BoxVisualTheme> = {
  1: {
    accentHex: '#2563EB',
    lidHex: '#3B82F6',
    bodyHex: '#1D4ED8',
    trimHex: '#BFDBFE',
    glowHex: '#93C5FD',
    cardBorder: 'border-blue-300',
    cardBg: 'bg-blue-50/75',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    ringClass: 'ring-blue-400/80',
    iconBg: 'bg-blue-600 text-white',
    label: 'Kotak Biru',
  },
  2: {
    accentHex: '#D97706',
    lidHex: '#F59E0B',
    bodyHex: '#B45309',
    trimHex: '#FDE68A',
    glowHex: '#FCD34D',
    cardBorder: 'border-amber-300',
    cardBg: 'bg-amber-50/80',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    ringClass: 'ring-amber-400/80',
    iconBg: 'bg-amber-600 text-white',
    label: 'Kotak Emas',
  },
  3: {
    accentHex: '#7C3AED',
    lidHex: '#8B5CF6',
    bodyHex: '#6D28D9',
    trimHex: '#DDD6FE',
    glowHex: '#C4B5FD',
    cardBorder: 'border-violet-300',
    cardBg: 'bg-violet-50/75',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200',
    ringClass: 'ring-violet-400/80',
    iconBg: 'bg-violet-600 text-white',
    label: 'Kotak Ungu',
  },
  4: {
    accentHex: '#E11D48',
    lidHex: '#F43F5E',
    bodyHex: '#BE123C',
    trimHex: '#FECDD3',
    glowHex: '#FDA4AF',
    cardBorder: 'border-rose-300',
    cardBg: 'bg-rose-50/75',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    ringClass: 'ring-rose-400/80',
    iconBg: 'bg-rose-600 text-white',
    label: 'Kotak Delima',
  },
  5: {
    accentHex: '#059669',
    lidHex: '#10B981',
    bodyHex: '#047857',
    trimHex: '#A7F3D0',
    glowHex: '#6EE7B7',
    cardBorder: 'border-emerald-300',
    cardBg: 'bg-emerald-50/80',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    ringClass: 'ring-emerald-400/80',
    iconBg: 'bg-emerald-600 text-white',
    label: 'Kotak Zamrud',
  },
};

function renderBoxIcon(soalNumber: 1 | 2 | 3 | 4 | 5, className: string) {
  switch (soalNumber) {
    case 1:
      return <Compass className={className} aria-hidden="true" />;
    case 2:
      return <Layers className={className} aria-hidden="true" />;
    case 3:
      return <Sparkles className={className} aria-hidden="true" />;
    case 4:
      return <SearchCheck className={className} aria-hidden="true" />;
    case 5:
      return <Crown className={className} aria-hidden="true" />;
  }
}

interface MagicBoxGraphicProps {
  missionNumber: 1 | 2 | 3 | 4 | 5;
  isLocked: boolean;
  isOpened: boolean;
  isCompleted: boolean;
  isOpeningNow: boolean;
}

export function MagicBoxGraphic({
  missionNumber,
  isLocked,
  isOpened,
  isCompleted,
  isOpeningNow,
}: MagicBoxGraphicProps) {
  const theme = MISSION_BOX_THEMES[missionNumber];
  const lidColor = isLocked ? '#94A3B8' : theme.lidHex;
  const bodyColor = isLocked ? '#64748B' : theme.bodyHex;
  const trimColor = isLocked ? '#E2E8F0' : theme.trimHex;
  const glowColor = theme.glowHex;

  return (
    <div
      className={`relative mx-auto flex h-[90px] w-[96px] items-center justify-center ${
        isOpeningNow ? 'animate-magic-wobble' : ''
      }`}
    >
      {(isOpeningNow || (!isLocked && !isCompleted)) && (
        <div
          className={`pointer-events-none absolute inset-0 rounded-full blur-md ${
            isOpeningNow ? 'animate-magic-glow' : 'opacity-35'
          }`}
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
          }}
          aria-hidden="true"
        />
      )}

      <svg viewBox="0 0 100 92" className="relative z-10 h-full w-full" aria-hidden="true">
        {isOpeningNow && (
          <g className="animate-magic-ray">
            <polygon points="50,36 28,6 72,6" fill={glowColor} opacity="0.6" />
            <circle cx="34" cy="18" r="2.8" fill="#FEF08A" />
            <circle cx="67" cy="15" r="2.4" fill="#FFFFFF" />
            <circle cx="50" cy="10" r="3" fill="#FDE047" />
          </g>
        )}

        <ellipse cx="50" cy="83" rx="30" ry="5" fill="#0F172A" opacity="0.12" />

        <rect
          x="20"
          y="40"
          width="60"
          height="40"
          rx="9"
          fill={bodyColor}
          stroke={isLocked ? '#475569' : theme.accentHex}
          strokeWidth="2"
        />
        <rect x="45" y="40" width="10" height="40" fill={trimColor} opacity="0.92" />

        <circle cx="50" cy="60" r="12" fill="#FFFFFF" stroke={bodyColor} strokeWidth="2" />
        {isCompleted ? (
          <path
            d="M44 60.5 L48.5 64.5 L57 55.5"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <text
            x="50"
            y="64.5"
            textAnchor="middle"
            fontSize="14"
            fontWeight="800"
            fill={isLocked ? '#475569' : theme.accentHex}
          >
            {isOpened ? '!' : '?'}
          </text>
        )}

        <g className={isOpeningNow ? 'animate-magic-lid' : isOpened ? '-translate-y-2 -rotate-12' : ''}>
          <rect
            x="16"
            y="27"
            width="68"
            height="16"
            rx="7"
            fill={lidColor}
            stroke={isLocked ? '#475569' : theme.accentHex}
            strokeWidth="2"
          />
          <rect x="44" y="27" width="12" height="16" fill={trimColor} opacity="0.95" />
          <path
            d="M50 27 C42 18, 35 23, 44 27 M50 27 C58 18, 65 23, 56 27"
            fill="none"
            stroke={trimColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

interface MagicBoxTrailProps {
  missions: GeneratedMission[];
  activeIndex: number;
  highestUnlockedIndex: number;
  openedByMission: Record<number, boolean>;
  completedByMission: Record<number, boolean>;
  openingMissionNum: number | null;
  justUnlockedNum: number | null;
  missionScores: Record<number, number>;
  onSelectOrOpenBox: (index: number) => void;
}

export function MagicBoxTrail({
  missions,
  highestUnlockedIndex,
  openedByMission,
  completedByMission,
  openingMissionNum,
  justUnlockedNum,
  missionScores,
  onSelectOrOpenBox,
}: MagicBoxTrailProps) {
  return (
    <section
      aria-label="Daftar Kotak Soal 1 sampai 5"
      className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)] sm:p-6"
    >
      <div className="relative grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
        {missions.map((soal, idx) => {
          const sNum = soal.missionNumber;
          const theme = MISSION_BOX_THEMES[sNum];
          const isLocked = idx > highestUnlockedIndex;
          const isOpened = Boolean(openedByMission[sNum]);
          const isCompleted = Boolean(completedByMission[sNum]);
          const isOpeningNow = openingMissionNum === sNum;
          const isJustUnlocked = justUnlockedNum === sNum;
          const isActiveBox = idx === highestUnlockedIndex && !isCompleted;

          const soalScore = missionScores[sNum] ?? 0;
          const maxSoalScore = soal.weightPerStage * 4;
          const pct = maxSoalScore > 0 ? (soalScore / maxSoalScore) * 100 : 0;
          const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
          const formattedScore = formatIndoNumber(soalScore);

          const statusLabel = isLocked
            ? 'Terkunci'
            : isOpeningNow
            ? 'Membuka...'
            : isCompleted
            ? `Selesai · ${formattedScore}/${maxSoalScore}`
            : isOpened
            ? 'Lanjutkan'
            : 'Ketuk untuk membuka';

          return (
            <div key={sNum} className="relative flex flex-col">
              {idx < missions.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none hidden md:block md:absolute md:top-1/2 md:-right-4 md:z-0 md:w-4 md:border-t-2 md:border-dashed ${
                    idx < highestUnlockedIndex ? 'border-blue-400' : 'border-slate-300'
                  }`}
                />
              )}

              <button
                type="button"
                disabled={isLocked || openingMissionNum !== null}
                onClick={() => onSelectOrOpenBox(idx)}
                aria-label={
                  isLocked
                    ? `Soal ${sNum} masih terkunci`
                    : isCompleted
                    ? `Soal ${sNum} selesai, skor ${formattedScore} dari ${maxSoalScore}. Tekan untuk meninjau.`
                    : isOpened
                    ? `Soal ${sNum}, ${soal.contextLabel}. Tekan untuk melanjutkan.`
                    : `Soal ${sNum}. Ketuk untuk membuka.`
                }
                className={`group relative z-10 flex h-full w-full flex-col items-center justify-between gap-2.5 rounded-2xl border px-3 py-4 text-center transition-all focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isJustUnlocked ? 'animate-box-unlock' : ''
                } ${
                  isLocked
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100/85 opacity-75'
                    : isActiveBox
                    ? `${theme.cardBorder} ${theme.cardBg} ring-2 ${theme.ringClass} shadow-md hover:-translate-y-0.5`
                    : isCompleted
                    ? 'border-emerald-300 bg-emerald-50/75 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm'
                    : `${theme.cardBorder} bg-white hover:-translate-y-0.5 hover:shadow-sm`
                }`}
              >
                {/* Nomor di kiri atas */}
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-[12px] font-bold ${
                      isLocked
                        ? 'bg-slate-200 text-slate-500'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : theme.iconBg
                    }`}
                  >
                    {sNum}
                  </span>

                  {isCompleted && (
                    <span
                      className="inline-flex items-center gap-0.5"
                      aria-label={`${stars} dari 3 bintang`}
                    >
                      {[1, 2, 3].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`h-3.5 w-3.5 ${
                            starIdx <= stars
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  )}
                </div>

                {/* Grafis kotak ajaib */}
                <div className="relative my-1 shrink-0">
                  <MagicBoxGraphic
                    missionNumber={sNum}
                    isLocked={isLocked}
                    isOpened={isOpened}
                    isCompleted={isCompleted}
                    isOpeningNow={isOpeningNow}
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-sm ${
                      isLocked
                        ? 'bg-slate-400 text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : theme.iconBg
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      renderBoxIcon(sNum, 'h-3.5 w-3.5')
                    )}
                  </span>
                </div>

                {/* Judul & Teks Pendamping */}
                <div className="w-full">
                  <p className="text-[14.5px] font-bold text-[#0F172A]">
                    Soal {sNum}
                  </p>
                  {isOpened && (
                    <p className="mt-0.5 truncate text-[12px] font-medium text-[#475569]">
                      {soal.contextLabel}
                    </p>
                  )}
                  <p
                    className={`mt-1 text-[12px] font-semibold ${
                      isLocked
                        ? 'text-[#64748B]'
                        : isCompleted
                        ? 'text-emerald-700'
                        : isOpened
                        ? 'text-blue-700'
                        : 'text-[#0F172A]'
                    }`}
                  >
                    {statusLabel}
                  </p>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
