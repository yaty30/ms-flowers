import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, ArrowUpRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/commerce';

export default function SearchOverlay({ open, onOpenChange, products }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(trimmed) ||
        p.subtitle.toLowerCase().includes(trimmed) ||
        p.description.toLowerCase().includes(trimmed) ||
        p.metafields.wrapping?.toLowerCase().includes(trimmed) ||
        p.metafields.stems.some((s) => s.toLowerCase().includes(trimmed)) ||
        p.metafields.occasions?.some((o) => o.toLowerCase().includes(trimmed)),
    );
  }, [products, trimmed]);

  const handleClose = () => {
    onOpenChange(false);
    setQuery('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-4 bottom-auto md:top-16 md:translate-y-0 max-w-[820px] rounded-2xl p-0">
        <DialogTitle className="sr-only">{t('search')}</DialogTitle>
        <DialogDescription className="sr-only">
          {t('searchOverlayHint')}
        </DialogDescription>

        <div className="border-b border-border/80 px-5 py-4 pr-16">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchOverlayPlaceholder')}
              aria-label={t('search')}
              className="h-11 bg-background pl-10 pr-10 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t('clear')}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-secondary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta">
              {trimmed
                ? t('searchResultsCount', { count: results.length })
                : t('popularArrangements')}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {t('noResults')}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {results.map((item) => (
                <Link
                  key={item.id}
                  to={'/products/' + encodeURIComponent(item.handle)}
                  onClick={handleClose}
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border/80 bg-studio">
                    <img
                      src={item.featuredImage?.url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-2.5 flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <div className="truncate font-serif text-lg font-medium leading-tight group-hover:text-terracotta">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
                        {formatMoney(item.priceRange.minVariantPrice)}
                      </div>
                    </div>
                    <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
