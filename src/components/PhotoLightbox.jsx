import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const MIN_SCALE = 1;
const MAX_SCALE = 3.5;
const DOUBLE_TAP_SCALE = 2.25;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getTouchDistance(t1, t2) {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

export default function PhotoLightbox({
  open,
  onOpenChange,
  title,
  images,
  activeImage,
  angle,
  onCycleAngle,
}) {
  const { t } = useTranslation();
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [interacting, setInteracting] = useState(false);

  const stageRef = useRef(null);
  const gestureRef = useRef({
    mode: null, // 'pinch' | 'pan' | 'swipe'
    startScale: 1,
    startDist: 0,
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    lastTapTime: 0,
    lastTapX: 0,
    lastTapY: 0,
  });

  const clampOffset = useCallback((x, y, targetScale) => {
    if (targetScale <= 1) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    const maxX = rect ? ((targetScale - 1) * rect.width) / 2 : 240;
    const maxY = rect ? ((targetScale - 1) * rect.height) / 2 : 240;
    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    };
  }, []);

  const resetZoom = useCallback(() => {
    setInteracting(false);
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  // Reset zoom when closed or when switching angles
  useEffect(() => {
    resetZoom();
  }, [open, activeImage?.url, resetZoom]);

  const zoomToPoint = useCallback(
    (targetScale, clientX, clientY) => {
      const nextScale = clamp(targetScale, MIN_SCALE, MAX_SCALE);
      setInteracting(false);
      if (nextScale <= 1.02) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        return;
      }
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || clientX == null || clientY == null) {
        setScale(nextScale);
        setOffset((prev) => clampOffset(prev.x, prev.y, nextScale));
        return;
      }
      const cx = clientX - (rect.left + rect.width / 2);
      const cy = clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / scale;
      const nextX = offset.x * ratio - cx * (ratio - 1);
      const nextY = offset.y * ratio - cy * (ratio - 1);
      setScale(nextScale);
      setOffset(clampOffset(nextX, nextY, nextScale));
    },
    [scale, offset.x, offset.y, clampOffset],
  );

  const stepZoom = (delta) => {
    const next = clamp(Math.round((scale + delta) * 100) / 100, MIN_SCALE, MAX_SCALE);
    zoomToPoint(next);
  };

  // Touch gestures: 2-finger pinch, 1-finger pan when zoomed, 1-finger swipe when 1x, double-tap zoom
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      gestureRef.current = {
        ...gestureRef.current,
        mode: 'pinch',
        startScale: scale,
        startDist: dist,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
        startX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        startY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
      setInteracting(true);
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = Date.now();
      const dt = now - gestureRef.current.lastTapTime;
      const distTap = Math.hypot(
        touch.clientX - gestureRef.current.lastTapX,
        touch.clientY - gestureRef.current.lastTapY,
      );

      if (dt < 280 && distTap < 36) {
        gestureRef.current.lastTapTime = 0;
        if (scale > 1.1) {
          resetZoom();
        } else {
          zoomToPoint(DOUBLE_TAP_SCALE, touch.clientX, touch.clientY);
        }
        return;
      }

      gestureRef.current = {
        ...gestureRef.current,
        mode: scale > 1.02 ? 'pan' : 'swipe',
        startX: touch.clientX,
        startY: touch.clientY,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
        lastTapTime: now,
        lastTapX: touch.clientX,
        lastTapY: touch.clientY,
      };
      if (scale > 1.02) setInteracting(true);
    }
  };

  const handleTouchMove = (e) => {
    const g = gestureRef.current;
    if (g.mode === 'pinch' && e.touches.length === 2 && g.startDist > 0) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const nextScale = clamp(
        g.startScale * (dist / g.startDist),
        MIN_SCALE,
        MAX_SCALE,
      );
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const dx = midX - g.startX;
      const dy = midY - g.startY;
      setScale(nextScale);
      setOffset(clampOffset(g.startOffsetX + dx, g.startOffsetY + dy, nextScale));
      return;
    }

    if (g.mode === 'pan' && e.touches.length === 1 && scale > 1.02) {
      const dx = e.touches[0].clientX - g.startX;
      const dy = e.touches[0].clientY - g.startY;
      setOffset(clampOffset(g.startOffsetX + dx, g.startOffsetY + dy, scale));
    }
  };

  const handleTouchEnd = (e) => {
    const g = gestureRef.current;
    if (g.mode === 'swipe' && e.changedTouches.length === 1 && scale <= 1.02) {
      const dx = e.changedTouches[0].clientX - g.startX;
      const dy = e.changedTouches[0].clientY - g.startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) && images.length > 1) {
        onCycleAngle(dx < 0 ? 1 : -1);
      }
    }

    if (e.touches.length < 2) {
      setInteracting(false);
      if (scale < 1.05) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
      g.mode = null;
    }
  };

  // Mouse drag pan & double-click zoom + wheel/trackpad zoom for desktop
  const handleMouseDown = (e) => {
    if (e.button !== 0 || scale <= 1.02) return;
    e.preventDefault();
    gestureRef.current = {
      ...gestureRef.current,
      mode: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
    setInteracting(true);
  };

  const handleMouseMove = (e) => {
    const g = gestureRef.current;
    if (g.mode !== 'pan' || scale <= 1.02) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    setOffset(clampOffset(g.startOffsetX + dx, g.startOffsetY + dy, scale));
  };

  const handleMouseUp = () => {
    if (gestureRef.current.mode === 'pan') {
      gestureRef.current.mode = null;
      setInteracting(false);
    }
  };

  const handleDoubleClick = (e) => {
    if (scale > 1.1) {
      resetZoom();
    } else {
      zoomToPoint(DOUBLE_TAP_SCALE, e.clientX, e.clientY);
    }
  };

  const handleWheel = (e) => {
    if (Math.abs(e.deltaY) < 1) return;
    const factor = e.ctrlKey ? -e.deltaY * 0.01 : -e.deltaY * 0.0025;
    const next = clamp(scale + factor, MIN_SCALE, MAX_SCALE);
    zoomToPoint(next, e.clientX, e.clientY);
  };

  const zoomPercent = Math.round(scale * 100);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="inset-0 left-0 top-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none border-none bg-studio shadow-none md:left-0 md:top-0 md:max-h-dvh md:translate-x-0 md:translate-y-0 md:rounded-none">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">
          {t('zoomHint')}
        </DialogDescription>

        <div
          ref={stageRef}
          className={cn(
            'relative flex h-full w-full touch-none items-center justify-center overflow-hidden select-none',
            scale > 1.02
              ? interacting
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in',
          )}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDoubleClick={handleDoubleClick}
          onWheel={handleWheel}
        >
          {activeImage && (
            <img
              src={activeImage.url}
              alt={activeImage.altText || title}
              draggable={false}
              style={{
                transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              }}
              className={cn(
                'max-h-[84dvh] max-w-[94vw] object-contain object-center will-change-transform',
                !interacting && 'transition-transform duration-200 ease-out',
              )}
            />
          )}

          {/* Angle arrows (shown when not zoomed in so petals stay unobstructed) */}
          {images.length > 1 && scale <= 1.05 &&
            [-1, 1].map((step) => (
              <button
                key={step}
                type="button"
                aria-label={t(step < 0 ? 'prev' : 'next')}
                onClick={(e) => {
                  e.stopPropagation();
                  onCycleAngle(step);
                }}
                className={cn(
                  'absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/90 text-foreground backdrop-blur-xs transition-colors duration-150 hover:bg-background cursor-pointer',
                  step < 0 ? 'left-3 sm:left-5' : 'right-3 sm:right-5',
                )}
              >
                {step < 0 ? (
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
                ) : (
                  <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
                )}
              </button>
            ))}

          {/* Bottom-center gesture hint & zoom controls */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-[calc(18px+env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-background/92 px-2 py-1 text-xs text-foreground shadow-sm backdrop-blur-md"
          >
            <span className="hidden px-2.5 text-[11px] font-medium text-muted-foreground sm:inline">
              {t(angle + 'View', angle)}
            </span>
            <button
              type="button"
              onClick={() => stepZoom(-0.5)}
              disabled={scale <= MIN_SCALE}
              aria-label={t('zoomOut')}
              className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-secondary disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              aria-label={t('resetZoom')}
              className="min-w-[48px] rounded-full px-2 py-1 text-center text-[12px] font-medium tabular-nums transition-colors hover:bg-secondary cursor-pointer"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              onClick={() => stepZoom(0.5)}
              disabled={scale >= MAX_SCALE}
              aria-label={t('zoomIn')}
              className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-secondary disabled:opacity-35 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
            {scale > 1.05 && (
              <button
                type="button"
                onClick={resetZoom}
                aria-label={t('resetZoom')}
                className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
