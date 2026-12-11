import { useState } from 'react';
import { GraduationCap, Mail, User } from 'lucide-react';
import { PROFILE_DATA } from '../../data/stemAndMetaData';

export function ProfilePage() {
  const [imgError, setImgError] = useState(false);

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
    </div>
  );
}
