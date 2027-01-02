import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '@/data/bouquets';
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

/**
 * Streamlined editorial discovery toolbar:
 * Result count + Filter drawer (Colour/Style & Occasion) + Sort,
 * paired with removable active filter chips and a single Clear All control.
 */
export default function FilterBar({
  resultCount,
  activeCategory,
  onCategoryChange,
  activeOccasion,
  onOccasionChange,
  searchQuery,
  onSearchChange,
  showWishlistOnly,
  onClearWishlist,
  sortBy,
  onSortChange,
  onResetAll,
}) {
  const { t } = useTranslation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const secondaryFilterCount =
    (activeCategory !== 'all' ? 1 : 0) + (activeOccasion !== 'all' ? 1 : 0);

  const hasAnyActiveFilter =
    secondaryFilterCount > 0 ||
    Boolean(searchQuery.trim()) ||
    Boolean(showWishlistOnly);

  const handleResetSecondary = () => {
    onCategoryChange('all');
    onOccasionChange('all');
  };

  return (
    <div className="mb-6 space-y-3 md:mb-8">
      {/* Unified Toolbar Row: Result Count + Filter Drawer + Sort */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] tabular-nums text-muted-foreground">
          {t('resultsCount', { count: resultCount })}
        </span>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-[13px] font-medium text-foreground transition-colors duration-150 hover:border-foreground/30 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>{t('filterButton')}</span>
            {secondaryFilterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-botanical px-1 text-[11px] font-medium tabular-nums text-background">
                {secondaryFilterCount}
              </span>
            )}
          </button>

          <div className="w-[144px] sm:w-[172px]">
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
        </div>
      </div>

      {/* Visible Active Filter Chips + Single Clear-All Control */}
      {hasAnyActiveFilter && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {showWishlistOnly && (
            <button
              type="button"
              onClick={onClearWishlist}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] text-foreground transition-colors hover:bg-secondary/80 cursor-pointer"
            >
              <span>{t('favorites')}</span>
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] text-foreground transition-colors hover:bg-secondary/80 cursor-pointer"
            >
              <span>“{searchQuery.trim()}”</span>
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
          {activeCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onCategoryChange('all')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] text-foreground transition-colors hover:bg-secondary/80 cursor-pointer"
            >
              <span>{t(activeCategory)}</span>
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
          {activeOccasion !== 'all' && (
            <button
              type="button"
              onClick={() => onOccasionChange('all')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-[12px] text-foreground transition-colors hover:bg-secondary/80 cursor-pointer"
            >
              <span>{t(`occasions.${activeOccasion}`)}</span>
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetAll}
            className="ml-1 inline-flex h-8 items-center px-2 text-[12px] font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
          >
            {t('clearAllFilters')}
          </button>
        </div>
      )}

      {/* Unified Secondary Filter Drawer (Desktop & Mobile) */}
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

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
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
                        'min-h-[40px] rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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
                        'min-h-[40px] rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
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

          <div className="shrink-0 border-t border-border bg-background px-5 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleResetSecondary}
                className="h-11 rounded-[6px] border border-border text-[13px] font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
              >
                {t('reset')}
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-11 rounded-[6px] bg-botanical text-[13px] font-medium text-background transition-colors hover:bg-botanical/90 cursor-pointer"
              >
                {t('applyFiltersWithCount', { count: resultCount })}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
