import type { GameBlockComponentMap } from '../block-props';
import { ArticleCardBlock } from './article-card';
import { ProfileCardBlock } from './profile-card';

/** BTL card components, keyed by type id. */
export const CARD_BLOCKS: GameBlockComponentMap = {
  'article-card': ArticleCardBlock,
  'profile-card': ProfileCardBlock,
};

export { ArticleCardBlock, ProfileCardBlock };
export type * from './types';
