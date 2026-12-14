import React, { useState } from 'react';
import type { ImpactGalleryItem } from '../../data/impact.ts';
import { SectionHeader } from '../ui/index.ts';

export interface ImpactGallerySectionProps {
  items: readonly ImpactGalleryItem[];
}

const GalleryTile: React.FC<{ item: ImpactGalleryItem }> = ({ item }) => {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <figure className="overflow-hidden rounded-[20px] bg-white border border-[#DDEBE5] shadow-[0_8px_22px_-16px_rgba(0,105,92,0.16)]">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5FBF8]">
        <img
          src={item.imageUrl}
          alt={item.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
      {item.caption && (
        <figcaption className="px-3 py-2.5 text-[12px] font-medium text-[#172B27] leading-snug">
          {item.caption}
        </figcaption>
      )}
    </figure>
  );
};

/**
 * Responsive documentary photo gallery rendered only when genuine foundation
 * photographs exist in application data.
 */
export const ImpactGallerySection: React.FC<ImpactGallerySectionProps> = ({
  items,
}) => {
  if (items.length === 0) return null;

  return (
    <section aria-label="Moments that matter" className="space-y-3">
      <SectionHeader
        title="Moments That Matter"
        count={items.length}
        subtitle="Snapshots from Give Laurels Foundation initiatives and events"
      />
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <GalleryTile key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
};
