import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { REFLECTION_DATA } from '../../data/stemAndMetaData';
import { VAK_STYLE_META } from '../../data/vakTestData';
import { PageId, StudentIdentity, VakResult } from '../../types';
import {
  clearStudentIdentity,
  EMPTY_IDENTITY,
  isValidStudentIdentity,
  saveStudentIdentity,
  TEACHER_ENDPOINT,
} from '../../utils/studentStorage';

type SendStatus = 'idle' | 'sending' | 'success' | 'error';

interface ReflectionPageProps {
  vakResult: VakResult | null;
  identity: StudentIdentity;
  onSaveIdentity: (identity: StudentIdentity) => void;
  onNavigate: (page: PageId) => void;
}

export function ReflectionPage({
  vakResult,
  identity,
  onSaveIdentity,
  onNavigate,
}: ReflectionPageProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [q1Understanding, setQ1Understanding] = useState('');
  const [q2Suitability, setQ2Suitability] = useState('');
  const [q2Reason, setQ2Reason] = useState('');
  const [q3Learnings, setQ3Learnings] = useState('');
  const [q4Confidence, setQ4Confidence] = useState<number | null>(null);

  const [isEditingIdentity, setIsEditingIdentity] = useState<boolean>(
    () => !isValidStudentIdentity(identity)
  );
  const [draftIdentity, setDraftIdentity] = useState<StudentIdentity>(identity);
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [step]);

  const effectiveIdentity = isEditingIdentity ? draftIdentity : identity;
  const hasValidIdentity = isValidStudentIdentity(effectiveIdentity);

  const allQuestionsAnswered =
    q1Understanding.trim().length > 0 &&
    q2Suitability.trim().length > 0 &&
    q3Learnings.trim().length > 0 &&
    q4Confidence !== null;

  const canSend =
    hasValidIdentity &&
    allQuestionsAnswered &&
    sendStatus !== 'sending' &&
    sendStatus !== 'success';

  const handleDraftChange = (field: keyof StudentIdentity, value: string) => {
    const nextDraft: StudentIdentity = {
      ...draftIdentity,
      [field]: value,
    };
    setDraftIdentity(nextDraft);

    if (isValidStudentIdentity(nextDraft)) {
      const cleaned: StudentIdentity = {
        nama: nextDraft.nama.trim(),
        kelas: nextDraft.kelas.trim(),
        noAbsen: nextDraft.noAbsen.trim(),
      };
      onSaveIdentity(cleaned);
      saveStudentIdentity(cleaned);
    }
  };

  const handleConfirmIdentity = () => {
    if (!isValidStudentIdentity(draftIdentity)) return;
    const cleaned: StudentIdentity = {
      nama: draftIdentity.nama.trim(),
      kelas: draftIdentity.kelas.trim(),
      noAbsen: draftIdentity.noAbsen.trim(),
    };
    onSaveIdentity(cleaned);
    saveStudentIdentity(cleaned);
    setDraftIdentity(cleaned);
    setIsEditingIdentity(false);
  };

  const handleResetIdentity = () => {
    clearStudentIdentity();
    onSaveIdentity(EMPTY_IDENTITY);
    setDraftIdentity(EMPTY_IDENTITY);
    setIsEditingIdentity(true);
  };

  const handleGoToStep = (nextStep: 1 | 2 | 3 | 4) => {
    if (isEditingIdentity && isValidStudentIdentity(draftIdentity)) {
      handleConfirmIdentity();
    }
    setStep(nextStep);
  };

  const handleSendReflection = async () => {
    if (!canSend || q4Confidence === null) return;

    const cleanedIdentity: StudentIdentity = {
      nama: effectiveIdentity.nama.trim(),
      kelas: effectiveIdentity.kelas.trim(),
      noAbsen: effectiveIdentity.noAbsen.trim(),
    };

    onSaveIdentity(cleanedIdentity);
    saveStudentIdentity(cleanedIdentity);
    setDraftIdentity(cleanedIdentity);
    setIsEditingIdentity(false);

    const gayaDominan =
      vakResult?.completed && vakResult.dominantStyles.length > 0
        ? vakResult.dominantStyles.map((s) => VAK_STYLE_META[s].label).join(', ')
        : '';

    setSendStatus('sending');
    try {
      await fetch(TEACHER_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({
          jenis: 'refleksi',
          nama: cleanedIdentity.nama,
          kelas: cleanedIdentity.kelas,
          noAbsen: Number(cleanedIdentity.noAbsen),
          gayaDominan,
          bagianMateri: q1Understanding.trim(),
          kesesuaian: q2Suitability,
          alasan: q2Reason.trim(),
          pelajaran: q3Learnings.trim(),
          keyakinan: q4Confidence,
        }),
      });
      setSendStatus('success');
    } catch {
      setSendStatus('error');
    }
  };

  const progressPct = Math.round((step / 4) * 100);

  return (
    <div className="mb-auto w-full pb-3 sm:pb-4">
      <header className="mb-2.5 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          Refleksi
        </h1>
      </header>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-5 md:min-h-[420px]"
      >
        {/* Identitas siswa di atas pertanyaan */}
        {!isEditingIdentity && isValidStudentIdentity(identity) ? (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[15px] text-[#334155] min-[1100px]:text-[14px]">
            <p className="leading-[1.4]">
              Atas nama: <span className="font-semibold text-[#0F172A]">{identity.nama.trim()}</span>
              , Kelas <span className="font-semibold text-[#0F172A]">{identity.kelas.trim()}</span>
              , No. absen{' '}
              <span className="font-semibold text-[#0F172A]">{identity.noAbsen.trim()}</span>
            </p>
            <button
              type="button"
              onClick={handleResetIdentity}
              className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-0 min-[1100px]:text-[13.5px]"
            >
              Bukan kamu? Ganti
            </button>
          </div>
        ) : (
          <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_auto] sm:gap-2">
              <div>
                <label
                  htmlFor="refl-nama"
                  className="mb-1 block text-[15px] font-semibold text-[#334155] min-[1100px]:text-[12.5px]"
                >
                  Nama lengkap
                </label>
                <input
                  id="refl-nama"
                  type="text"
                  value={draftIdentity.nama}
                  onChange={(e) => handleDraftChange('nama', e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 min-[1100px]:min-h-[38px] min-[1100px]:text-[14px]"
                />
              </div>

              <div>
                <label
                  htmlFor="refl-kelas"
                  className="mb-1 block text-[15px] font-semibold text-[#334155] min-[1100px]:text-[12.5px]"
                >
                  Kelas
                </label>
                <input
                  id="refl-kelas"
                  type="text"
                  value={draftIdentity.kelas}
                  onChange={(e) => handleDraftChange('kelas', e.target.value)}
                  placeholder="Contoh: XI-A"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 min-[1100px]:min-h-[38px] min-[1100px]:text-[14px]"
                />
              </div>

              <div>
                <label
                  htmlFor="refl-absen"
                  className="mb-1 block text-[15px] font-semibold text-[#334155] min-[1100px]:text-[12.5px]"
                >
                  No. absen
                </label>
                <input
                  id="refl-absen"
                  type="number"
                  min={1}
                  value={draftIdentity.noAbsen}
                  onChange={(e) => handleDraftChange('noAbsen', e.target.value)}
                  placeholder="Contoh: 12"
                  className="tabular-nums min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[15px] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 min-[1100px]:min-h-[38px] min-[1100px]:text-[14px]"
                />
              </div>

              <button
                type="button"
                onClick={handleConfirmIdentity}
                disabled={!isValidStudentIdentity(draftIdentity)}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[38px] min-[1100px]:text-[13.5px]"
              >
                Simpan
              </button>
            </div>
          </div>
        )}

        <div className="mb-3 space-y-1.5">
          <div className="flex items-center justify-between text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]">
            <span>Pertanyaan {step} dari 4</span>
            <span className="tabular-nums text-blue-700">{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div key={step} className="animate-tab-fade flex flex-1 flex-col">
          {step === 1 && (
            <div className="flex flex-1 flex-col gap-2.5">
              <label
                htmlFor="refl-q1"
                className="block text-[17px] font-semibold leading-[1.35] text-[#0F172A] sm:text-[18px]"
              >
                1. Bagian materi mana yang paling kamu pahami, dan mana yang masih sulit?
              </label>
              <textarea
                id="refl-q1"
                rows={4}
                value={q1Understanding}
                onChange={(e) => setQ1Understanding(e.target.value)}
                placeholder="Contoh: saya sudah paham penjumlahan dan skalar, tetapi masih perlu latihan pada perkalian matriks."
                className="min-h-[120px] w-full flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-[15px] leading-[1.6] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-[16px]"
              />
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-1 flex-col gap-2.5">
              <span className="block text-[17px] font-semibold leading-[1.35] text-[#0F172A] sm:text-[18px]">
                2. Apakah media pembelajaran yang disajikan sesuai dengan gaya belajarmu dan membantu pemahamanmu terhadap materi?
              </span>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {REFLECTION_DATA.suitabilityOptions.map((option) => {
                  const selected = q2Suitability === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setQ2Suitability(option)}
                      className={`min-h-[44px] w-full rounded-xl border px-3 py-2 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-[1100px]:text-[14px] ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="refl-q2-reason"
                  className="block text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]"
                >
                  Tuliskan alasanmu:
                </label>
                <textarea
                  id="refl-q2-reason"
                  rows={3}
                  value={q2Reason}
                  onChange={(e) => setQ2Reason(e.target.value)}
                  placeholder="Ceritakan bagian mana yang paling membantumu."
                  className="mt-1 h-[96px] w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3 text-[15px] leading-[1.55] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-[15.5px]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-1 flex-col gap-2.5">
              <label
                htmlFor="refl-q3"
                className="block text-[17px] font-semibold leading-[1.35] text-[#0F172A] sm:text-[18px]"
              >
                3. Apa yang kamu pelajari setelah menggunakan media ini?
              </label>
              <textarea
                id="refl-q3"
                rows={4}
                value={q3Learnings}
                onChange={(e) => setQ3Learnings(e.target.value)}
                placeholder="Tuliskan hal baru yang kamu pelajari tentang operasi matriks maupun penerapannya."
                className="min-h-[120px] w-full flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-[15px] leading-[1.6] text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-[16px]"
              />
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-1 flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <span className="block text-[17px] font-semibold leading-[1.35] text-[#0F172A] sm:text-[18px]">
                  4. Seberapa yakin kamu mengerjakan operasi matriks sendiri sekarang? (Skala 1 sampai 4)
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {REFLECTION_DATA.confidenceLabels.map((item) => {
                    const active = q4Confidence === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setQ4Confidence(item.value)}
                        className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-left text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-[1100px]:text-[14px] ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white text-[#0F172A] hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 pt-3">
                {sendStatus === 'success' && (
                  <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-emerald-700 min-[1100px]:text-[14px]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Refleksimu sudah terkirim. Terima kasih!</span>
                  </span>
                )}

                {sendStatus === 'error' && (
                  <span className="text-[15px] font-semibold text-rose-700 min-[1100px]:text-[14px]">
                    Gagal mengirim, coba lagi
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSendReflection}
                  disabled={!canSend}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:text-[14.5px] ${
                    sendStatus === 'success'
                      ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                      : sendStatus === 'sending'
                      ? 'cursor-wait bg-blue-400 text-white'
                      : !canSend
                      ? 'cursor-not-allowed bg-slate-300 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {sendStatus === 'sending'
                      ? 'Mengirim...'
                      : sendStatus === 'error'
                      ? 'Coba lagi'
                      : 'Kirim refleksi'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-auto pt-3">
          <div className="flex flex-col gap-2.5 border-t border-slate-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => handleGoToStep((step - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => handleGoToStep((step + 1) as 1 | 2 | 3 | 4)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
              >
                <span>Lanjut</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('profil')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
              >
                <span>Lihat profil pembuat</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
