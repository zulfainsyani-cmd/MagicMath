import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { STAGE_METADATA, formatIndoNumber } from '../../data/exercisesData';
import {
  ExerciseStageId,
  GeneratedMission,
  MissionProgressState,
  PageId,
  StageAnswerSnapshot,
} from '../../types';
import { MatrixBracket } from '../MatrixBracket';
import { MISSION_BOX_THEMES } from './MagicBoxTrail';

interface MissionResultsViewProps {
  missions: GeneratedMission[];
  progressByMission: Record<number, MissionProgressState>;
  onBackToTrail: () => void;
  onRetryAll: () => void;
  onNavigate: (page: PageId) => void;
}

const STAGE_MATERI_RECOMMENDATION: Record<
  ExerciseStageId,
  { tabLabel: string; tip: string }
> = {
  1: {
    tabLabel: 'tab Pengantar (Pemantik & Mengingat kembali)',
    tip: 'Latih kembali cara menyaring fakta inti cerita serta memilah informasi pengecoh',
  },
  2: {
    tabLabel: 'tab Penjumlahan, Pengurangan, dan Perkalian',
    tip: 'Pelajari lagi kapan operasi penjumlahan, pengurangan, skalar, atau perkalian matriks dipilih serta penyusunan ordonya',
  },
  3: {
    tabLabel: 'tab Penjumlahan, Pengurangan, Skalar, dan Perkalian',
    tip: 'Latih ketelitian menghitung elemen seletak dan hasil kali baris × kolom',
  },
  4: {
    tabLabel: 'tab Mengingat kembali & Perkalian',
    tip: 'Biasakan memeriksa kesesuaian ordo hasil dan menafsirkan angka ke kalimat keputusan',
  },
};

function formatMatrixCellsIndo(matrix: (string | number)[][]): (string | number)[][] {
  return matrix.map((row) =>
    row.map((val) => (typeof val === 'number' ? formatIndoNumber(val, 2) : val))
  );
}

export function buildCorrectStageSnapshot(
  mission: GeneratedMission,
  stage: ExerciseStageId,
  progress?: MissionProgressState
): StageAnswerSnapshot {
  if (stage === 1) {
    return {
      lines: [
        `Diketahui: ${mission.stage1.reviewDiketahui.join('; ')}`,
        `Ditanya: ${mission.stage1.reviewDitanya}`,
      ],
    };
  }
  if (stage === 2) {
    const lines: string[] = [];
    if (mission.stage2.errorTypeOptions && mission.stage2.correctErrorTypeKey) {
      const errOpt = mission.stage2.errorTypeOptions.find(
        (o) => o.key === mission.stage2.correctErrorTypeKey
      );
      if (errOpt) lines.push(`Kekeliruan: ${errOpt.label}`);
    }
    lines.push(`Operasi: ${mission.stage2.reviewOperationLabel}`);
    if (mission.stage2.expectedScalar !== undefined) {
      lines.push(`Pengali skalar: ${mission.stage2.expectedScalar}`);
    }
    return {
      lines,
      matrices: mission.stage2.targetMatrices.map((tm, idx) => ({
        title: `Matriks ${idx + 1} (${tm.expectedRows} × ${tm.expectedCols})`,
        rowLabels: tm.rowLabels,
        colLabels: tm.colLabels,
        values: formatMatrixCellsIndo(tm.values),
      })),
    };
  }
  if (stage === 3) {
    const targetSpecs =
      progress?.resolvedStage3Matrices ?? mission.stage3.matrices;
    return {
      lines: targetSpecs.map(
        (mat) =>
          `${mat.title} (ordo ${mat.expectedMatrix.length} × ${mat.expectedMatrix[0].length})`
      ),
      matrices: targetSpecs.map((mat) => ({
        title: mat.title,
        rowLabels: mat.rowLabels,
        colLabels: mat.colLabels,
        values: formatMatrixCellsIndo(mat.expectedMatrix),
      })),
    };
  }

  const checkOpt = mission.stage4.checkOptions.find(
    (o) => o.key === mission.stage4.correctCheckKey
  );
  const econOpt = mission.stage4.economicalOptions?.find(
    (o) => o.key === mission.stage4.correctEconomicalKey
  );
  const concOpt = mission.stage4.conclusionOptions.find(
    (o) => o.key === mission.stage4.correctConclusionKey
  );
  const lines: string[] = [];
  if (checkOpt) lines.push(`Pemeriksaan: ${checkOpt.label}`);
  if (econOpt) lines.push(`Pilihan paling hemat: ${econOpt.label}`);
  if (concOpt) lines.push(`Kesimpulan: ${concOpt.label}`);
  return { lines };
}

export function StageDiscussionContent({
  mission,
  stage,
}: {
  mission: GeneratedMission;
  stage: ExerciseStageId;
}) {
  if (stage === 1) {
    return (
      <div className="space-y-2 text-[13px] leading-relaxed text-[#334155]">
        <div>
          <span className="font-bold text-[#0F172A]">Diketahui:</span>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {mission.stage1.reviewDiketahui.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <p>
          <span className="font-bold text-[#0F172A]">Contoh Ditanya: </span>
          {mission.stage1.reviewDitanya}
        </p>
      </div>
    );
  }

  if (stage === 2) {
    const errOpt =
      mission.stage2.errorTypeOptions && mission.stage2.correctErrorTypeKey
        ? mission.stage2.errorTypeOptions.find(
            (o) => o.key === mission.stage2.correctErrorTypeKey
          )
        : undefined;
    return (
      <div className="space-y-2.5 text-[13px] leading-relaxed text-[#334155]">
        {errOpt && (
          <p>
            <span className="font-bold text-[#0F172A]">Kekeliruan: </span>
            {errOpt.label}
          </p>
        )}
        <p>
          <span className="font-bold text-[#0F172A]">Operasi dipilih: </span>
          {mission.stage2.reviewOperationLabel}
        </p>
        {mission.stage2.expectedScalar !== undefined && (
          <p>
            <span className="font-bold text-[#0F172A]">Nilai skalar: </span>
            {mission.stage2.expectedScalar}
          </p>
        )}
        <p>
          <span className="font-bold text-[#0F172A]">Alasan &amp; kesesuaian ordo: </span>
          {mission.stage2.reviewReason}
        </p>
        <div className="flex flex-wrap gap-3 overflow-x-auto pt-1">
          {mission.stage2.targetMatrices.map((tm, idx) => (
            <div
              key={tm.id}
              className="rounded-xl border border-slate-200 bg-slate-50/75 p-2.5"
            >
              <span className="mb-1.5 block text-[11.5px] font-bold text-[#475569]">
                Matriks {idx + 1} ({tm.expectedRows} × {tm.expectedCols})
              </span>
              <MatrixBracket
                data={formatMatrixCellsIndo(tm.values)}
                rowLabels={tm.rowLabels}
                colLabels={tm.colLabels}
                compact
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 3) {
    return (
      <div className="space-y-3 text-[13px] leading-relaxed text-[#334155]">
        <div className="space-y-3">
          {mission.stage3.reviewEquations.map((eq, idx) => (
            <div
              key={`${eq.label ?? 'eq'}-${idx}`}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
            >
              {eq.label && (
                <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-[#475569]">
                  {eq.label}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5 overflow-x-auto py-1">
                {eq.scalarPrefix && (
                  <span className="text-[16px] font-extrabold text-blue-700">
                    {eq.scalarPrefix}
                  </span>
                )}
                <MatrixBracket
                  data={formatMatrixCellsIndo(eq.leftMatrix)}
                  rowLabels={eq.leftRowLabels}
                  colLabels={eq.leftColLabels}
                  compact
                />
                <span className="text-[17px] font-extrabold text-blue-700">
                  {eq.operator}
                </span>
                {eq.rightMatrix && (
                  <MatrixBracket
                    data={formatMatrixCellsIndo(eq.rightMatrix)}
                    rowLabels={eq.rightRowLabels}
                    colLabels={eq.rightColLabels}
                    compact
                  />
                )}
                {eq.secondOperator && eq.thirdMatrix && (
                  <>
                    <span className="text-[17px] font-extrabold text-blue-700">
                      {eq.secondOperator}
                    </span>
                    <MatrixBracket
                      data={formatMatrixCellsIndo(eq.thirdMatrix)}
                      compact
                    />
                  </>
                )}
                <span className="text-[17px] font-extrabold text-[#0F172A]">=</span>
                <MatrixBracket
                  data={formatMatrixCellsIndo(eq.resultMatrix)}
                  rowLabels={eq.resultRowLabels}
                  colLabels={eq.resultColLabels}
                  compact
                  highlightColor="emerald"
                />
              </div>
            </div>
          ))}
        </div>
        <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-[#334155]">
          <span className="font-bold text-[#0F172A]">Contoh perhitungan 1 elemen: </span>
          {mission.stage3.reviewElementBreakdown}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-[#334155]">
      <p>
        <span className="font-bold text-[#0F172A]">Kesimpulan kontekstual: </span>
        {mission.stage4.reviewConclusion}
      </p>
      <p>
        <span className="font-bold text-[#0F172A]">Pemeriksaan kewajaran: </span>
        {mission.stage4.reviewReasonableness}
      </p>
    </div>
  );
}

function SnapshotCard({
  title,
  tone,
  snapshot,
}: {
  title: string;
  tone: 'wrong' | 'correct';
  snapshot: StageAnswerSnapshot;
}) {
  const isWrong = tone === 'wrong';
  return (
    <div
      className={`rounded-xl border p-3 ${
        isWrong
          ? 'border-rose-200 bg-rose-50/75 text-rose-950'
          : 'border-emerald-200 bg-emerald-50/75 text-emerald-950'
      }`}
    >
      <span
        className={`inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wide ${
          isWrong ? 'text-rose-800' : 'text-emerald-800'
        }`}
      >
        {isWrong ? (
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {title}
      </span>

      <ul className="mt-1.5 space-y-1 text-[12.5px] leading-snug">
        {snapshot.lines.map((line, i) => (
          <li key={`${line}-${i}`}>{line}</li>
        ))}
      </ul>

      {snapshot.matrices && snapshot.matrices.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-3 overflow-x-auto">
          {snapshot.matrices.map((mat, idx) => (
            <div
              key={`${mat.title}-${idx}`}
              className="rounded-lg border border-white/80 bg-white/95 p-2"
            >
              <span className="mb-1 block text-[11.5px] font-bold text-[#475569]">
                {mat.title}
              </span>
              <MatrixBracket
                data={mat.values}
                rowLabels={mat.rowLabels}
                colLabels={mat.colLabels}
                compact
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MissionResultsView({
  missions,
  progressByMission,
  onBackToTrail,
  onRetryAll,
  onNavigate,
}: MissionResultsViewProps) {
  const firstIncompleteSoal = useMemo(() => {
    const found = missions.find((m) => {
      const p = progressByMission[m.missionNumber];
      if (!p) return true;
      return ([1, 2, 3, 4] as ExerciseStageId[]).some(
        (s) => p.stageStatus[s] !== 'correct' || p.stageEverWrong[s]
      );
    });
    return found ? found.missionNumber : missions[0]?.missionNumber ?? 1;
  }, [missions, progressByMission]);

  const [openSoalNum, setOpenSoalNum] = useState<number | null>(
    firstIncompleteSoal
  );

  const summary = useMemo(() => {
    let totalRaw = 0;
    const stageRaw: Record<ExerciseStageId, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

    missions.forEach((m) => {
      const p = progressByMission[m.missionNumber];
      if (!p) return;
      totalRaw +=
        p.stageScore[1] + p.stageScore[2] + p.stageScore[3] + p.stageScore[4];
      stageRaw[1] += p.stageScore[1];
      stageRaw[2] += p.stageScore[2];
      stageRaw[3] += p.stageScore[3];
      stageRaw[4] += p.stageScore[4];
    });

    const finalScore = Math.round(totalRaw);

    const stageStats = STAGE_METADATA.map((st) => {
      const raw = stageRaw[st.id];
      const pct = Math.round((raw / 25) * 100);
      return {
        ...st,
        raw,
        pct,
      };
    });

    let lowestStage = stageStats[0];
    for (const st of stageStats) {
      if (st.pct < lowestStage.pct) {
        lowestStage = st;
      }
    }

    const category =
      finalScore >= 90
        ? {
            label: 'Sangat baik',
            badgeClass: 'border-emerald-300 bg-emerald-100 text-emerald-900',
          }
        : finalScore >= 75
        ? {
            label: 'Baik',
            badgeClass: 'border-blue-300 bg-blue-100 text-blue-900',
          }
        : finalScore >= 60
        ? {
            label: 'Cukup',
            badgeClass: 'border-amber-300 bg-amber-100 text-amber-900',
          }
        : {
            label: 'Perlu penguatan',
            badgeClass: 'border-rose-300 bg-rose-100 text-rose-900',
          };

    return {
      finalScore,
      category,
      stageStats,
      lowestStage,
    };
  }, [missions, progressByMission]);

  const lowestRec = STAGE_MATERI_RECOMMENDATION[summary.lowestStage.id];

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      <div className="mb-3.5">
        <button
          type="button"
          onClick={onBackToTrail}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="h-4 w-4 text-[#475569]" aria-hidden="true" />
          <span>Kembali ke Latihan Soal</span>
        </button>
      </div>

      {/* Kartu Ringkasan */}
      <section
        aria-label="Ringkasan Skor Latihan"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Award className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[24px] font-bold tracking-tight text-[#0F172A] sm:text-[28px]">
                Skor Latihan
              </h1>
              <p className="text-[13.5px] text-[#475569]">
                Rekapitulasi nilai dan pembahasan keempat tahap pemecahan masalah matriks
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-xl border px-3.5 py-1.5 text-[14px] font-bold ${summary.category.badgeClass}`}
          >
            {summary.category.label}
          </span>
        </div>

        {/* Skor Utama + 4 Batang Kemajuan */}
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/65 p-5 text-center md:col-span-5">
            <p className="text-[12px] font-bold uppercase tracking-wider text-blue-800">
              Skor Akhir
            </p>
            <p className="mt-1.5 tabular-nums text-[48px] font-extrabold leading-none text-[#0F172A]">
              {summary.finalScore}
              <span className="text-[22px] font-semibold text-[#64748B]"> / 100</span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:col-span-7">
            {summary.stageStats.map((st) => {
              const barColor =
                st.pct >= 80
                  ? 'bg-emerald-600'
                  : st.pct >= 60
                  ? 'bg-blue-600'
                  : 'bg-amber-500';
              return (
                <div
                  key={st.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[13.5px]">
                    <span className="font-semibold text-[#0F172A]">
                      {st.fullLabel}
                    </span>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {st.pct}%{' '}
                      <span className="text-[12px] font-medium text-[#64748B]">
                        ({formatIndoNumber(st.raw)}/25)
                      </span>
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80"
                    role="progressbar"
                    aria-valuenow={st.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Persentase ${st.fullLabel}: ${st.pct} persen`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${barColor}`}
                      style={{ width: `${st.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kalimat Penyemangat + Tautan ke Materi */}
        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 sm:flex-row sm:items-center">
          <p className="text-[13.5px] leading-relaxed text-[#334155]">
            <span className="font-bold text-[#0F172A]">Fokus penguatan berikutnya: </span>
            tahap <span className="font-bold text-[#0F172A]">{summary.lowestStage.fullLabel}</span>{' '}
            memiliki capaian terendah ({summary.lowestStage.pct}%). {lowestRec.tip} melalui{' '}
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="inline font-bold text-blue-700 underline decoration-blue-400 underline-offset-2 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {lowestRec.tabLabel}
            </button>
            .
          </p>
        </div>
      </section>

      {/* Daftar 5 Soal Berbentuk Akordeon */}
      <section aria-label="Pembahasan 5 Soal" className="mt-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0F172A]">
            Rincian &amp; Pembahasan Tiap Soal
          </h2>
          <p className="text-[13px] text-[#475569]">
            Ketuk salah satu soal untuk membuka pembahasan keempat tahapnya.
          </p>
        </div>

        {missions.map((soal) => {
          const sNum = soal.missionNumber;
          const progress = progressByMission[sNum];
          const maxScore = soal.weightPerStage * 4;
          const sScore = progress
            ? progress.stageScore[1] +
              progress.stageScore[2] +
              progress.stageScore[3] +
              progress.stageScore[4]
            : 0;
          const pct = maxScore > 0 ? (sScore / maxScore) * 100 : 0;
          const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
          const isOpen = openSoalNum === sNum;
          const theme = MISSION_BOX_THEMES[sNum];
          const panelId = `soal-accordion-panel-${sNum}`;

          return (
            <div
              key={sNum}
              className={`overflow-hidden rounded-2xl border bg-white transition-colors ${
                isOpen
                  ? 'border-blue-300 shadow-[0_4px_14px_rgba(37,99,235,0.08)]'
                  : 'border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.04)]'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() =>
                  setOpenSoalNum((prev) => (prev === sNum ? null : sNum))
                }
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-blue-600 sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold ${theme.iconBg}`}
                  >
                    {sNum}
                  </span>

                  <span className="truncate text-[15px] font-bold text-[#0F172A]">
                    Soal {sNum} · {soal.contextLabel}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div
                    className="hidden items-center gap-0.5 sm:inline-flex"
                    aria-label={`${stars} dari 3 bintang`}
                  >
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx <= stars
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  <span className="tabular-nums rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[13.5px] font-bold text-[#0F172A]">
                    {formatIndoNumber(sScore)}/{maxScore}
                  </span>

                  <ChevronDown
                    className={`h-5 w-5 text-[#475569] transition-transform duration-200 motion-reduce:transition-none ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {isOpen && progress && (
                <div
                  id={panelId}
                  className="animate-tab-fade border-t border-slate-200 bg-slate-50/45 p-4 sm:p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 sm:hidden">
                    <span className="text-[12.5px] font-semibold text-[#475569]">
                      Capaian soal
                    </span>
                    <div
                      className="inline-flex items-center gap-0.5"
                      aria-label={`${stars} dari 3 bintang`}
                    >
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${
                            idx <= stars
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {STAGE_METADATA.map((st) => {
                      const sId = st.id;
                      const status = progress.stageStatus[sId];
                      const attempts = progress.stageAttempts[sId] ?? 0;
                      const hintsUsed = progress.stageMaxHintsUsed[sId] ?? 0;
                      const stageSc = progress.stageScore[sId] ?? 0;
                      const weight = soal.weightPerStage;
                      const everWrong =
                        Boolean(progress.stageEverWrong[sId]) || status === 'revealed';

                      const isRevealed = status === 'revealed';
                      const statusBadgeText = isRevealed
                        ? 'Jawaban ditampilkan'
                        : `Benar · percobaan ${Math.max(1, attempts)}`;

                      const statusBadgeClass = isRevealed
                        ? 'border-rose-200 bg-rose-100 text-rose-900'
                        : attempts <= 1
                        ? 'border-emerald-200 bg-emerald-100 text-emerald-900'
                        : 'border-amber-200 bg-amber-100 text-amber-900';

                      const wrongSnap =
                        progress.stageWrongSnapshot[sId] ??
                        progress.stageFinalSnapshot[sId] ?? {
                          lines: ['Belum menyelesaikan jawaban sebelum kunci ditampilkan.'],
                        };
                      const correctSnap = buildCorrectStageSnapshot(soal, sId, progress);
                      const commonMistake =
                        sId === 1
                          ? soal.stage1.commonMistake
                          : sId === 2
                          ? soal.stage2.commonMistake
                          : sId === 3
                          ? soal.stage3.commonMistake
                          : soal.stage4.commonMistake;

                      return (
                        <div
                          key={sId}
                          className="rounded-2xl border border-slate-200 bg-white p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {isRevealed ? (
                                <XCircle
                                  className="h-5 w-5 shrink-0 text-rose-600"
                                  aria-hidden="true"
                                />
                              ) : (
                                <CheckCircle2
                                  className="h-5 w-5 shrink-0 text-emerald-600"
                                  aria-hidden="true"
                                />
                              )}
                              <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                                Tahap {sId}: {st.fullLabel}
                              </h3>
                              <span
                                className={`rounded-lg border px-2 py-0.5 text-[11.5px] font-bold ${statusBadgeClass}`}
                              >
                                {statusBadgeText}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-[13px]">
                              {hintsUsed > 0 && (
                                <span className="text-[12px] font-medium text-[#64748B]">
                                  ({hintsUsed} petunjuk)
                                </span>
                              )}
                              <span className="tabular-nums font-bold text-blue-700">
                                {formatIndoNumber(stageSc)}/{weight} poin
                              </span>
                            </div>
                          </div>

                          <div className="mt-3">
                            <StageDiscussionContent mission={soal} stage={sId} />
                          </div>

                          {everWrong && (
                            <div className="mt-3.5 space-y-2.5 border-t border-slate-100 pt-3.5">
                              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <SnapshotCard
                                  title="Jawabanmu"
                                  tone="wrong"
                                  snapshot={wrongSnap}
                                />
                                <SnapshotCard
                                  title="Jawaban benar"
                                  tone="correct"
                                  snapshot={correctSnap}
                                />
                              </div>

                              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2 text-[12.5px] leading-relaxed text-amber-950">
                                <AlertCircle
                                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                  aria-hidden="true"
                                />
                                <p>
                                  <span className="font-bold">
                                    Kesalahan yang sering terjadi:{' '}
                                  </span>
                                  {commonMistake}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Tombol Aksi Bawah */}
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRetryAll}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Coba lagi dengan soal baru</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('materi')}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span>Lihat materi</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('stem')}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <span>Lanjut ke Aktivitas STEM</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
