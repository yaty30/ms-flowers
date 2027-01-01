import React from 'react';
import { DayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Calendar({ className, classNames, ...props }) {
  return (
    <DayPicker
      showOutsideDays={false}
      className={cn('p-1 select-none', className)}
      classNames={{
        months: 'relative flex flex-col gap-3',
        month: 'space-y-3',
        month_caption:
          'relative flex h-9 items-center justify-center px-8 text-[14px] font-medium text-foreground',
        caption_label: 'font-serif text-[17px] font-medium tracking-[0.02em]',
        nav: 'absolute inset-x-0 top-0 z-10 flex h-9 items-center justify-between pointer-events-none',
        button_previous:
          'pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-30 cursor-pointer',
        button_next:
          'pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-30 cursor-pointer',
        month_grid: 'w-full border-collapse',
        weekdays: 'grid grid-cols-7',
        weekday:
          'flex h-8 w-9 items-center justify-center text-[11px] font-medium text-muted-foreground',
        weeks: 'mt-1 flex flex-col gap-1',
        week: 'grid grid-cols-7',
        day: 'flex h-9 w-9 items-center justify-center p-0 text-[13px] tabular-nums',
        day_button:
          'inline-flex h-9 w-9 items-center justify-center rounded-md text-[13px] font-normal text-foreground transition-colors duration-150 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        selected:
          '[&>button]:bg-botanical [&>button]:text-background [&>button]:font-medium [&>button]:hover:bg-botanical/90',
        today:
          '[&>button]:underline [&>button]:underline-offset-4 [&>button]:decoration-terracotta',
        disabled:
          '[&>button]:pointer-events-none [&>button]:text-muted-foreground/35 [&>button]:line-through [&>button]:decoration-muted-foreground/25',
        outside: 'opacity-40',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
          ) : (
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          ),
      }}
      {...props}
    />
  );
}
