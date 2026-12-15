import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getFormationTemplate } from '#/football/data/formations';
import { LineupPitch, type LineupPitchProps, type LineupSlot } from './lineup-pitch';
import { LineupCardPitch } from './lineup-card-pitch';

/**
 * A lineup published before on/off the ball and runs existed carries none of
 * the new fields (`state`, `onBallFormation`, a slot's `onBall` or `run`). The
 * snapshots below were written from viz 0.50.0, before those fields existed,
 * and every later version has to draw the same markup for the same input.
 */
const legacySlots: LineupSlot[] = getFormationTemplate('4-2-3-1').map((t, i) => ({
  ...t,
  player:
    i === 3
      ? undefined
      : {
          id: `p${i}`,
          name: `Player Number${i + 1}`,
          shirtNumber: i + 1,
          imageUrl: i % 2 ? `https://cdn.example.com/p${i}.png` : undefined,
          isCaptain: i === 6 ? true : undefined,
        },
}));

const pitch = (props: Partial<LineupPitchProps>) =>
  renderToStaticMarkup(
    createElement(LineupPitch, { slots: legacySlots, showNames: true, ...props })
  );

describe('a lineup without the new fields renders as it did in 0.50.0', () => {
  it('reader plate, disc markers, landscape', async () => {
    await expect(
      pitch({ markerContent: 'headshot', markerStyle: 'disc', orientation: 'landscape' })
    ).toMatchFileSnapshot('./__snapshots__/legacy-disc-landscape.html');
  });

  it('reader plate, tile markers, portrait', async () => {
    await expect(
      pitch({ markerContent: 'headshot', markerStyle: 'tile', orientation: 'portrait' })
    ).toMatchFileSnapshot('./__snapshots__/legacy-tile-portrait.html');
  });

  it('builder, editable, number markers', async () => {
    await expect(
      pitch({ markerContent: 'number', editable: true, selectedSlotIndex: 2 })
    ).toMatchFileSnapshot('./__snapshots__/legacy-editable-number.html');
  });

  it('share card pitch', async () => {
    await expect(
      renderToStaticMarkup(createElement(LineupCardPitch, { slots: legacySlots }))
    ).toMatchFileSnapshot('./__snapshots__/legacy-card-pitch.html');
  });
});
