interface ExerciseIllustrationProps {
  questionId: number;
}

export function ExerciseIllustration({ questionId }: ExerciseIllustrationProps) {
  switch (questionId) {
    case 1:
      // Perpustakaan: 3 jenis buku & kartu catatan perpustakaan (tanpa simbol operasi)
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

    case 2:
      // Ekstrakurikuler olahraga: bola & grafik peserta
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

    case 3:
      // Pentas seni: kotak konsumsi, botol minum, dan ikon kalender 2 hari (tanpa simbol 2x)
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="8" y="24" width="32" height="26" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <path d="M8 33 H40" stroke="#D97706" strokeWidth="1.5" />
          <rect x="44" y="18" width="17" height="32" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="49" y="13" width="7" height="5" rx="2" fill="#0284C7" />
          <rect x="68" y="16" width="36" height="36" rx="7" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="68" y="16" width="36" height="10" rx="4" fill="#475569" />
          <text x="86" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F172A">
            2 hr
          </text>
        </svg>
      );

    case 4:
      // Koperasi sekolah: buku, pulpen, penggaris & label rupiah netral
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

    case 5:
      // Bank sampah: wadah pilah + label nilai rupiah netral
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="10" y="22" width="26" height="32" rx="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="8" y="17" width="30" height="6" rx="3" fill="#0284C7" />
          <rect x="42" y="26" width="26" height="28" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <rect x="40" y="21" width="30" height="6" rx="3" fill="#64748B" />
          <circle cx="88" cy="36" r="16" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.8" />
          <text x="88" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B45309">
            Rp
          </text>
        </svg>
      );

    case 6:
      // Cek kesalahan skalar: kaca pembesar memeriksa elemen matriks
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="10" y="14" width="46" height="40" rx="8" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
          <rect x="17" y="21" width="13" height="11" rx="3" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="35" y="21" width="13" height="11" rx="3" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.4" />
          <rect x="17" y="36" width="13" height="11" rx="3" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="35" y="36" width="13" height="11" rx="3" fill="#FFFFFF" stroke="#CBD5E1" />
          <circle cx="78" cy="30" r="14" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <line x1="88" y1="40" x2="98" y2="50" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <text x="78" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2626">
            ?
          </text>
        </svg>
      );

    default:
      // Soal 7: Syarat ordo perkalian matriks 2x3 x 2x3
      return (
        <svg viewBox="0 0 112 68" className="h-[54px] w-[90px] shrink-0" aria-hidden="true">
          <rect x="8" y="18" width="38" height="30" rx="7" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <text x="27" y="37" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F172A">
            2 × 3
          </text>
          <text x="56" y="37" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748B">
            ×
          </text>
          <rect x="66" y="18" width="38" height="30" rx="7" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
          <text x="85" y="37" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F172A">
            2 × 3
          </text>
        </svg>
      );
  }
}
