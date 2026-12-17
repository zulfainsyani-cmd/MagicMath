import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, GraduationCap, Mail, User } from 'lucide-react';
import { PROFILE_DATA } from '../../data/stemAndMetaData';

export function ProfilePage() {
  const [imgError, setImgError] = useState(false);
  const [showSources, setShowSources] = useState(false);

  const initials = PROFILE_DATA.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const showPhoto = Boolean(PROFILE_DATA.avatarImage.trim()) && !imgError;

  return (
    <div className="mb-auto w-full pb-8 sm:pb-10">
      <header className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[36px] lg:text-[38px]">
          Profil
        </h1>
      </header>

      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-8">
        <div className="flex flex-col items-start gap-6 lg:flex-row">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-32 sm:w-32">
            {showPhoto ? (
              <img
                src={PROFILE_DATA.avatarImage}
                alt={`Foto profil ${PROFILE_DATA.name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full origin-[50%_22%] scale-[1.3] object-cover object-[58%_50%]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-2.5">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-200 text-[26px] font-bold tracking-wide text-[#475569] sm:text-[28px]">
                  {initials || <User className="h-10 w-10 text-[#475569]" />}
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 text-left">
            <h2 className="text-[24px] font-semibold leading-[1.25] text-[#0F172A] sm:text-[28px]">
              {PROFILE_DATA.name}
            </h2>
            <p className="mt-1.5 text-[15px] font-semibold text-orange-600 min-[1100px]:text-[14px]">
              NIM: {PROFILE_DATA.nim}
            </p>
            <p className="mt-1 text-[16px] font-semibold text-blue-700">
              {PROFILE_DATA.program}, {PROFILE_DATA.university}
            </p>
            <p className="mt-3.5 max-w-[70ch] text-[15px] leading-[1.6] text-[#475569] sm:text-[16px]">
              {PROFILE_DATA.aboutMedia}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 items-stretch gap-4 border-t border-slate-200 pt-5 lg:grid-cols-2">
          <div className="flex h-full items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <GraduationCap className="mt-0.5 h-6 w-6 shrink-0 text-blue-600" />
            <div className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium text-[#64748B] min-[1100px]:text-[13px]">
                Dosen pembimbing
              </span>
              <div className="mt-1 flex flex-col gap-1">
                {PROFILE_DATA.advisors.map((advisorName) => (
                  <span
                    key={advisorName}
                    className="block text-[15px] font-medium leading-snug text-[#0F172A] [overflow-wrap:anywhere] sm:text-[16px]"
                  >
                    {advisorName}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex h-full items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Mail className="mt-0.5 h-6 w-6 shrink-0 text-orange-600" />
            <div className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium text-[#64748B] min-[1100px]:text-[13px]">
                Kontak
              </span>
              <a
                href={`mailto:${PROFILE_DATA.contact}`}
                className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-medium leading-snug text-[#0F172A] no-underline transition-colors hover:text-blue-700 focus:outline-none focus-visible:underline [overflow-wrap:anywhere] sm:text-[16px] lg:whitespace-nowrap min-[1100px]:mt-1 min-[1100px]:block min-[1100px]:min-h-0"
              >
                {PROFILE_DATA.contact}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Bar Sumber & Referensi yang Dapat Dibuka / Disembunyikan */}
      <section className="mt-4 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        <button
          type="button"
          onClick={() => setShowSources((prev) => !prev)}
          aria-expanded={showSources}
          aria-controls="profile-sources-panel"
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <span className="block text-[15px] font-bold text-[#0F172A] sm:text-[15.5px]">
                Sumber &amp; referensi website
              </span>
              <span className="block text-[13px] text-[#64748B]">
                Daftar pustaka materi serta aset yang digunakan pada media pembelajaran
              </span>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-semibold text-[#334155]">
            <span>{showSources ? 'Sembunyikan' : 'Tampilkan'}</span>
            {showSources ? (
              <ChevronUp className="h-4 w-4 text-[#475569]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#475569]" aria-hidden="true" />
            )}
          </span>
        </button>

        {showSources && (
          <div
            id="profile-sources-panel"
            className="animate-tab-fade space-y-4 border-t border-slate-200 px-5 py-4 sm:px-6 sm:py-5"
          >
            <div>
              <h3 className="mb-2.5 text-[13px] font-bold uppercase tracking-wide text-[#475569]">
                Daftar pustaka &amp; referensi
              </h3>
              <ol className="space-y-2.5">
                {PROFILE_DATA.references.map((ref, idx) => (
                  <li
                    key={ref.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/75 p-3.5"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-600 text-[12px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold leading-snug text-[#0F172A]">
                        {ref.title}
                      </p>
                      <p className="mt-0.5 text-[13.5px] leading-snug text-[#475569]">
                        {ref.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="mb-2.5 text-[13px] font-bold uppercase tracking-wide text-[#475569]">
                Sumber aset &amp; media web
              </h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PROFILE_DATA.webSources.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-slate-50/75 p-3.5"
                  >
                    <p className="text-[12.5px] font-semibold text-[#64748B]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[14px] font-semibold leading-snug text-[#0F172A]">
                      {item.source}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
