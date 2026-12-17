import type { CSSProperties } from 'react';
import type { GameBlockComponentProps } from '../block-props';
import { BlockFrame, resolveMediaSrc, useBlockSkin, useMediaBase } from '../skin/index';
import { publishedLabel } from './format';
import { Avatar } from './avatar';
import type { ArticleCardDataJson } from './types';

/** The BTL site name, the source line of a card about a piece on it. */
export const SITE_NAME = 'Breaking The Lines';

/**
 * An article: its cover, its title as the frame title, then the creator
 * (avatar, name, @handle) and the site name with the date. A piece with no
 * cover draws without one. Video and podcast pieces carry their format.
 */
export function ArticleCardBlock(props: GameBlockComponentProps<ArticleCardDataJson>) {
  const data = props.config.data ?? {};
  const skin = useBlockSkin();
  const base = useMediaBase();
  const cover = resolveMediaSrc(data.coverImageUrl, base);
  const title = props.config.title || data.title || '';
  const meta = [data.formatLabel, SITE_NAME, publishedLabel(data.publishedAt)]
    .filter(Boolean)
    .join(' · ');
  const text: CSSProperties = { margin: 0, fontFamily: skin.fontSans };
  return (
    <BlockFrame
      look="editorial"
      title={title}
      titleSlot={props.titleSlot}
      context=""
      subheading={props.config.subheading}
      titleArt={false}
      density={props.density}
      exportName={`btl-${data.authorHandle || 'article'}-${data.contentId || 'card'}`}
    >
      <div data-slot="article-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {cover ? (
          <img
            data-slot="article-card-cover"
            src={cover}
            alt=""
            style={{
              display: 'block',
              width: '100%',
              aspectRatio: '16 / 9',
              objectFit: 'cover',
              borderRadius: 8,
            }}
          />
        ) : null}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={data.authorAvatarUrl} name={data.authorName} size={40} />
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                ...text,
                fontSize: 15,
                fontWeight: 600,
                color: 'var(--btl-block-ink-1)',
              }}
            >
              {data.authorName}
            </p>
            {data.authorHandle ? (
              <p style={{ ...text, fontSize: 13, color: 'var(--btl-block-ink-3)' }}>
                @{data.authorHandle}
              </p>
            ) : null}
          </div>
        </div>
        <p style={{ ...text, fontSize: 13, color: 'var(--btl-block-ink-3)' }}>{meta}</p>
      </div>
    </BlockFrame>
  );
}
