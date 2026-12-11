import { ReactNode } from 'react';

interface PageHeaderProps {
  label?: string;
  title: string;
  description: string;
  rightSlot?: ReactNode;
}

export function PageHeader({ label, title, description, rightSlot }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2 text-left">
        {label && (
          <p className="text-[15px] font-semibold leading-[1.4] text-orange-600 min-[1100px]:text-[14px]">
            {label}
          </p>
        )}
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[36px] lg:text-[38px]">
          {title}
        </h1>
        <p className="max-w-[65ch] text-[16px] leading-[1.6] text-[#475569]">
          {description}
        </p>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}
