import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, ArrowUpRight, ArrowRight, Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/commerce';
import { searchProducts } from '@/lib/search';

const RECENT_STORAGE_KEY = 'ms_flowers_recent_searches_v1';
const MAX_RECENT = 5;

function loadRecentSearches() {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === 'string' && item.trim()).slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

export default function SearchOverlay({
  open,
  onOpenChange,
  products,
  onApplySearch,
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
  const inputRef = useRef(null);

  const trimmed = query.trim();

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RECENT_STORAGE_KEY,
        JSON.stringify(recentSearches),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [recentSearches]);

  const suggestions = useMemo(() => {
    const list = t('searchSuggestions', { returnObjects: true });
    return Array.isArray(list) ? list : [];
  }, [t]);

  const results = useMemo(() => {
    if (!trimmed) return products.slice(0, 4);
    return searchProducts(products, trimmed);
  }, [products, trimmed]);

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [
        clean,
        ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
      ];
      return next.slice(0, MAX_RECENT);
    });
  };

  const removeRecent = (term) => {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
  };

  const handleClose = () => {
    onOpenChange(false);
    setQuery('');
  };

  const handleSelectProduct = () => {
    if (trimmed) saveRecent(trimmed);
    handleClose();
  };

  const handleApplyToCollection = () => {
    if (!trimmed) return;
    saveRecent(trimmed);
    onApplySearch?.(trimmed);
    handleClose();
  };

  const handlePickChip = (term) => {
    setQuery(term);
    inputRef.current?.focus();
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (trimmed) {
      handleApplyToCollection();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-4 bottom-auto md:top-14 md:translate-y-0 max-w-[860px] rounded-2xl border-border bg-background p-0">
        <DialogTitle className="sr-only">{t('search')}</DialogTitle>
        <DialogDescription className="sr-only">
          {t('searchOverlayHint')}
        </DialogDescription>

        <form
          onSubmit={handleFormSubmit}
          className="border-b border-border px-5 py-4 pr-16"
        >
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={inputRef}
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchOverlayPlaceholder')}
              aria-label={t('search')}
              className="h-11 border-border/90 bg-card pl-10 pr-20 text-sm text-foreground placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label={t('clear')}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 hidden select-none items-center gap-0.5 rounded border border-border bg-secondary/70 px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground sm:inline-flex">
                ⌘K
              </kbd>
            )}
          </div>
        </form>

        <div className="max-h-[72dvh] overflow-y-auto px-5 py-5 space-y-6">
          {/* Empty-query discovery: Recent searches + Quick suggestions */}
          {!trimmed && (
            <div className="space-y-4">
              {recentSearches.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {t('searchRecent')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRecentSearches([])}
                      className="min-h-[32px] px-2 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline cursor-pointer"
                    >
                      {t('searchClearRecent')}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <span
                        key={term}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-border bg-secondary/60 pl-3.5 pr-1.5 text-xs text-foreground transition-colors hover:bg-secondary"
                      >
                        <button
                          type="button"
                          onClick={() => handlePickChip(term)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 cursor-pointer"
                        >
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.6} />
                          <span>{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeRecent(term)}
                          aria-label={t('clear')}
                          className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.length > 0 && (
                <div>
                  <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {t('searchSuggestionsTitle')}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handlePickChip(term)}
                        className="min-h-[36px] rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-foreground transition-colors duration-150 hover:border-foreground/30 hover:bg-secondary cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Results or Popular Arrangements */}
          <div>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-terracotta">
                {trimmed
                  ? t('searchResultsCount', { count: results.length })
                  : t('popularArrangements')}
              </span>
              {trimmed && results.length > 0 && onApplySearch && (
                <button
                  type="button"
                  onClick={handleApplyToCollection}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground underline-offset-4 transition-colors hover:text-terracotta hover:underline cursor-pointer"
                >
                  <span>{t('searchViewAll', { count: results.length })}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-secondary/40 px-5 py-9 text-center">
                <p className="font-serif text-xl text-foreground">
                  {t('noResults')}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {t('searchTrySuggestions')}
                </p>
                {suggestions.length > 0 && (
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {suggestions.slice(0, 5).map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handlePickChip(term)}
                        className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
                {results.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    to={'/products/' + encodeURIComponent(item.handle)}
                    onClick={handleSelectProduct}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-studio">
                      <img
                        src={item.featuredImage?.url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-2.5 flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="truncate font-serif text-[17px] font-medium leading-snug text-foreground transition-colors group-hover:text-terracotta">
                          {item.title}
                        </div>
                        <div className="mt-0.5 truncate text-[12px] text-muted-foreground">
                          {item.subtitle}
                        </div>
                        <div className="mt-1 text-[13px] font-medium tabular-nums text-foreground">
                          {formatMoney(item.priceRange.minVariantPrice)}
                        </div>
                      </div>
                      <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
