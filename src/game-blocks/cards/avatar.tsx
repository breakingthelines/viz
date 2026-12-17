import { useState } from 'react';
import { resolveMediaSrc, useBlockSkin, useMediaBase } from '../skin/index';

/** A round avatar; the name's first letter when there is no picture. */
export function Avatar({
  src,
  name,
  size,
}: {
  src: string | undefined;
  name: string | undefined;
  size: number;
}) {
  const skin = useBlockSkin();
  const base = useMediaBase();
  const url = resolveMediaSrc(src, base);
  const [failed, setFailed] = useState<string | undefined>();
  const box = {
    width: size,
    height: size,
    borderRadius: '50%',
    flex: 'none',
    display: 'block',
  } as const;
  if (url && failed !== url) {
    return (
      <img
        data-slot="card-avatar"
        src={url}
        alt=""
        onError={() => setFailed(url)}
        style={{ ...box, objectFit: 'cover' }}
      />
    );
  }
  return (
    <span
      data-slot="card-avatar"
      aria-hidden="true"
      style={{
        ...box,
        display: 'grid',
        placeItems: 'center',
        background: 'var(--btl-block-ink-5, rgba(255,255,255,0.12))',
        color: 'var(--btl-block-ink-1)',
        fontFamily: skin.fontSans,
        fontWeight: 600,
        fontSize: Math.round(size * 0.42),
      }}
    >
      {(name ?? '').trim().charAt(0).toUpperCase()}
    </span>
  );
}
