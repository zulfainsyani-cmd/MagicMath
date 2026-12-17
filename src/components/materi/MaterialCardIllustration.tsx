import { LearningStyle, MatrixOpId } from '../../types';

export type MaterialIllustrationKind =
  | { group: 'intro'; step: 1 | 2 | 3 }
  | { group: 'style'; op: MatrixOpId; style: LearningStyle };

const OP_SYMBOL: Record<MatrixOpId, string> = {
  penjumlahan: 'A + B',
  pengurangan: 'A − B',
  skalar: 'k · A',
  perkalian: 'A × B',
};

export function MaterialCardIllustration({
  kind,
}: {
  kind: MaterialIllustrationKind;
}) {
  if (kind.group === 'intro') {
    if (kind.step === 1) {
      // Apersepsi: Timbang & pilah sampah sekolah -> tabel data
      return (
        <svg
          viewBox="0 0 280 144"
          className="h-full w-full max-w-[260px]"
          aria-hidden="true"
        >
          {/* Tempat sampah Plastik (Biru) */}
          <rect x="18" y="48" width="38" height="62" rx="7" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <rect x="14" y="42" width="46" height="9" rx="4" fill="#2563EB" />
          <rect x="28" y="36" width="18" height="6" rx="3" fill="#1D4ED8" />
          <text x="37" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">2,5</text>
          <text x="37" y="96" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#1D4ED8">Plastik</text>

          {/* Tempat sampah Kertas (Oranye) */}
          <rect x="64" y="54" width="38" height="56" rx="7" fill="#FFEDD5" stroke="#EA580C" strokeWidth="2" />
          <rect x="60" y="48" width="46" height="9" rx="4" fill="#EA580C" />
          <rect x="74" y="42" width="18" height="6" rx="3" fill="#C2410C" />
          <text x="83" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">1,8</text>
          <text x="83" y="98" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#C2410C">Kertas</text>

          {/* Tempat sampah Organik (Hijau) */}
          <rect x="110" y="42" width="38" height="68" rx="7" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <rect x="106" y="36" width="46" height="9" rx="4" fill="#059669" />
          <rect x="120" y="30" width="18" height="6" rx="3" fill="#047857" />
          <text x="129" y="71" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">3,0</text>
          <text x="129" y="94" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#047857">Organik</text>

          {/* Panah konversi data */}
          <path d="M156 74 H176" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M171 68 L178 74 L171 80" fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Papan catatan tabel */}
          <rect x="184" y="28" width="80" height="88" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="208" y="21" width="32" height="12" rx="4" fill="#2563EB" />
          <line x1="194" y1="48" x2="254" y2="48" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="194" y="56" width="16" height="16" rx="4" fill="#EFF6FF" />
          <rect x="216" y="56" width="16" height="16" rx="4" fill="#FFF7ED" />
          <rect x="238" y="56" width="16" height="16" rx="4" fill="#ECFDF5" />
          <text x="202" y="67" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1D4ED8">2,5</text>
          <text x="224" y="67" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#C2410C">1,8</text>
          <text x="246" y="67" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">3,0</text>
          <rect x="194" y="80" width="16" height="16" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="216" y="80" width="16" height="16" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="238" y="80" width="16" height="16" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
          <text x="202" y="91" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">2,0</text>
          <text x="224" y="91" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">2,2</text>
          <text x="246" y="91" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">2,8</text>
        </svg>
      );
    }

    if (kind.step === 2) {
      // Mengingat kembali: Matriks 2x3 dengan sorotan baris, kolom, dan sel a12
      return (
        <svg
          viewBox="0 0 280 144"
          className="h-full w-full max-w-[260px]"
          aria-hidden="true"
        >
          {/* Kurung siku matriks */}
          <path d="M58 28 H46 V116 H58" fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M222 28 H234 V116 H222" fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />

          {/* Sorotan Baris 1 (Biru mendatar) */}
          <rect x="58" y="36" width="164" height="32" rx="8" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="1.8" />
          {/* Sorotan Kolom 2 (Oranye tegak) */}
          <rect x="120" y="32" width="40" height="78" rx="8" fill="#FFEDD5" fillOpacity="0.65" stroke="#EA580C" strokeWidth="1.6" strokeDasharray="3 2" />

          {/* Sel baris 1 */}
          <rect x="66" y="42" width="38" height="20" rx="5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.2" />
          <rect x="121" y="42" width="38" height="20" rx="5" fill="#059669" />
          <rect x="176" y="42" width="38" height="20" rx="5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.2" />
          <text x="85" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">2,5</text>
          <text x="140" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">1,8</text>
          <text x="195" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">3,0</text>

          {/* Sel baris 2 */}
          <rect x="66" y="82" width="38" height="20" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="121" y="82" width="38" height="20" rx="5" fill="#FFF7ED" stroke="#FB923C" strokeWidth="1.4" />
          <rect x="176" y="82" width="38" height="20" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="85" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">2,0</text>
          <text x="140" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">2,2</text>
          <text x="195" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">2,8</text>

          {/* Label penjelas */}
          <text x="20" y="55" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2563EB">Baris</text>
          <text x="140" y="21" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#EA580C">Kolom</text>
          <text x="140" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Ordo 2 × 3 · a₁₂ = 1,8</text>
        </svg>
      );
    }

    // Kaitan STEM: S-T-E-M terhubung dengan matriks
    return (
      <svg
        viewBox="0 0 280 144"
        className="h-full w-full max-w-[260px]"
        aria-hidden="true"
      >
        {/* Garis penghubung ke pusat */}
        <line x1="70" y1="42" x2="140" y2="72" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="210" y1="42" x2="140" y2="72" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="70" y1="102" x2="140" y2="72" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="210" y1="102" x2="140" y2="72" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 3" />

        {/* S - Science */}
        <rect x="24" y="20" width="66" height="40" rx="10" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.8" />
        <circle cx="42" cy="40" r="11" fill="#2563EB" />
        <text x="42" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">S</text>
        <text x="69" y="43" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E3A8A">Science</text>

        {/* T - Technology */}
        <rect x="190" y="20" width="66" height="40" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="1.8" />
        <circle cx="208" cy="40" r="11" fill="#EA580C" />
        <text x="208" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">T</text>
        <text x="235" y="43" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7C2D12">Tech</text>

        {/* E - Engineering */}
        <rect x="24" y="84" width="66" height="40" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
        <circle cx="42" cy="104" r="11" fill="#059669" />
        <text x="42" y="108" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">E</text>
        <text x="69" y="107" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#064E3B">Eng.</text>

        {/* M - Mathematics */}
        <rect x="190" y="84" width="66" height="40" rx="10" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="1.8" />
        <circle cx="208" cy="104" r="11" fill="#7C3AED" />
        <text x="208" y="108" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">M</text>
        <text x="235" y="107" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4C1D95">Math</text>

        {/* Inti matriks di tengah */}
        <rect x="112" y="46" width="56" height="52" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.2" />
        <path d="M124 56 H119 V88 H124" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <path d="M156 56 H161 V88 H156" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <rect x="127" y="61" width="11" height="11" rx="2.5" fill="#DBEAFE" />
        <rect x="142" y="61" width="11" height="11" rx="2.5" fill="#FFEDD5" />
        <rect x="127" y="75" width="11" height="11" rx="2.5" fill="#D1FAE5" />
        <rect x="142" y="75" width="11" height="11" rx="2.5" fill="#EDE9FE" />
      </svg>
    );
  }

  // Gaya Belajar (Visual, Auditori, Kinestetik) sesuai operasi aktif
  if (kind.style === 'visual') {
    if (kind.op === 'penjumlahan' || kind.op === 'pengurangan') {
      const isAdd = kind.op === 'penjumlahan';
      const opSign = isAdd ? '+' : '−';
      const primary = isAdd ? '#2563EB' : '#EA580C';
      const soft = isAdd ? '#DBEAFE' : '#FFEDD5';
      const lighter = isAdd ? '#EFF6FF' : '#FFF7ED';
      const numsA = isAdd ? ['3', '5', '2', '7'] : ['9', '6', '8', '4'];
      const numsB = isAdd ? ['4', '1', '6', '3'] : ['4', '2', '3', '6'];
      const numsR = isAdd ? ['7', '6', '8', '10'] : ['5', '4', '5', '-2'];

      return (
        <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
          {/* Matriks A */}
          <path d="M22 36 H15 V108 H22" fill="none" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M68 36 H75 V108 H68" fill="none" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="24" y="42" width="18" height="24" rx="5" fill={primary} />
          <rect x="46" y="42" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <rect x="24" y="74" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <rect x="46" y="74" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <text x="33" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">{numsA[0]}</text>
          <text x="55" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsA[1]}</text>
          <text x="33" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsA[2]}</text>
          <text x="55" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsA[3]}</text>

          <circle cx="91" cy="72" r="10" fill={soft} />
          <text x="91" y="76" textAnchor="middle" fontSize="14" fontWeight="800" fill={primary}>{opSign}</text>

          {/* Matriks B */}
          <path d="M114 36 H107 V108 H114" fill="none" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M160 36 H167 V108 H160" fill="none" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="116" y="42" width="18" height="24" rx="5" fill={primary} />
          <rect x="138" y="42" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <rect x="116" y="74" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <rect x="138" y="74" width="18" height="24" rx="5" fill={lighter} stroke={soft} strokeWidth="1.2" />
          <text x="125" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">{numsB[0]}</text>
          <text x="147" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsB[1]}</text>
          <text x="125" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsB[2]}</text>
          <text x="147" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">{numsB[3]}</text>

          <text x="183" y="77" textAnchor="middle" fontSize="16" fontWeight="800" fill="#64748B">=</text>

          {/* Hasil */}
          <path d="M206 36 H199 V108 H206" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M254 36 H261 V108 H254" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="208" y="42" width="19" height="24" rx="5" fill={soft} stroke={primary} strokeWidth="1.6" />
          <rect x="231" y="42" width="19" height="24" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="208" y="74" width="19" height="24" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="231" y="74" width="19" height="24" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <text x="217.5" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill={primary}>{numsR[0]}</text>
          <text x="240.5" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{numsR[1]}</text>
          <text x="217.5" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{numsR[2]}</text>
          <text x="240.5" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{numsR[3]}</text>
        </svg>
      );
    }

    if (kind.op === 'skalar') {
      return (
        <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
          <rect x="22" y="52" width="40" height="40" rx="11" fill="#2563EB" />
          <text x="42" y="78" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FFFFFF">3</text>

          <path d="M66 64 C84 48, 96 48, 110 52" fill="none" stroke="#60A5FA" strokeWidth="2.2" strokeDasharray="4 2" />
          <path d="M66 80 C84 96, 96 96, 110 92" fill="none" stroke="#60A5FA" strokeWidth="2.2" strokeDasharray="4 2" />
          <circle cx="88" cy="72" r="10" fill="#DBEAFE" />
          <text x="88" y="77" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1D4ED8">×</text>

          <path d="M126 36 H118 V108 H126" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M174 36 H182 V108 H174" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="128" y="42" width="19" height="24" rx="5" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="151" y="42" width="19" height="24" rx="5" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="128" y="74" width="19" height="24" rx="5" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="151" y="74" width="19" height="24" rx="5" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
          <text x="137.5" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">2</text>
          <text x="160.5" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">5</text>
          <text x="137.5" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">-1</text>
          <text x="160.5" y="90" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">4</text>

          <text x="195" y="77" textAnchor="middle" fontSize="15" fontWeight="800" fill="#64748B">=</text>

          <path d="M214 36 H207 V108 H214" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M258 36 H265 V108 H258" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="215" y="42" width="19" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.4" />
          <rect x="237" y="42" width="19" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.4" />
          <rect x="215" y="74" width="19" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.4" />
          <rect x="237" y="74" width="19" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.4" />
          <text x="224.5" y="58" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">6</text>
          <text x="246.5" y="58" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">15</text>
          <text x="224.5" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">-3</text>
          <text x="246.5" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1D4ED8">12</text>
        </svg>
      );
    }

    // Perkalian matriks: Baris biru x Kolom oranye = Sel hijau
    return (
      <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
        <path d="M20 38 H13 V106 H20" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M84 38 H91 V106 H84" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="21" y="43" width="62" height="22" rx="6" fill="#2563EB" />
        <text x="33" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">2</text>
        <text x="52" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">3</text>
        <text x="71" y="58" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">1</text>
        <rect x="23" y="75" width="16" height="20" rx="4" fill="#EFF6FF" />
        <rect x="44" y="75" width="16" height="20" rx="4" fill="#EFF6FF" />
        <rect x="65" y="75" width="16" height="20" rx="4" fill="#EFF6FF" />
        <text x="31" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E40AF">4</text>
        <text x="52" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E40AF">0</text>
        <text x="73" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E40AF">2</text>

        <text x="104" y="77" textAnchor="middle" fontSize="15" fontWeight="800" fill="#64748B">×</text>

        <path d="M124 32 H117 V112 H124" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M164 32 H171 V112 H164" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="125" y="36" width="18" height="72" rx="6" fill="#F97316" />
        <text x="134" y="52" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">1</text>
        <text x="134" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">3</text>
        <text x="134" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">2</text>
        <rect x="147" y="40" width="16" height="17" rx="4" fill="#FFF7ED" />
        <rect x="147" y="63" width="16" height="17" rx="4" fill="#FFF7ED" />
        <rect x="147" y="86" width="16" height="17" rx="4" fill="#FFF7ED" />
        <text x="155" y="52" textAnchor="middle" fontSize="9" fontWeight="700" fill="#9A3412">2</text>
        <text x="155" y="75" textAnchor="middle" fontSize="9" fontWeight="700" fill="#9A3412">1</text>
        <text x="155" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#9A3412">4</text>

        <text x="186" y="77" textAnchor="middle" fontSize="15" fontWeight="800" fill="#64748B">=</text>

        <path d="M208 40 H201 V104 H208" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M256 40 H263 V104 H256" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="210" y="46" width="20" height="22" rx="5" fill="#059669" />
        <rect x="234" y="46" width="20" height="22" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
        <rect x="210" y="74" width="20" height="22" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
        <rect x="234" y="74" width="20" height="22" rx="5" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="220" y="61" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">13</text>
        <text x="244" y="61" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">?</text>
        <text x="220" y="89" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">?</text>
        <text x="244" y="89" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">?</text>
      </svg>
    );
  }

  if (kind.style === 'auditori') {
    return (
      <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
        {/* Kartu pemutar audio */}
        <rect x="24" y="28" width="232" height="88" rx="14" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="2" />
        {/* Tombol play oranye */}
        <circle cx="62" cy="72" r="21" fill="#D97706" />
        <path d="M57 62 L73 72 L57 82 Z" fill="#FFFFFF" />

        {/* Gelombang suara */}
        <rect x="98" y="64" width="5" height="16" rx="2.5" fill="#F59E0B" />
        <rect x="108" y="54" width="5" height="36" rx="2.5" fill="#D97706" />
        <rect x="118" y="46" width="5" height="52" rx="2.5" fill="#B45309" />
        <rect x="128" y="58" width="5" height="28" rx="2.5" fill="#F59E0B" />
        <rect x="138" y="50" width="5" height="44" rx="2.5" fill="#D97706" />
        <rect x="148" y="62" width="5" height="20" rx="2.5" fill="#FBBF24" />
        <rect x="158" y="54" width="5" height="36" rx="2.5" fill="#D97706" />

        {/* Kotak not musik & rumus operasi */}
        <rect x="178" y="44" width="64" height="56" rx="10" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.5" />
        <circle cx="201" cy="64" r="4" fill="#B45309" />
        <path d="M204 64 V49 L218 47 V61" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="215" cy="61" r="4" fill="#B45309" />
        <text x="210" y="88" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#92400E">
          {OP_SYMBOL[kind.op]}
        </text>
      </svg>
    );
  }

  // Kinestetik: Kotak hasil dengan ubin angka yang diseret/dipasangkan
  return (
    <svg viewBox="0 0 280 144" className="h-full w-full max-w-[260px]" aria-hidden="true">
      {/* Matriks target */}
      <path d="M52 24 H42 V86 H52" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M138 24 H148 V86 H138" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" />

      <rect x="58" y="28" width="34" height="24" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
      <text x="75" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">8</text>

      <rect x="98" y="28" width="34" height="24" rx="6" fill="#FFFFFF" stroke="#059669" strokeWidth="1.8" strokeDasharray="4 2.5" />
      <text x="115" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">?</text>

      <rect x="58" y="58" width="34" height="24" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
      <text x="75" y="74" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">5</text>

      <rect x="98" y="58" width="34" height="24" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.8" />
      <text x="115" y="74" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">10</text>

      {/* Ubin yang sedang diseret ke slot kosong */}
      <path d="M180 62 C164 46, 150 40, 134 40" fill="none" stroke="#10B981" strokeWidth="2" strokeDasharray="4 2.5" />
      <path d="M140 35 L133 40 L140 45" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="176" y="44" width="44" height="32" rx="8" fill="#059669" />
      <text x="198" y="65" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">9</text>

      {/* Bank angka di bawah */}
      <rect x="44" y="100" width="192" height="28" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.6" />
      <rect x="54" y="105" width="34" height="18" rx="4" fill="#F1F5F9" />
      <rect x="96" y="105" width="34" height="18" rx="4" fill="#D1FAE5" stroke="#10B981" strokeWidth="1.2" />
      <rect x="138" y="105" width="34" height="18" rx="4" fill="#F1F5F9" />
      <rect x="180" y="105" width="46" height="18" rx="4" fill="#ECFDF5" />
      <text x="71" y="117" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">5</text>
      <text x="113" y="117" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">9</text>
      <text x="155" y="117" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">12</text>
      <text x="203" y="117" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">{OP_SYMBOL[kind.op]}</text>
    </svg>
  );
}
