'use client';

import { cn } from '@/lib/utils';

export interface FilterOption {
  value: string;
  label: string;
  dotColor?: string;
}

interface FilterPillsProps {
  options: FilterOption[];
  selected: string;
  onSelect: (value: string) => void;
  className?: string;
}

export default function FilterPills({
  options,
  selected,
  onSelect,
  className,
}: FilterPillsProps) {
  return (
    <div
      className={cn(
        'no-scrollbar flex items-center gap-2 overflow-x-auto pb-1',
        className
      )}
    >
      {options.map((opt) => {
        const active = selected === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-tight transition-all active:scale-95',
              active
                ? 'bg-[#0F172A] text-white shadow-sm'
                : 'border border-slate-200/80 bg-white/90 text-slate-600 backdrop-blur-md hover:bg-white'
            )}
          >
            {opt.dotColor && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: opt.dotColor }}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}