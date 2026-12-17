import { BookOpen, HelpCircle } from 'lucide-react';
import { INTRO_MATERIAL_DATA } from '../../data/matrixMaterialData';

export function PemantikPanel() {
  const data = INTRO_MATERIAL_DATA.step1;

  return (
    <div className="flex flex-col justify-start">
      <h2 className="text-[21px] font-bold leading-[1.25] tracking-tight text-[#0F172A] sm:text-[22px]">
        {data.title}
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-stretch">
        {/* KOLOM KIRI: Kartu Cerita */}
        <article className="flex h-full flex-col justify-start rounded-xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-[16px] font-bold text-[#0F172A]">Cerita</h3>
          </div>

          <div className="flex flex-1 flex-col justify-start space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-[15px] leading-[1.65] text-[#334155]">
            {data.storyParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </article>

        {/* KOLOM KANAN: Kartu Pikirkan */}
        <article className="flex h-full flex-col justify-start rounded-xl border border-slate-200 bg-slate-50/75 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-[#B45309]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-[16px] font-bold text-[#0F172A]">Pikirkan</h3>
          </div>

          <ol className="flex flex-1 flex-col justify-between gap-3">
            {data.questions.map((item) => (
              <li
                key={item.id}
                className="flex flex-1 items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-[13.5px] font-bold text-white">
                  {item.id}
                </span>
                <p className="text-[15px] font-medium leading-[1.55] text-[#0F172A]">
                  {item.question}
                </p>
              </li>
            ))}
          </ol>
        </article>
      </div>
    </div>
  );
}
