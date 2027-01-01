import { useTranslation } from 'react-i18next';
import React from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '@/data/bouquets';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export default function FilterBar({
  activeCategory,
  onCategoryChange,
  activeOccasion,
  onOccasionChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
}) {
  const { t } = useTranslation();

  return (
    <div className="mb-8 space-y-3.5">
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label={t('categories')}
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.id)}
                className={cn(
                  'h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {t(cat.id)}
              </button>
            );
          })}
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
          <div className="relative flex-1 lg:w-[290px] xl:w-[320px] lg:flex-none">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder={t('searchHint')}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={t('search')}
              className={cn('pl-10', searchQuery ? 'pr-9' : 'pr-4')}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t('clear')}
                className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="sm:w-[190px]">
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger aria-label={t('sort')}>
                <SelectValue placeholder={t('sortBy')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">{t('featured')}</SelectItem>
                <SelectItem value="price-asc">{t('low')}</SelectItem>
                <SelectItem value="price-desc">{t('high')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Occasion Browsing Strip */}
      <div className="flex items-center gap-2.5 border-t border-border/60 pt-3">
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {t('shopByOccasion')}
        </span>
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
          role="group"
          aria-label={t('shopByOccasion')}
        >
          {OCCASIONS.map((occ) => {
            const active = activeOccasion === occ.id;
            return (
              <button
                key={occ.id}
                type="button"
                aria-pressed={active}
                onClick={() => onOccasionChange(occ.id)}
                className={cn(
                  'h-9 shrink-0 rounded-full px-3.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-terracotta text-white'
                    : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                {t(`occasions.${occ.id}`, occ.label)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
