import { useEffect, useRef, useState } from 'react';
import { FileText, Music, Play, Square, Volume2 } from 'lucide-react';
import { AUDITORY_CONTENT } from '../../data/matrixMaterialData';
import { MatrixOpId } from '../../types';
import { isSpeechSupported, speakIndonesian, stopSpeaking } from '../../utils/speech';
import { MatrixBracket } from '../MatrixBracket';

interface AuditoriTabProps {
  activeSubtopic: MatrixOpId;
}

const SONG_REMINDER_BY_TOPIC: Record<
  MatrixOpId,
  {
    nama: string;
    link: string;
    lirik: string;
  }
> = {
  penjumlahan: {
    nama: 'penjumlahan matriks',
    link: '/assets/aistudio/Penjumlahan_Matriks_47480261.mp4',
    lirik:
      'Penjumlahan matriks, ordo harus sama, / Angka yang seletak kita tambahkan saja. / Baris dan kolom sepadan, barulah bisa, / Tambah satu-satu, hasilnya pun ada!',
  },
  pengurangan: {
    nama: 'pengurangan matriks',
    link: '/assets/aistudio/Pengurangan_Matriks_62fa755b.mp4',
    lirik:
      'Pengurangan matriks, ordo harus sama, / Angka yang seletak kita kurangkan saja. / A di depan, B di belakang, jangan dibalik, / Kurang satu-satu, hasilnya pun ada!',
  },
  skalar: {
    nama: 'perkalian skalar',
    link: '/assets/aistudio/Perkalian_Skalar_Matriks_e5f01396.mp4',
    lirik:
      'Perkalian skalar, bilangan biasa, / Kalikan ke semua isi matriksnya. / Satu per satu, tak ada yang terlewat, / Ukuran hasil tetap, tak berubah!',
  },
  perkalian: {
    nama: 'perkalian matriks',
    link: '/assets/aistudio/Perkalian_Matriks_ca0a72bc.mp4',
    lirik:
      'Perkalian matriks, cek syaratnya dulu, / Kolom kiri sama dengan baris kanan, ya itu. / Baris kali kolom, lalu semuanya dijumlahkan, / Itulah hasilnya, ayo kita buktikan!',
  },
};

function toDriveEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('[') || trimmed.includes(']')) {
    return null;
  }

  const fileMatch = trimmed.match(/\/file\/d\/([^/?#]+)/);
  if (fileMatch?.[1]) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }

  try {
    const parsed = new URL(trimmed);
    const idParam = parsed.searchParams.get('id');
    if (parsed.hostname.includes('drive.google.com') && idParam) {
      return `https://drive.google.com/file/d/${idParam}/preview`;
    }
  } catch {
    return null;
  }

  return null;
}

function resolveSongMedia(
  rawUrl: string
): { kind: 'iframe'; src: string } | { kind: 'video'; src: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('[') || trimmed.includes(']')) {
    return null;
  }

  const driveEmbed = toDriveEmbedUrl(trimmed);
  if (driveEmbed) {
    return { kind: 'iframe', src: driveEmbed };
  }

  return { kind: 'video', src: trimmed };
}

const REF_EXAMPLES: Record<
  MatrixOpId,
  | { kind: 'binary'; op: string; a: number[][]; b: number[][]; res: number[][] }
  | { kind: 'scalar'; k: number; a: number[][]; res: number[][] }
> = {
  penjumlahan: {
    kind: 'binary',
    op: '+',
    a: [
      [4, 1],
      [2, 5],
    ],
    b: [
      [3, 2],
      [1, 4],
    ],
    res: [
      [7, 3],
      [3, 9],
    ],
  },
  pengurangan: {
    kind: 'binary',
    op: '−',
    a: [
      [5, 8],
      [4, 6],
    ],
    b: [
      [-2, 3],
      [1, 2],
    ],
    res: [
      [7, 5],
      [3, 4],
    ],
  },
  skalar: {
    kind: 'scalar',
    k: 3,
    a: [
      [2, 5],
      [1, 4],
    ],
    res: [
      [6, 15],
      [3, 12],
    ],
  },
  perkalian: {
    kind: 'binary',
    op: '×',
    a: [
      [2, 3, 1],
      [4, 0, 2],
    ],
    b: [
      [1, 2],
      [3, 1],
      [2, 4],
    ],
    res: [
      [13, 11],
      [8, 16],
    ],
  },
};

export function AuditoriTab({ activeSubtopic }: AuditoriTabProps) {
  const topicAudio = AUDITORY_CONTENT.stepsByTopic[activeSubtopic];
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState<boolean>(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<'transkrip' | 'lagu'>('transkrip');
  const [mediaError, setMediaError] = useState<boolean>(false);

  const runIdRef = useRef<number>(0);
  const chainTimerRef = useRef<number | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement | null>(null);
  const stepCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const clearChainTimer = () => {
    if (chainTimerRef.current !== null) {
      window.clearTimeout(chainTimerRef.current);
      chainTimerRef.current = null;
    }
  };

  const stopAllAudio = () => {
    runIdRef.current += 1;
    clearChainTimer();
    stopSpeaking();
    setSpeakingKey(null);
    setActiveStepIdx(null);
    setIsPlayingAll(false);
  };

  useEffect(() => {
    stopAllAudio();
    setSpeechNotice(null);
    setMediaError(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSubtopic]);

  useEffect(() => {
    if (panelTab !== 'transkrip' || activeStepIdx === null) return;
    const container = transcriptContainerRef.current;
    const target = stepCardRefs.current[activeStepIdx];
    if (!container || !target) return;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextTop = container.scrollTop + (targetRect.top - containerRect.top) - 4;
    container.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
  }, [activeStepIdx, panelTab]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearChainTimer();
      stopSpeaking();
    };
  }, []);

  const handleSpeakSingle = (key: string, text: string, stepIdx: number | null) => {
    if (speakingKey === key && !isPlayingAll) {
      stopAllAudio();
      return;
    }

    if (!isSpeechSupported()) {
      setSpeechNotice(
        'Browser ini tidak mendukung fitur suara. Kamu tetap bisa membaca transkrip di sebelah kanan.'
      );
      return;
    }

    runIdRef.current += 1;
    const myRunId = runIdRef.current;
    clearChainTimer();
    setSpeechNotice(null);
    setIsPlayingAll(false);

    const ok = speakIndonesian(
      text,
      () => {
        if (runIdRef.current !== myRunId) return;
        setSpeakingKey(key);
        setActiveStepIdx(stepIdx);
      },
      () => {
        if (runIdRef.current !== myRunId) return;
        setSpeakingKey(null);
        setActiveStepIdx(null);
      }
    );

    if (!ok) {
      setSpeechNotice('Gagal memulai pemutaran suara di perangkat ini.');
    }
  };

  const playSequenceFrom = (idx: number, myRunId: number) => {
    if (runIdRef.current !== myRunId) return;
    if (idx >= topicAudio.steps.length) {
      setSpeakingKey(null);
      setActiveStepIdx(null);
      setIsPlayingAll(false);
      return;
    }

    const step = topicAudio.steps[idx];
    const key = `${activeSubtopic}-${idx}`;

    const ok = speakIndonesian(
      `${step.heading}. ${step.spokenText}`,
      () => {
        if (runIdRef.current !== myRunId) return;
        setSpeakingKey(key);
        setActiveStepIdx(idx);
      },
      () => {
        if (runIdRef.current !== myRunId) return;
        clearChainTimer();
        chainTimerRef.current = window.setTimeout(() => {
          playSequenceFrom(idx + 1, myRunId);
        }, 80);
      }
    );

    if (!ok) {
      setIsPlayingAll(false);
      setSpeechNotice('Gagal memulai pemutaran suara di perangkat ini.');
    }
  };

  const handlePlayAll = () => {
    if (!isSpeechSupported()) {
      setSpeechNotice(
        'Browser ini tidak mendukung fitur suara. Kamu tetap bisa membaca transkrip di sebelah kanan.'
      );
      return;
    }

    runIdRef.current += 1;
    const myRunId = runIdRef.current;
    clearChainTimer();
    setSpeechNotice(null);
    setPanelTab('transkrip');
    setIsPlayingAll(true);
    playSequenceFrom(0, myRunId);
  };

  const isAudioActive = speakingKey !== null;
  const refExample = REF_EXAMPLES[activeSubtopic];
  const songReminder = SONG_REMINDER_BY_TOPIC[activeSubtopic];
  const playableMedia = resolveSongMedia(songReminder.link);
  const lyricLines = songReminder.lirik
    .split('/')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section className="flex w-full flex-col justify-between rounded-2xl border border-slate-200 border-l-4 border-l-[#B45309] bg-white px-3 py-3 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:px-5 sm:py-3.5 md:min-h-[364px]">
      <div className="mb-2.5 flex items-center gap-2.5">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#B45309]">
          <Volume2 className="h-4 w-4" />
        </span>
        <h3 className="truncate text-[17px] font-semibold leading-[1.25] text-[#0F172A]">
          {topicAudio.title}
        </h3>
      </div>

      <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Area kiri (~60%): pemutar kompak 1 baris + matriks acuan tanpa teks */}
        <div className="flex min-w-0 flex-col justify-between gap-2.5 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 sm:px-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayAll}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[38px]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Putar semua penjelasan</span>
                </button>

                <button
                  type="button"
                  onClick={stopAllAudio}
                  disabled={!isAudioActive}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[38px]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Hentikan</span>
                </button>
              </div>

              {/* Indikator gelombang suara di sisi kanan */}
              <div
                aria-hidden="true"
                className="flex h-5 items-end gap-1 rounded-md px-1"
              >
                {[0, 1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    style={{
                      animationDelay: `${bar * 110}ms`,
                      height: bar % 2 === 0 ? '16px' : '11px',
                    }}
                    className={`w-1 rounded-full transition-colors ${
                      isAudioActive
                        ? 'animate-sound-bar bg-[#B45309]'
                        : 'bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {speechNotice && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-[#FFF7ED] px-3 py-1.5 text-[15px] font-medium text-[#B45309]">
                {speechNotice}
              </p>
            )}
          </div>

          {/* Matriks acuan utuh dan sedikit lebih besar di tengah area tanpa keterangan teks */}
          <div className="w-full flex-1 overflow-x-auto rounded-xl border border-slate-200 bg-white px-2.5 py-3 sm:px-3">
            <div className="mx-auto flex h-full w-fit items-center">
              {refExample.kind === 'binary' ? (
                <div className="flex flex-nowrap items-center gap-2.5 sm:gap-3.5">
                  <MatrixBracket data={refExample.a} size="visual44" />
                  <span className="text-[20px] font-bold text-[#475569]">{refExample.op}</span>
                  <MatrixBracket data={refExample.b} size="visual44" />
                  <span className="text-[20px] font-bold text-[#475569]">=</span>
                  <MatrixBracket data={refExample.res} cellColorMode="blue" size="visual44" />
                </div>
              ) : (
                <div className="flex flex-nowrap items-center gap-3 sm:gap-4">
                  <span className="tabular-nums flex h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-3 text-[19px] font-bold leading-none text-blue-700">
                    {refExample.k}
                  </span>
                  <span className="text-[20px] font-bold text-[#475569]">×</span>
                  <MatrixBracket data={refExample.a} size="visual44" />
                  <span className="text-[20px] font-bold text-[#475569]">=</span>
                  <MatrixBracket data={refExample.res} cellColorMode="blue" size="visual44" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Panel kanan (~40%): tinggi tetap dengan 2 tab (Transkrip & Lagu pengingat) */}
        <div className="flex w-full min-w-0 flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 lg:col-span-5 lg:h-[298px]">
          <div
            role="tablist"
            aria-label="Panel pendukung auditori"
            className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === 'transkrip'}
              onClick={() => setPanelTab('transkrip')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[15px] font-semibold transition-colors min-[1100px]:min-h-[34px] min-[1100px]:text-[13px] ${
                panelTab === 'transkrip'
                  ? 'bg-blue-600 text-white'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span>Transkrip</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === 'lagu'}
              onClick={() => setPanelTab('lagu')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-[15px] font-semibold transition-colors min-[1100px]:min-h-[34px] min-[1100px]:text-[13px] ${
                panelTab === 'lagu'
                  ? 'bg-blue-600 text-white'
                  : 'text-[#475569] hover:bg-slate-50'
              }`}
            >
              <Music className="h-3.5 w-3.5 shrink-0" />
              <span>Lagu pengingat</span>
            </button>
          </div>

          {panelTab === 'transkrip' && (
            <div
              ref={transcriptContainerRef}
              className="mt-2.5 flex-1 overflow-y-auto pr-1"
            >
              <div className="space-y-2">
                {topicAudio.steps.map((step, idx) => {
                  const key = `${activeSubtopic}-${idx}`;
                  const isPlaying = speakingKey === key;

                  return (
                    <div
                      key={key}
                      ref={(el) => {
                        stepCardRefs.current[idx] = el;
                      }}
                      className={`flex items-start justify-between gap-2.5 rounded-xl border p-3 transition-colors ${
                        isPlaying
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="text-[15px] font-semibold text-[#0F172A]">
                          {step.heading}
                        </h4>
                        <p className="text-[15px] leading-[1.55] text-[#475569]">
                          {step.spokenText}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={
                          isPlaying
                            ? `Hentikan ${step.heading}`
                            : `Putar ${step.heading}`
                        }
                        onClick={() =>
                          handleSpeakSingle(key, `${step.heading}. ${step.spokenText}`, idx)
                        }
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-9 min-[1100px]:w-9 ${
                          isPlaying
                            ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                            : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        {isPlaying ? (
                          <Square className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-4 w-4 fill-current" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {panelTab === 'lagu' && (
            <div className="mt-2.5 min-h-0 flex-1 overflow-y-auto lg:pr-1">
              <h4 className="mb-2 text-[15px] font-semibold leading-[1.35] text-[#0F172A] min-[1100px]:text-[14px]">
                Lagu pengingat: {songReminder.nama}
              </h4>

              {playableMedia && !mediaError && (
                <div className="mb-2.5 aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                  {playableMedia.kind === 'iframe' ? (
                    <iframe
                      key={playableMedia.src}
                      src={playableMedia.src}
                      title={`Video lagu pengingat ${songReminder.nama}`}
                      onError={() => setMediaError(true)}
                      className="h-full w-full"
                      allow="autoplay"
                    />
                  ) : (
                    <video
                      key={playableMedia.src}
                      src={playableMedia.src}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={`Video lagu pengingat ${songReminder.nama}`}
                      onError={() => setMediaError(true)}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
              )}

              <div className="rounded-xl border border-amber-200 border-l-4 border-l-[#B45309] bg-[#FFF7ED] p-3.5 text-[15px] font-medium leading-[1.55] text-[#1E293B]">
                <div className="space-y-1.5">
                  {lyricLines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
