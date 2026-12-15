import { CSSProperties, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/navigationData';
import { PageId } from '../types';

const LOGO_ROW_HEIGHT_DESKTOP = '40px';
const LOGO_ROW_HEIGHT_MOBILE = '32px';
const KAMPUS_LOGO_HEIGHT_DESKTOP = '40px';
const KAMPUS_LOGO_HEIGHT_MOBILE = '32px';
const PRODI_LOGO_HEIGHT_DESKTOP = '40px';
const PRODI_LOGO_HEIGHT_MOBILE = '32px';
const KAMPUS_OFFSET_Y = '0px'; // positif = turun, negatif = naik
const PRODI_OFFSET_Y = '3px'; // positif = turun, negatif = naik

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [campusLogoError, setCampusLogoError] = useState(false);
  const [prodiLogoError, setProdiLogoError] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const logoVars = {
    '--logo-row-h': LOGO_ROW_HEIGHT_MOBILE,
    '--logo-row-h-lg': LOGO_ROW_HEIGHT_DESKTOP,
    '--kampus-h': KAMPUS_LOGO_HEIGHT_MOBILE,
    '--kampus-h-lg': KAMPUS_LOGO_HEIGHT_DESKTOP,
    '--prodi-h': PRODI_LOGO_HEIGHT_MOBILE,
    '--prodi-h-lg': PRODI_LOGO_HEIGHT_DESKTOP,
  } as CSSProperties;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 xl:gap-5 xl:px-8">
        <button
          type="button"
          onClick={() => handleSelect('beranda')}
          aria-label="Beranda Magic Math"
          style={logoVars}
          className="flex min-w-0 items-center gap-[8px] whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 min-[1100px]:shrink-0 min-[1100px]:gap-[10px]"
        >
          {(!campusLogoError || !prodiLogoError) && (
            <div className="flex h-[var(--logo-row-h)] shrink-0 items-center gap-[8px] min-[1100px]:h-[var(--logo-row-h-lg)] min-[1100px]:gap-[10px]">
              {!campusLogoError && (
                <div className="flex h-[var(--logo-row-h)] shrink-0 items-center min-[1100px]:h-[var(--logo-row-h-lg)]">
                  <img
                    src="/assets/aistudio/logo_unimus_baru_cee38717.png"
                    alt="Logo Universitas Muhammadiyah Semarang"
                    onError={() => setCampusLogoError(true)}
                    style={{ transform: `translateY(${KAMPUS_OFFSET_Y})` }}
                    className="block h-[var(--kampus-h)] w-auto shrink-0 object-contain min-[1100px]:h-[var(--kampus-h-lg)]"
                  />
                </div>
              )}
              {!campusLogoError && !prodiLogoError && (
                <span
                  aria-hidden="true"
                  className="h-[70%] w-px shrink-0 bg-slate-200"
                />
              )}
              {!prodiLogoError && (
                <div className="flex h-[var(--logo-row-h)] shrink-0 items-center min-[1100px]:h-[var(--logo-row-h-lg)]">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-15_at_09.00.24_f30c7378.jpeg"
                    alt="Logo Program Studi Pendidikan Matematika"
                    onError={() => setProdiLogoError(true)}
                    style={{ transform: `translateY(${PRODI_OFFSET_Y})` }}
                    className="block h-[var(--prodi-h)] w-auto shrink-0 object-contain min-[1100px]:h-[var(--prodi-h-lg)]"
                  />
                </div>
              )}
            </div>
          )}
          {(!campusLogoError || !prodiLogoError) && (
            <span
              aria-hidden="true"
              className="hidden h-[calc(var(--logo-row-h-lg)*0.7)] w-px shrink-0 bg-slate-200 min-[1100px]:block"
            />
          )}
          <span className="hidden items-center text-[20px] font-bold leading-none tracking-tight text-blue-600 min-[1100px]:inline-flex min-[1100px]:h-[var(--logo-row-h-lg)]">
            Magic Math
          </span>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 min-[1100px]:flex xl:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative shrink-0 whitespace-nowrap rounded-xl px-2 py-2 text-[14px] font-semibold leading-none transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 xl:px-2.5 xl:text-[14.5px] ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-[#334155] hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0.5 h-0.5 rounded-full bg-blue-600 xl:inset-x-2.5"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#0F172A] hover:bg-slate-100 min-[1100px]:hidden focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Menu ponsel"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 shadow-sm min-[1100px]:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 py-2 text-left text-[15px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-[#334155] hover:bg-slate-50'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-[15px] font-semibold text-orange-600">Aktif</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
