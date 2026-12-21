'use client';

/* eslint-disable @next/next/no-img-element -- static export: files are pre-sized WebP with their own srcset */
import { useCallback, useState } from 'react';
import { visualPath, visuals, visualSrcSet } from '@/content/visuals';
import { cn } from '@/lib/cn';
import type { VisualId } from '@/types/visual';
import { Icon } from './Icon';

interface VisualImageProps {
  id: VisualId;
  /** Layout width hint for the browser's choice of file. */
  sizes: string;
  /** Above the fold: load at once and ask for it early. */
  priority?: boolean;
  /** Box shape; the image covers it. Defaults to intrinsic ratio. */
  ratio?: string;
  /**
   * Set where the surrounding text already says everything the image shows
   * (cards): the image is then hidden from screen readers.
   */
  inline?: boolean;
  decorative?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * A capability or solution visual with a working fallback. If the file is
 * missing or fails to load (before or after hydration), the box keeps its size
 * and shows what the image would have shown, so the card and its link still work.
 */
export function VisualImage({
  id,
  sizes,
  priority = false,
  ratio,
  inline = false,
  decorative = false,
  className,
  imageClassName,
}: VisualImageProps) {
  const asset = visuals[id];
  // Tab thumbnails need inline elements. Figures keep a block-level fallback.
  const Frame = inline || decorative ? 'span' : 'div';
  const [failed, setFailed] = useState(false);

  // An image that failed before hydration never fires onError for React.
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <Frame
      className={cn('relative block overflow-hidden bg-mist', className)}
      style={{ aspectRatio: ratio ?? `${asset.width} / ${asset.height}` }}
    >
      {failed ? (
        <Frame
          role={decorative ? undefined : 'img'}
          aria-label={decorative ? undefined : asset.alt}
          aria-hidden={decorative || undefined}
          className="image-fallback absolute inset-0 flex flex-col items-start justify-end gap-2 bg-paper p-4 text-small text-ink-muted"
        >
          <Icon name="image" size={22} className="text-line-strong" />
          <span aria-hidden className="line-clamp-4">
            {asset.alt}
          </span>
          <span aria-hidden className="text-caption">
            Image unavailable
          </span>
        </Frame>
      ) : (
        <img
          ref={checkLoaded}
          src={visualPath(id, 960)}
          srcSet={visualSrcSet(id)}
          sizes={sizes}
          width={asset.width}
          height={asset.height}
          alt={decorative ? '' : asset.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('card-image absolute inset-0 size-full object-cover', imageClassName)}
          style={asset.focus ? { objectPosition: asset.focus } : undefined}
        />
      )}
    </Frame>
  );
}
