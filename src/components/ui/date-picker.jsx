import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  formatDeliveryDate,
  getDeliveryDateRange,
  parseIsoDate,
  toIsoDate,
} from '@/lib/deliveryDates';
import { cn } from '@/lib/utils';

const ZH_WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function DeliveryDatePicker({
  value,
  onChange,
  placeholder,
  compact = false,
  align = 'start',
  className,
  id,
  ariaLabel,
}) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  const { minDate, maxDate } = useMemo(() => getDeliveryDateRange(), []);
  const selectedDate = useMemo(() => parseIsoDate(value), [value]);
  const isZh = i18n.language?.startsWith('zh');

  const formatters = useMemo(() => {
    if (!isZh) return undefined;
    return {
      formatCaption: (date) =>
        `${date.getFullYear()}年 ${date.getMonth() + 1}月`,
      formatWeekdayName: (date) => ZH_WEEKDAYS[date.getDay()],
    };
  }, [isZh]);

  const handleSelect = (day) => {
    if (!day) return;
    onChange?.(toIsoDate(day));
    setOpen(false);
  };

  const displayLabel = value
    ? formatDeliveryDate(value, i18n.language)
    : placeholder || t('selectDeliveryDate');

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {compact ? (
          <button
            id={id}
            type="button"
            aria-label={ariaLabel || t('expectedDeliveryDate')}
            className={cn(
              'inline-flex min-h-[30px] items-center gap-1.5 rounded-[5px] px-1.5 py-0.5 text-[12px] text-muted-foreground transition-colors duration-150 hover:bg-secondary/80 hover:text-foreground cursor-pointer',
              className,
            )}
          >
            <CalendarIcon
              className="h-3.5 w-3.5 shrink-0 text-botanical"
              strokeWidth={1.5}
            />
            <span className="tabular-nums text-foreground">{displayLabel}</span>
            <ChevronDown className="h-3 w-3 shrink-0 opacity-70" strokeWidth={1.6} />
          </button>
        ) : (
          <button
            id={id}
            type="button"
            aria-label={ariaLabel || t('expectedDeliveryDate')}
            className={cn(
              'flex h-11 w-full items-center justify-between gap-2 rounded-[6px] border border-border bg-card px-3.5 text-[14px] text-foreground transition-colors duration-150 hover:border-foreground/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
              !value && 'text-muted-foreground',
              className,
            )}
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <CalendarIcon
                className="h-4 w-4 shrink-0 text-botanical"
                strokeWidth={1.5}
              />
              <span className="tabular-nums">{displayLabel}</span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.5}
            />
          </button>
        )}
      </PopoverTrigger>

      <PopoverContent align={align} className="w-[288px] p-3">
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate || minDate}
          startMonth={new Date(minDate.getFullYear(), minDate.getMonth(), 1)}
          endMonth={new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)}
          disabled={[{ before: minDate }, { after: maxDate }]}
          formatters={formatters}
          onSelect={handleSelect}
        />
        <div className="mt-2 border-t border-border pt-2 text-[11px] leading-relaxed text-muted-foreground">
          {t('deliveryLeadTimeNote')}
        </div>
      </PopoverContent>
    </Popover>
  );
}
