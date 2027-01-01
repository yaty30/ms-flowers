import React from 'react';

export default function BouquetImage({ images, active, className, ...props }) {
  return (images.includes(active) ? images : [active]).map(image => (
    <img
      {...props}
      key={image.url}
      src={image.url}
      alt={image.altText}
      aria-hidden={image !== active}
      className={'bouquet-view absolute inset-0 object-center ' + className}
    />
  ));
}
