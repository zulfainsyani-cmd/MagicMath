import { LearningStyle } from '../../types';

export function StemStyleIllustration({ style }: { style: LearningStyle }) {
  if (style === 'visual') {
    // Visual: Matriks berwarna, diagram batang, dan poster proyek
    return (
      <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
        {/* Papan matriks warna 3x3 */}
        <rect x="20" y="24" width="104" height="96" rx="10" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
        <text x="72" y="40" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1D4ED8">
          Matriks M₁
        </text>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`v-${r}-${c}`}
              x={30 + c * 30}
              y={48 + r * 21}
              width="24"
              height="15"
              rx="4"
              fill={c === 0 ? '#DBEAFE' : c === 1 ? '#FEF3C7' : '#D1FAE5'}
              stroke={c === 0 ? '#60A5FA' : c === 1 ? '#FBBF24' : '#34D399'}
              strokeWidth="1.2"
            />
          ))
        )}

        {/* Panah ke poster & diagram batang */}
        <path d="M132 72 H152" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M147 66 L154 72 L147 78"
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Poster diagram batang */}
        <rect x="160" y="20" width="100" height="104" rx="10" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
        <rect x="172" y="32" width="76" height="10" rx="4" fill="#2563EB" />
        <rect x="174" y="52" width="72" height="58" rx="6" fill="#FFFFFF" stroke="#BFDBFE" />
        <rect x="184" y="80" width="12" height="22" rx="3" fill="#3B82F6" />
        <rect x="204" y="66" width="12" height="36" rx="3" fill="#F59E0B" />
        <rect x="224" y="72" width="12" height="30" rx="3" fill="#10B981" />
      </svg>
    );
  }

  if (style === 'auditori') {
    // Auditori: Diskusi lisan, wawancara, dan rekaman podcast matriks
    return (
      <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
        {/* Gelembung diskusi */}
        <rect x="20" y="24" width="96" height="44" rx="10" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
        <path d="M40 68 L34 78 L52 68" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" strokeLinejoin="round" />
        <line x1="34" y1="40" x2="98" y2="40" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="34" y1="52" x2="82" y2="52" stroke="#FCD34D" strokeWidth="2.6" strokeLinecap="round" />

        <rect x="34" y="84" width="84" height="34" rx="9" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1.8" />
        <text x="76" y="105" textAnchor="middle" fontSize="10" fontWeight="800" fill="#9A3412">
          Podcast 3–5 mnt
        </text>

        {/* Mikrofon & gelombang suara */}
        <rect x="150" y="24" width="108" height="96" rx="14" fill="#FFF7ED" stroke="#FB923C" strokeWidth="2" />
        <rect x="192" y="38" width="24" height="38" rx="12" fill="#EA580C" />
        <path
          d="M182 64 C182 80, 226 80, 226 64"
          fill="none"
          stroke="#C2410C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <line x1="204" y1="78" x2="204" y2="94" stroke="#C2410C" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="190" y1="94" x2="218" y2="94" stroke="#C2410C" strokeWidth="2.6" strokeLinecap="round" />

        {/* Gelombang suara kiri & kanan */}
        <path d="M170 48 C165 56, 165 66, 170 74" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M238 48 C243 56, 243 66, 238 74" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  // Kinestetik: Timbang langsung & papan kardus matriks + keping tutup botol
  return (
    <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
      {/* Papan kardus matriks 3x3 */}
      <rect x="22" y="22" width="136" height="100" rx="10" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
      <rect x="32" y="32" width="116" height="80" rx="7" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <circle
            key={`k-${r}-${c}`}
            cx={53 + c * 37}
            cy={48 + r * 24}
            r="9.5"
            fill={c === 0 ? '#3B82F6' : c === 1 ? '#F59E0B' : '#10B981'}
          />
        ))
      )}

      {/* Keping angka & timbangan */}
      <rect x="172" y="28" width="88" height="44" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
      <text x="216" y="47" textAnchor="middle" fontSize="10" fontWeight="800" fill="#065F46">
        Alat Peraga
      </text>
      <text x="216" y="61" textAnchor="middle" fontSize="9" fontWeight="700" fill="#047857">
        Kardus &amp; Tutup Botol
      </text>

      <circle cx="192" cy="100" r="16" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
      <text x="192" y="104" textAnchor="middle" fontSize="10" fontWeight="800" fill="#065F46">
        kg
      </text>
      <circle cx="236" cy="100" r="16" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
      <text x="236" y="104" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">
        M₁
      </text>
    </svg>
  );
}
