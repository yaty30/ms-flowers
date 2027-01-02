import React, { useEffect, useState } from 'react';

/**
 * Renders bouquet imagery with on-demand angle mounting:
 * Only the initially visible angle mounts on first render, and alternate angles
 * mount lazily on user interaction (cutting initial homepage <img> count dramatically)
 * while preserving smooth crossfade transitions between already-viewed angles.
 */
export default function BouquetImage({
  images,
  active,
  className,
  eagerAll = false,
  priority = false,
  ...props
}) {
  const [mountedUrls, setMountedUrls] = useState(() =>
    active?.url ? [active.url] : [],
  );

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

  return visibleList.map((image) => (
    <img
      {...props}
      key={image.url}
      src={image.url}
      alt={image.altText}
      width={props.width ?? 864}
      height={props.height ?? 1152}
      fetchPriority={priority && image === active ? 'high' : undefined}
      aria-hidden={image !== active}
      className={'bouquet-view absolute inset-0 object-center ' + className}
    />
  ));
}
