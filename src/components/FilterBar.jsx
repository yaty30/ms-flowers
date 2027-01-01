import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '@/data/bouquets';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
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
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeFilterCount =
    (activeCategory !== 'all' ? 1 : 0) + (activeOccasion !== 'all' ? 1 : 0);

  const handleResetFilters = () => {
    onCategoryChange('all');
    onOccasionChange('all');
  };

  return (
    <div className="mb-6 md:mb-8">
      {/* Mobile: Compact single-row Filter + Sort (no redundant inline search) */}
      <div className="space-y-3 md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>{t('filterButton')}</span>
            {activeFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-botanical px-1 text-[11px] font-medium tabular-nums text-background">
                {activeFilterCount}
              </span>
            )}
          </button>

          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger aria-label={t('sort')} className="h-10 text-[13px]">
              <SelectValue placeholder={t('sortBy')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">{t('featured')}</SelectItem>
              <SelectItem value="price-asc">{t('low')}</SelectItem>
              <SelectItem value="price-desc">{t('high')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Active filter chips on mobile for one-tap removal */}
        {(activeFilterCount > 0 || searchQuery.trim()) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-secondary px-2.5 text-[11px] text-foreground cursor-pointer"
              >
                <span>“{searchQuery.trim()}”</span>
                <X className="h-3 w-3 text-muted-foreground" />
              </button>
            )}
            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => onCategoryChange('all')}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-secondary px-2.5 text-[11px] text-foreground cursor-pointer"
              >
                <span>{t(activeCategory)}</span>
                <X className="h-3 w-3 text-muted-foreground" />
              </button>
            )}
            {activeOccasion !== 'all' && (
              <button
                type="button"
                onClick={() => onOccasionChange('all')}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-secondary px-2.5 text-[11px] text-foreground cursor-pointer"
              >
                <span>{t(`occasions.${activeOccasion}`)}</span>
                <X className="h-3 w-3 text-muted-foreground" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop: Wrapped Style/Colour + Search + Sort, and Occasion strip (zero clipping) */}
      <div className="hidden space-y-3.5 md:block">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label={t('styleAndColour')}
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
                    'h-9 shrink-0 rounded-full border px-4 text-[13px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active
                      ? 'border-botanical bg-botanical text-background'
                      : 'border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                  )}
                >
                  {cat.id === 'all' ? t('allStyles') : t(cat.id)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-[240px] lg:w-[270px]">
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
                className={cn('h-9 pl-10 text-[13px]', searchQuery ? 'pr-9' : 'pr-4')}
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

            <div className="w-[180px]">
              <Select value={sortBy} onValueChange={onSortChange}>
                <SelectTrigger aria-label={t('sort')} className="h-9 text-[13px]">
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

        {/* Occasion Browsing Strip (wrapped — never clips) */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
          <span className="mr-1 shrink-0 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {t('shopByOccasion')}
          </span>
          <div
            className="flex flex-wrap items-center gap-1.5"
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
                    'h-8 shrink-0 rounded-full px-3.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active
                      ? 'bg-terracotta text-white'
                      : 'bg-secondary/75 text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {t(`occasions.${occ.id}`, occ.label)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Secondary Filter Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className="bg-background">
          <SheetHeader className="shrink-0 bg-background">
            <SheetTitle className="font-serif text-[22px] font-normal text-foreground">
              {t('filterTitle')}
            </SheetTitle>
            <SheetDescription className="sr-only">
              {t('filterDescription')}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            {/* Style & Colour */}
            <div>
              <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {t('styleAndColour')}
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onCategoryChange(cat.id)}
                      className={cn(
                        'min-h-[38px] rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-botanical bg-botanical text-background'
                          : 'border-border bg-card text-foreground hover:bg-secondary',
                      )}
                    >
                      {cat.id === 'all' ? t('allStyles') : t(cat.id)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Occasion */}
            <div className="border-t border-border pt-5">
              <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {t('shopByOccasion')}
              </div>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => {
                  const active = activeOccasion === occ.id;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onOccasionChange(occ.id)}
                      className={cn(
                        'min-h-[38px] rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-terracotta bg-terracotta text-white'
                          : 'border-border bg-card text-foreground hover:bg-secondary',
                      )}
                    >
                      {t(`occasions.${occ.id}`, occ.label)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-border bg-background px-5 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleResetFilters}
                className="h-11 rounded-[6px] border border-border text-[13px] font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
              >
                {t('reset')}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-11 rounded-[6px] bg-botanical text-[13px] font-medium text-background transition-colors hover:bg-botanical/90 cursor-pointer"
              >
                {t('applyFilters')}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
