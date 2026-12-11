import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Eye,
  Hand,
  ListChecks,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { VAK_QUESTIONS, VAK_STYLE_META } from '../../data/vakTestData';
import { LearningStyle, PageId, StudentIdentity, VakResult, VakScores } from '../../types';
import {
  clearStudentIdentity,
  EMPTY_IDENTITY,
  isValidStudentIdentity,
  saveStudentIdentity,
  TEACHER_ENDPOINT,
} from '../../utils/studentStorage';

interface VakTestPageProps {
  answers: Record<number, 'A' | 'B' | 'C'>;
  vakResult: VakResult | null;
  identity: StudentIdentity;
  isSubmitted: boolean;
  onSaveIdentity: (identity: StudentIdentity) => void;
  onMarkSubmitted: () => void;
  onSaveAnswers: (answers: Record<number, 'A' | 'B' | 'C'>, result: VakResult) => void;
  onResetTest: () => void;
  onNavigate: (page: PageId) => void;
}

type SendStatus = 'idle' | 'sending' | 'success' | 'error';

const RESULT_DESCRIPTIONS: Record<LearningStyle, string> = {
  visual: 'Kamu mudah memahami materi lewat gambar, warna, dan animasi.',
  auditori: 'Kamu mudah memahami materi lewat penjelasan dan suara.',
  kinestetik: 'Kamu mudah memahami materi lewat praktik dan mencoba langsung.',
};

const TIED_RESULT_DESCRIPTION =
  'Kamu punya kecenderungan seimbang pada beberapa gaya belajar.';

export function calculateVakResult(answers: Record<number, 'A' | 'B' | 'C'>): VakResult {
  const scores: VakScores = { visual: 0, auditori: 0, kinestetik: 0 };
  VAK_QUESTIONS.forEach((q) => {
    const choice = answers[q.id];
    if (choice === 'A') scores.visual += 1;
    if (choice === 'B') scores.auditori += 1;
    if (choice === 'C') scores.kinestetik += 1;
  });

  const maxScore = Math.max(scores.visual, scores.auditori, scores.kinestetik);
  const styles: LearningStyle[] = ['visual', 'auditori', 'kinestetik'];
  const dominantStyles = styles.filter((s) => scores[s] === maxScore);

  return {
    scores,
    dominantStyles,
    completed: Object.keys(answers).length === VAK_QUESTIONS.length,
  };
}

function renderDominantIcon(dominantStyles: LearningStyle[]) {
  if (dominantStyles.length > 1) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
        <Sparkles className="h-6 w-6" />
      </div>
    );
  }

  const single = dominantStyles[0];
  if (single === 'visual') {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
        <Eye className="h-6 w-6" />
      </div>
    );
  }
  if (single === 'auditori') {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
        <Volume2 className="h-6 w-6" />
      </div>
    );
  }
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
      <Hand className="h-6 w-6" />
    </div>
  );
}

export function VakTestPage({
  answers,
  vakResult,
  identity,
  isSubmitted,
  onSaveIdentity,
  onMarkSubmitted,
  onSaveAnswers,
  onResetTest,
  onNavigate,
}: VakTestPageProps) {
  const [hasStarted, setHasStarted] = useState<boolean>(
    Boolean(vakResult?.completed) || Object.keys(answers).length > 0
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [localAnswers, setLocalAnswers] = useState<Record<number, 'A' | 'B' | 'C'>>(answers);
  const [showSummary, setShowSummary] = useState<boolean>(Boolean(vakResult?.completed));
  const [sendStatus, setSendStatus] = useState<SendStatus>(isSubmitted ? 'success' : 'idle');
  const [hasSessionIdentity, setHasSessionIdentity] = useState<boolean>(() =>
    isValidStudentIdentity(identity)
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hasStarted, currentIndex, showSummary]);

  const total = VAK_QUESTIONS.length;
  const currentQuestion = VAK_QUESTIONS[currentIndex];
  const selectedKey = localAnswers[currentQuestion.id];
  const answeredCount = Object.keys(localAnswers).length;
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);

  const isIdentityValid = isValidStudentIdentity(identity);

  const handleIdentityChange = (field: keyof StudentIdentity, value: string) => {
    onSaveIdentity({
      ...identity,
      [field]: value,
    });
  };

  const handleClearSessionIdentity = () => {
    clearStudentIdentity();
    onSaveIdentity(EMPTY_IDENTITY);
    setHasSessionIdentity(false);
  };

  const handleStartTest = () => {
    if (!isIdentityValid) return;
    const cleanedIdentity: StudentIdentity = {
      nama: identity.nama.trim(),
      kelas: identity.kelas.trim(),
      noAbsen: identity.noAbsen.trim(),
    };
    onSaveIdentity(cleanedIdentity);
    saveStudentIdentity(cleanedIdentity);
    setHasSessionIdentity(true);
    setHasStarted(true);
  };

  const handleSelectOption = (key: 'A' | 'B' | 'C') => {
    setLocalAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
  };

  const handleNext = () => {
    if (!selectedKey) return;
    if (currentIndex < total - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const result = calculateVakResult(localAnswers);
      onSaveAnswers(localAnswers, result);
      setShowSummary(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleRetake = () => {
    setLocalAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
    setHasStarted(true);
    setSendStatus('idle');
    onResetTest();
  };

  const handleSendToTeacher = async () => {
    if (!vakResult || sendStatus === 'sending' || isSubmitted || sendStatus === 'success') {
      return;
    }

    setSendStatus('sending');
    try {
      const payload = {
        nama: identity.nama.trim(),
        kelas: identity.kelas.trim(),
        noAbsen: Number(identity.noAbsen),
        visual: vakResult.scores.visual,
        auditori: vakResult.scores.auditori,
        kinestetik: vakResult.scores.kinestetik,
        dominan: vakResult.dominantStyles.map((s) => VAK_STYLE_META[s].label).join(', '),
      };

      await fetch(TEACHER_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify(payload),
      });

      setSendStatus('success');
      onMarkSubmitted();
    } catch {
      setSendStatus('error');
    }
  };

  // Layar hasil
  if (showSummary && vakResult) {
    const { scores, dominantStyles } = vakResult;
    const styleEntries: { key: LearningStyle; score: number }[] = [
      { key: 'visual', score: scores.visual },
      { key: 'auditori', score: scores.auditori },
      { key: 'kinestetik', score: scores.kinestetik },
    ];
    const maxVal = Math.max(1, ...styleEntries.map((e) => e.score));
    const isTied = dominantStyles.length >= 2;
    const dominantLabelsText = dominantStyles.map((s) => VAK_STYLE_META[s].label).join(' & ');
    const dominantDescription = isTied
      ? TIED_RESULT_DESCRIPTION
      : RESULT_DESCRIPTIONS[dominantStyles[0]];
    const sentDone = isSubmitted || sendStatus === 'success';

    return (
      <div className="flex w-full flex-1 flex-col justify-start text-left">
        <header className="mb-2.5 space-y-1 text-left">
          <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
            Hasil tes gaya belajarmu
          </h1>
          <p className="max-w-[65ch] text-[15px] leading-[1.5] text-[#475569]">
            Skor dihitung dari 16 jawaban yang telah kamu pilih.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-5">
          {/* Kartu gaya dominan */}
          <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            {renderDominantIcon(dominantStyles)}
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold leading-[1.4] text-blue-700 min-[1100px]:text-[14px]">
                {isTied ? 'Gaya belajar seimbang' : 'Gaya belajar dominan'}
              </p>
              <h2 className="mt-0.5 text-[20px] font-bold leading-[1.3] text-[#0F172A] sm:text-[22px]">
                {dominantLabelsText}
              </h2>
              <p className="mt-0.5 text-[15px] leading-[1.45] text-[#475569]">
                {dominantDescription}
              </p>
            </div>
          </div>

          {/* Tiga batang skor horizontal */}
          <div className="mt-3 space-y-2.5">
            {styleEntries.map(({ key, score }) => {
              const meta = VAK_STYLE_META[key];
              const widthPct = Math.round((score / maxVal) * 100);
              const isDom = dominantStyles.includes(key);

              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-[15px] leading-[1.4] min-[1100px]:text-[14px]">
                    <span className={isDom ? 'font-bold text-[#0F172A]' : 'font-semibold text-[#475569]'}>
                      {meta.label}
                    </span>
                    <span className="tabular-nums font-semibold text-[#0F172A]">
                      {score} dari {total}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barColor}`}
                      style={{ width: `${Math.max(widthPct, score > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rekomendasi materi dan catatan kecil */}
          <div className="mt-3 border-t border-slate-200 pt-3">
            <p className="text-[15px] leading-[1.45] text-[#0F172A] sm:text-[16px]">
              Materi yang direkomendasikan untukmu:{' '}
              <strong className="font-semibold text-blue-700">{dominantLabelsText}</strong>
            </p>
            <p className="mt-0.5 text-[15px] leading-[1.45] text-[#64748B] min-[1100px]:text-[14px]">
              Hasil ini hanya rekomendasi. Kamu tetap bisa membuka semua gaya belajar di halaman Materi.
            </p>
          </div>

          {/* Kartu kecil Kirim hasil ke guru */}
          <div className="mt-3 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-[1.35] text-[#0F172A]">
                Kirim hasil ke guru
              </p>
              <p className="mt-0.5 text-[15px] leading-[1.4] text-[#475569] min-[1100px]:text-[14px]">
                Atas nama: {identity.nama.trim()}, Kelas {identity.kelas.trim()}, No. absen{' '}
                {identity.noAbsen.trim()}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {sentDone && (
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-emerald-700 min-[1100px]:text-[14px]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>Hasilmu sudah terkirim ke guru</span>
                </span>
              )}

              {sendStatus === 'error' && (
                <span className="text-[15px] font-semibold text-rose-700 min-[1100px]:text-[14px]">
                  Gagal mengirim, coba lagi
                </span>
              )}

              <button
                type="button"
                onClick={handleSendToTeacher}
                disabled={sendStatus === 'sending' || sentDone}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[40px] min-[1100px]:text-[14px] ${
                  sentDone
                    ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                    : sendStatus === 'sending'
                    ? 'cursor-wait bg-blue-400 text-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <Send className="h-4 w-4" />
                <span>
                  {sendStatus === 'sending'
                    ? 'Mengirim...'
                    : sendStatus === 'error'
                    ? 'Coba lagi'
                    : 'Kirim ke guru'}
                </span>
              </button>
            </div>
          </div>
        </section>

        <div className="mt-3 flex flex-col gap-3 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleRetake}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Ulangi tes</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <span>Lanjut ke Materi</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Layar identitas (tampil pertama sebelum soal 1)
  if (!hasStarted) {
    return (
      <div className="flex w-full flex-1 flex-col justify-start text-left">
        <header className="mb-3 text-left">
          <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
            Tes gaya belajar
          </h1>
        </header>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
          {/* Kolom kiri: Tentang tes ini */}
          <section className="flex flex-col justify-start rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6">
            <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A] sm:text-[22px]">
              Tentang tes ini
            </h2>

            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
                  <Compass className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold leading-[1.35] text-[#0F172A]">
                    Tujuan
                  </h3>
                  <p className="mt-0.5 text-[15px] leading-[1.5] text-[#475569]">
                    Mengenali kecenderungan gaya belajar Anda, yaitu visual, auditori, atau kinestetik.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
                  <ListChecks className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold leading-[1.35] text-[#0F172A]">
                    Cara menjawab
                  </h3>
                  <p className="mt-0.5 text-[15px] leading-[1.5] text-[#475569]">
                    Pilih satu jawaban yang paling menggambarkan kebiasaan Anda. Tidak ada jawaban benar atau salah.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold leading-[1.35] text-[#0F172A]">
                    Hasil
                  </h3>
                  <p className="mt-0.5 text-[15px] leading-[1.5] text-[#475569]">
                    Hasil tes menjadi rekomendasi penyajian materi yang paling sesuai bagi Anda.
                  </p>
                </div>
              </li>
            </ul>
          </section>

          {/* Kolom kanan: Identitas peserta */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6">
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A] sm:text-[22px]">
                Identitas peserta
              </h2>
              {hasSessionIdentity && (
                <button
                  type="button"
                  onClick={handleClearSessionIdentity}
                  className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:underline min-[1100px]:min-h-0 min-[1100px]:text-[13.5px]"
                >
                  Bukan kamu? Ganti
                </button>
              )}

              <div className="mt-4 space-y-3.5">
                <div>
                  <label
                    htmlFor="student-nama"
                    className="mb-1.5 block text-[15px] font-semibold leading-[1.4] text-[#0F172A] min-[1100px]:text-[14px]"
                  >
                    Nama lengkap
                  </label>
                  <input
                    id="student-nama"
                    type="text"
                    value={identity.nama}
                    onChange={(e) => handleIdentityChange('nama', e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="student-kelas"
                    className="mb-1.5 block text-[15px] font-semibold leading-[1.4] text-[#0F172A] min-[1100px]:text-[14px]"
                  >
                    Kelas
                  </label>
                  <input
                    id="student-kelas"
                    type="text"
                    value={identity.kelas}
                    onChange={(e) => handleIdentityChange('kelas', e.target.value)}
                    placeholder="Contoh: XI-A"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="student-absen"
                    className="mb-1.5 block text-[15px] font-semibold leading-[1.4] text-[#0F172A] min-[1100px]:text-[14px]"
                  >
                    No. absen
                  </label>
                  <input
                    id="student-absen"
                    type="number"
                    min={1}
                    value={identity.noAbsen}
                    onChange={(e) => handleIdentityChange('noAbsen', e.target.value)}
                    placeholder="Contoh: 12"
                    className="tabular-nums min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartTest}
              disabled={!isIdentityValid}
              className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <span>Mulai tes</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        </div>
      </div>
    );
  }

  // Layar soal (1..16) - tidak diubah
  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      <header className="mb-3 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          Tes gaya belajar
        </h1>
      </header>

      <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6 md:min-h-[328px]">
        {/* Progres di bagian atas kartu */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[15px] font-semibold leading-[1.5] text-[#475569] min-[1100px]:text-[14px]">
            <span>Progres pengisian</span>
            <span className="tabular-nums text-blue-700">
              {answeredCount} dari {total} terjawab
            </span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Soal dan 3 pilihan sejajar */}
        <div className="mt-4 flex flex-1 flex-col justify-start">
          <h2 className="text-[19px] font-bold leading-[1.45] text-[#0F172A] sm:text-[22px] sm:leading-[1.5] md:min-h-[66px]">
            {currentQuestion.id}. {currentQuestion.question}
          </h2>

          <div className="mt-3.5 grid flex-1 grid-cols-1 items-stretch gap-2.5 sm:mt-4 sm:gap-3 md:min-h-[144px] md:grid-cols-3 md:gap-4">
            {currentQuestion.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleSelectOption(opt.key)}
                  aria-pressed={isSelected}
                  className={`relative flex min-h-[54px] h-full w-full items-center justify-start rounded-2xl border-2 px-4 py-3.5 pr-10 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 sm:items-start sm:p-[20px] sm:pr-10 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 text-[#0F172A]'
                      : 'border-slate-200 bg-white text-[#1E293B] hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[15px] leading-[1.5] sm:text-[16px]">{opt.text}</span>

                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute right-3.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 text-white sm:top-3.5 sm:translate-y-0"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mt-3.5 flex items-center justify-between gap-3 pb-1">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial sm:px-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Sebelumnya</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={!selectedKey}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial sm:px-6"
        >
          <span>{currentIndex === total - 1 ? 'Lihat hasil' : 'Selanjutnya'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
