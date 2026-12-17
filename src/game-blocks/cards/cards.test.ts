import { describe, expect, it } from 'vitest';
import { toGameBlockConfig } from '../to-config';
import type { GameBlockJson } from '../types';
import { copyProblems, render, text } from '../parts/team-league-match-test-kit';
import { compactCount, publishedLabel } from './format';

const ARTICLE: GameBlockJson = {
  spec: { type: 'GAME_BLOCK_TYPE_ARTICLE_CARD' },
  schemaVersion: 1,
  subject: { id: 'c1', type: 'SUBJECT_TYPE_CONTENT', name: 'Why Arsenal lost in Madrid' },
  defaultTitle: 'Why Arsenal lost in Madrid',
  articleCard: {
    contentId: 'c1',
    title: 'Why Arsenal lost in Madrid',
    coverImageUrl: 'https://cdn.example/cover.jpg',
    url: '/@tommy/why-arsenal-lost',
    authorName: 'Tommy Anderson',
    authorHandle: 'tommy',
    publishedAt: '2026-12-10T08:00:00Z',
  },
};

const PROFILE: GameBlockJson = {
  spec: { type: 'GAME_BLOCK_TYPE_PROFILE_CARD' },
  schemaVersion: 1,
  subject: { id: 'u1', name: 'Tommy Anderson' },
  defaultTitle: 'Tommy Anderson',
  profileCard: {
    userId: 'u1',
    displayName: 'Tommy Anderson',
    handle: 'tommy',
    followerCount: 12400,
    pieceCount: 86,
  },
};

function cfg(json: GameBlockJson) {
  const res = toGameBlockConfig(json, { origin: 'regista' });
  if (!res.ok) throw new Error(res.reason);
  return res.config;
}

describe('article card', () => {
  it('draws the title, the creator and the site name with the date', () => {
    const html = render(cfg(ARTICLE), 'pending');
    const t = text(html);
    expect(t).toContain('Why Arsenal lost in Madrid');
    expect(t).toContain('Tommy Anderson');
    expect(t).toContain('@tommy');
    expect(t).toContain('Breaking The Lines · 10 Dec 2026');
    expect(html).toContain('data-slot="article-card-cover"');
    expect(copyProblems(html)).toEqual([]);
  });

  it('draws without a cover when the piece has none', () => {
    const json = structuredClone(ARTICLE);
    (json.articleCard as { coverImageUrl?: string }).coverImageUrl = '';
    expect(render(cfg(json), 'pending')).not.toContain('article-card-cover');
  });
});

describe('profile card', () => {
  it('draws the name, the handle and the public counts', () => {
    const c = cfg(PROFILE);
    expect(c.subject.kind).toBe('profile');
    const html = render(c, 'pending');
    const t = text(html);
    expect(t).toContain('Tommy Anderson');
    expect(t).toContain('@tommy');
    expect(t).toContain('12K followers · 86 pieces');
    expect(copyProblems(html)).toEqual([]);
  });

  it('leaves out a count the profile does not show', () => {
    const json = structuredClone(PROFILE);
    delete (json.profileCard as { followerCount?: number }).followerCount;
    const t = text(render(cfg(json), 'pending'));
    expect(t).toContain('86 pieces');
    expect(t).not.toContain('follower');
  });
});

describe('format', () => {
  it('shortens counts and dates', () => {
    expect(compactCount(86)).toBe('86');
    expect(compactCount(12400)).toBe('12K');
    expect(compactCount(9400)).toBe('9.4K');
    expect(compactCount(1250000)).toBe('1.3M');
    expect(publishedLabel('2026-12-09T20:00:00Z')).toBe('9 Dec 2026');
    expect(publishedLabel('')).toBe('');
  });
});
