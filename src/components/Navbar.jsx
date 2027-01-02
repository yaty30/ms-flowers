import { Link } from 'react-router-dom';
import LanguagePicker from './LanguagePicker';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import { Heart, ShoppingBag, Menu, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export default function Navbar({
  wishlistCount,
  showWishlistOnly,
  onToggleWishlistFilter,
  onOpenSearch,
}) {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalQuantity, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 h-[68px] border-b border-border bg-background/92 backdrop-blur-md lg:h-[72px]">
      <div className="page-container grid h-full grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left: Mobile menu button / Desktop restrained navigation */}
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={t('toggleMenu')}
          >
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Button>

          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label={t('nav')}
          >
            <Link
              to="/#collection"
              className="text-[12px] font-medium tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {t('collection')}
            </Link>
            <Link
              to="/#care-guide"
              className="text-[12px] font-medium tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {t('care')}
            </Link>
            <Link
              to="/track-order"
              className="text-[12px] font-medium tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {t('trackOrder')}
            </Link>
            <Link
              to="/about"
              className="text-[12px] font-medium tracking-[0.1em] uppercase text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              {t('about')}
            </Link>
          </nav>
        </div>

        {/* Center: Refined MS Flowers wordmark */}
        <Link
          to="/#top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex flex-col items-center text-center"
        >
          <span className="whitespace-nowrap font-serif text-[1.25rem] font-medium uppercase tracking-[0.16em] text-foreground transition-colors duration-150 group-hover:text-terracotta sm:text-[1.65rem] sm:tracking-[0.22em] leading-none">
            MS Flowers
          </span>
        </Link>

        {/* Right: Language + Search + Saved + Bag */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
          <div className="hidden lg:block">
            <LanguagePicker />
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 sm:h-10 sm:w-10"
            onClick={onOpenSearch}
            aria-label={t('search')}
            title={`${t('search')} (⌘K)`}
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'relative h-9 w-9 sm:h-10 sm:w-10',
              showWishlistOnly && 'bg-secondary text-terracotta',
            )}
            onClick={onToggleWishlistFilter}
            aria-pressed={showWishlistOnly}
            aria-label={t('filterSaved')}
            title={t('saved')}
          >
            <Heart
              className="h-[18px] w-[18px]"
              strokeWidth={1.5}
              fill={showWishlistOnly ? 'currentColor' : 'none'}
            />
            {wishlistCount > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-medium text-primary-foreground">
                {wishlistCount}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 sm:h-10 sm:w-10"
            onClick={openCart}
            aria-label={t('openBag')}
            title={t('bag')}
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {totalQuantity > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-olive px-1 text-[10px] font-medium text-primary-foreground">
                {totalQuantity}
              </span>
            )}
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle className="font-serif text-xl font-medium uppercase tracking-[0.2em] text-foreground">
              MS Flowers
            </SheetTitle>
            <SheetDescription className="sr-only">
              {t('mobileMenu')}
            </SheetDescription>
          </SheetHeader>
          <nav className="flex flex-col gap-1 p-5" aria-label={t('mobileNav')}>
            <Link
              to="/#collection"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('collection')}
            </Link>
            <Link
              to="/#care-guide"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('flowerCare')}
            </Link>
            <Link
              to="/track-order"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('trackOrder')}
            </Link>
            <Link
              to="/about"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('about')}
            </Link>
            <Link
              to="/faqs"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('faqPage.navLabel')}
            </Link>
            <Link
              to="/contact"
              className="rounded-lg px-3 py-3 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              {t('contactPage.navLabel')}
            </Link>
            <div className="mt-3 border-t border-border pt-4">
              <LanguagePicker />
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
