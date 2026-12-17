/**
 * Card block data as `toJson()` writes it (protos 0.278.0). A host that holds
 * the record builds these (assistant-service for Regista and MCP, platform for
 * its pages); `BuildGameBlocks` does not.
 */

export interface ArticleCardDataJson {
  contentId?: string;
  title?: string;
  /** Empty when the piece has none. */
  coverImageUrl?: string;
  /** The piece's page, a path on breakingthelines.com. */
  url?: string;
  authorName?: string;
  /** Without the @. */
  authorHandle?: string;
  authorAvatarUrl?: string;
  publishedAt?: string;
  /** "Article", "Video", "Podcast". Empty for an article. */
  formatLabel?: string;
}

export interface ProfileCardDataJson {
  userId?: string;
  displayName?: string;
  /** Without the @. */
  handle?: string;
  avatarUrl?: string;
  /** The profile page, a path on breakingthelines.com. */
  url?: string;
  /** Public counts. Missing when the profile does not show it. */
  followerCount?: number;
  pieceCount?: number;
  verified?: boolean;
}
