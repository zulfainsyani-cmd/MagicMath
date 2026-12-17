interface StemStageIllustrationProps {
  step: number;
}

export function StemStageIllustration({ step }: StemStageIllustrationProps) {
  switch (step) {
    case 1:
      // Tahap 1: Pendataan sampah (3 tempat sampah + timbangan/catatan)
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="16" y="34" width="32" height="54" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
          <rect x="13" y="28" width="38" height="8" rx="3.5" fill="#2563EB" />
          <text x="32" y="65" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1E40AF">Plastik</text>

          <rect x="56" y="40" width="32" height="48" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <rect x="53" y="34" width="38" height="8" rx="3.5" fill="#D97706" />
          <text x="72" y="68" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400E">Kertas</text>

          <rect x="96" y="30" width="32" height="58" rx="6" fill="#D1FAE5" stroke="#059669" strokeWidth="1.8" />
          <rect x="93" y="24" width="38" height="8" rx="3.5" fill="#059669" />
          <text x="112" y="62" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#065F46">Organik</text>

          {/* Papan timbang & catatan */}
          <rect x="144" y="22" width="60" height="68" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
          <rect x="160" y="16" width="28" height="10" rx="4" fill="#2563EB" />
          <line x1="154" y1="42" x2="194" y2="42" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          <line x1="154" y1="54" x2="190" y2="54" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="154" y1="66" x2="186" y2="66" stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="154" y1="78" x2="188" y2="78" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 2:
      // Tahap 2: Menyusun matriks M1 & M2 berordo 3x3
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          {/* Matriks M1 */}
          <path d="M26 24 H18 V86 H26" fill="none" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M88 24 H96 V86 H88" fill="none" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`m1-${r}-${c}`}
                x={27 + c * 20}
                y={30 + r * 18}
                width="16"
                height="13"
                rx="3"
                fill={c === 0 ? '#DBEAFE' : c === 1 ? '#FEF3C7' : '#D1FAE5'}
                stroke="#94A3B8"
                strokeWidth="0.9"
              />
            ))
          )}
          <text x="57" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">M₁ (3×3)</text>

          {/* Matriks M2 */}
          <path d="M132 24 H124 V86 H132" fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M194 24 H202 V86 H194" fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`m2-${r}-${c}`}
                x={133 + c * 20}
                y={30 + r * 18}
                width="16"
                height="13"
                rx="3"
                fill={c === 0 ? '#DBEAFE' : c === 1 ? '#FEF3C7' : '#D1FAE5'}
                stroke="#94A3B8"
                strokeWidth="0.9"
              />
            ))
          )}
          <text x="163" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#C2410C">M₂ (3×3)</text>
        </svg>
      );

    case 3:
      // Tahap 3: Penjumlahan M1 + M2
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="18" y="30" width="46" height="50" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
          <text x="41" y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">M₁</text>

          <circle cx="84" cy="55" r="12" fill="#2563EB" />
          <path d="M79 55 H89 M84 50 V60" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />

          <rect x="104" y="30" width="46" height="50" rx="8" fill="#FFF7ED" stroke="#F97316" strokeWidth="2" />
          <text x="127" y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#C2410C">M₂</text>

          <text x="161" y="60" textAnchor="middle" fontSize="15" fontWeight="800" fill="#475569">=</text>

          <rect x="171" y="24" width="34" height="62" rx="7" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <rect x="177" y="54" width="6" height="22" rx="2" fill="#3B82F6" />
          <rect x="185" y="42" width="6" height="34" rx="2" fill="#F59E0B" />
          <rect x="193" y="34" width="6" height="42" rx="2" fill="#10B981" />
        </svg>
      );

    case 4:
      // Tahap 4: Pengurangan M2 - M1 (positif & negatif)
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="18" y="30" width="46" height="50" rx="8" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2" />
          <text x="41" y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#C2410C">M₂</text>

          <circle cx="84" cy="55" r="12" fill="#EA580C" />
          <path d="M78.5 55 H89.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

          <rect x="104" y="30" width="46" height="50" rx="8" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
          <text x="127" y="60" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">M₁</text>

          {/* Indikator naik / turun */}
          <rect x="164" y="24" width="40" height="27" rx="7" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1.6" />
          <text x="184" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#B91C1C">+ Naik</text>

          <rect x="164" y="59" width="40" height="27" rx="7" fill="#D1FAE5" stroke="#10B981" strokeWidth="1.6" />
          <text x="184" y="77" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">− Turun</text>
        </svg>
      );

    case 5:
      // Tahap 5: Perkalian skalar target turun 20% (0,8 x M1)
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="20" y="32" width="48" height="44" rx="10" fill="#059669" />
          <text x="44" y="59" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF">0,8</text>

          <text x="82" y="60" textAnchor="middle" fontSize="15" fontWeight="800" fill="#047857">×</text>

          <rect x="96" y="32" width="44" height="44" rx="9" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
          <text x="118" y="59" textAnchor="middle" fontSize="14" fontWeight="800" fill="#065F46">M₁</text>

          <rect x="152" y="26" width="52" height="56" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
          <text x="178" y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">−20%</text>
          <path d="M178 53 V71 M171 65 L178 72 L185 65" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 6:
      // Tahap 6: Perkalian matriks nilai jual (M1 x H)
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="16" y="28" width="54" height="52" rx="8" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2" />
          <text x="43" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5B21B6">M₁</text>
          <text x="43" y="68" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7C3AED">3 × 3</text>

          <circle cx="86" cy="54" r="11" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.5" />
          <path d="M82 50 L90 58 M90 50 L82 58" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" />

          <rect x="104" y="28" width="38" height="52" rx="8" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
          <text x="123" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill="#B45309">H</text>
          <text x="123" y="68" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D97706">3 × 1</text>

          <text x="152" y="58" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">=</text>

          <rect x="162" y="28" width="44" height="52" rx="9" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
          <text x="184" y="56" textAnchor="middle" fontSize="13" fontWeight="800" fill="#047857">Rp</text>
          <text x="184" y="70" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#065F46">Nilai jual</text>
        </svg>
      );

    default:
      // Tahap 7: Kesimpulan, usulan & karya kelompok (Poster / Podcast / Alat Peraga)
      return (
        <svg viewBox="0 0 220 110" className="h-full w-full max-w-[200px]" aria-hidden="true">
          <rect x="18" y="22" width="116" height="66" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
          <rect x="28" y="34" width="44" height="24" rx="5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.4" />
          <rect x="33" y="45" width="7" height="9" rx="1.5" fill="#3B82F6" />
          <rect x="43" y="40" width="7" height="14" rx="1.5" fill="#F59E0B" />
          <rect x="53" y="42" width="7" height="12" rx="1.5" fill="#10B981" />
          <line x1="80" y1="38" x2="122" y2="38" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="80" y1="48" x2="116" y2="48" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="68" x2="120" y2="68" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="28" y1="77" x2="104" y2="77" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />

          {/* Medali kesimpulan */}
          <circle cx="172" cy="54" r="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path
            d="M161 54 L169 62 L184 46"
            fill="none"
            stroke="#B45309"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
