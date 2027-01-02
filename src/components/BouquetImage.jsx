import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Flower2 } from 'lucide-react';
import { useDevScenarios } from '@/context/DevScenarioContext';

/**
 * Renders bouquet imagery with on-demand angle mounting and a restrained
 * editorial fallback if a source photo fails to load.
 */
export default function BouquetImage({
  images,
  active,
  className,
  eagerAll = false,
  priority = false,
  ...props
}) {
  const { t } = useTranslation();
  const { scenarios } = useDevScenarios();
  const [mountedUrls, setMountedUrls] = useState(() =>
    active?.url ? [active.url] : [],
  );
  const [failedUrls, setFailedUrls] = useState({});

  useEffect(() => {
    if (!active?.url) return;
    setMountedUrls((prev) =>
      prev.includes(active.url) ? prev : [...prev, active.url],
    );
  }, [active?.url]);

  const list = eagerAll
    ? images.includes(active)
      ? images
      : [active]
    : images.filter(
        (img) => img === active || mountedUrls.includes(img.url),
      );

  const visibleList = list.length > 0 ? list : active ? [active] : [];

  return visibleList.map((image) => {
    const isBroken = scenarios.brokenImage || failedUrls[image.url];
    const isActive = image === active;

    if (isBroken) {
      return (
        <div
          key={image.url}
          aria-hidden={!isActive}
          className={
            'bouquet-view absolute inset-0 flex flex-col items-center justify-center gap-2 bg-studio px-4 text-center text-muted-foreground ' +
            (isActive ? 'opacity-100' : 'opacity-0 pointer-events-none')
          }
        >
          <Flower2 className="h-7 w-7 opacity-55" strokeWidth={1.3} />
          <span className="text-[11px] tracking-[0.06em]">
            {t('states.imageUnavailable')}
          </span>
        </div>
      );
    }

    return (
      <img
        {...props}
        key={image.url}
        src={image.url}
        alt={image.altText}
        width={props.width ?? 864}
        height={props.height ?? 1152}
        fetchPriority={priority && isActive ? 'high' : undefined}
        aria-hidden={!isActive}
        onError={() =>
          setFailedUrls((prev) => ({ ...prev, [image.url]: true }))
        }
        className={'bouquet-view absolute inset-0 object-center ' + className}
      />
    );
  });
}
