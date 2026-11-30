'use client';
import { useState } from 'react';
import type { Club } from '../lib/ranking';

/** Decides what the art slot shows. A missing path or an image that failed to load falls back to the placeholder. */
export function artState(imagePath: string | null | undefined, failed: boolean) {
  const showImage = Boolean(imagePath) && !failed;
  return { showImage, label: showImage ? 'AI-generated illustration' : 'Artwork placeholder' };
}

export default function ClubArt({ club, variant }: { club: Club; variant: 'card' | 'detail' }) {
  const [failed, setFailed] = useState(false);
  const { showImage, label } = artState(club.imagePath, failed);
  const image = showImage ? <img src={club.imagePath!} alt={`AI-generated illustration for ${club.name}`} loading={variant === 'card' ? 'lazy' : undefined} onError={() => setFailed(true)} /> : null;
  if (variant === 'detail') return <>{image ?? <span className="detail-monogram">{club.name.slice(0, 1)}</span>}<span>{label}</span></>;
  return <>{image ?? <><span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/><span className="art-monogram" aria-hidden="true">{club.name.slice(0, 1)}</span></>}<span className="art-label">{label}</span></>;
}
