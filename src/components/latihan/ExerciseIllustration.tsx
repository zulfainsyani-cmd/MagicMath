import { MissionContextId } from '../../types';

interface ExerciseIllustrationProps {
  contextId: MissionContextId;
}

export function ExerciseIllustration({ contextId }: ExerciseIllustrationProps) {
  switch (contextId) {
    case 'kantin':
      // Kantin sekolah: nampan makanan, gelas minuman, dan catatan menu
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="8" y="34" width="48" height="20" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <path d="M16 34 C16 22, 42 22, 42 34" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
          <rect x="62" y="20" width="16" height="34" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <line x1="66" y1="28" x2="74" y2="28" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="84" y="16" width="22" height="38" rx="5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="89" y1="26" x2="101" y2="26" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="89" y1="34" x2="99" y2="34" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="89" y1="42" x2="97" y2="42" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'perpustakaan':
      // Perpustakaan: rak buku & kartu catatan
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="8" y="16" width="16" height="40" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <line x1="12" y1="24" x2="20" y2="24" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="27" y="12" width="16" height="44" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <line x1="31" y1="20" x2="39" y2="20" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="46" y="19" width="16" height="37" rx="4" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <line x1="50" y1="27" x2="58" y2="27" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="4" y1="58" x2="66" y2="58" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="72" y="18" width="32" height="34" rx="6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="72" y="18" width="32" height="9" rx="4" fill="#64748B" />
          <line x1="78" y1="35" x2="98" y2="35" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="78" y1="43" x2="92" y2="43" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'ekstrakurikuler':
      // Ekstrakurikuler: bola olahraga & diagram kegiatan
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <circle cx="30" cy="36" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <path d="M13 36 H47 M30 18 V54" stroke="#D97706" strokeWidth="1.4" />
          <path d="M18 23 C25 29, 25 43, 18 49" fill="none" stroke="#D97706" strokeWidth="1.4" />
          <path d="M42 23 C35 29, 35 43, 42 49" fill="none" stroke="#D97706" strokeWidth="1.4" />
          <rect x="58" y="16" width="44" height="38" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.6" />
          <rect x="65" y="34" width="8" height="14" rx="2" fill="#94A3B8" />
          <rect x="76" y="26" width="8" height="22" rx="2" fill="#0284C7" />
          <rect x="87" y="30" width="8" height="18" rx="2" fill="#F59E0B" />
        </svg>
      );

    case 'pentas_seni':
      // Pentas seni: kotak perlengkapan, kuas/alat, dan panggung kecil
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="8" y="24" width="32" height="26" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <path d="M8 33 H40" stroke="#D97706" strokeWidth="1.5" />
          <rect x="44" y="18" width="17" height="32" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="49" y="13" width="7" height="5" rx="2" fill="#0284C7" />
          <rect x="68" y="16" width="36" height="36" rx="7" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <path d="M74 30 Q86 22 98 30" fill="none" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="80" cy="40" r="3" fill="#F59E0B" />
          <circle cx="92" cy="40" r="3" fill="#0284C7" />
        </svg>
      );

    case 'koperasi':
      // Koperasi sekolah: buku tulis, penggaris, pensil & label rupiah
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="10" y="16" width="26" height="36" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <line x1="16" y1="25" x2="30" y2="25" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="16" y1="32" x2="26" y2="32" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="43" y="14" width="9" height="38" rx="4.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.6" />
          <rect x="57" y="18" width="12" height="34" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <rect x="75" y="20" width="29" height="28" rx="8" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.6" />
          <text x="89.5" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">
            Rp
          </text>
        </svg>
      );

    case 'bank_sampah':
    default:
      // Bank sampah: wadah pilah + koin nilai tukar
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="10" y="22" width="26" height="32" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="8" y="17" width="30" height="6" rx="3" fill="#0284C7" />
          <rect x="42" y="26" width="26" height="28" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <rect x="40" y="21" width="30" height="6" rx="3" fill="#64748B" />
          <circle cx="88" cy="36" r="16" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
          <text x="88" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            kg
          </text>
        </svg>
      );
  }
}
