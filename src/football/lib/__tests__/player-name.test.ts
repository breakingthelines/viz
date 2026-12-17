import { describe, expect, it } from 'vitest';

import { monogram, playerShortName, surname } from '../player-name';

/**
 * The shared short-name table, copied from the design system's
 * src/components/game-centre/__tests__/player-short-name.test.ts. The two
 * must stay identical: change both together.
 * [name, provider short form or undefined, expected]
 */
const SHORT_NAME_TABLE: readonly (readonly [string, string | undefined, string])[] = [
  ['Ángel Di María', undefined, 'Di María'],
  ['Alexis Mac Allister', undefined, 'Mac Allister'],
  ['Virgil van Dijk', undefined, 'van Dijk'],
  ['Virgil Van Dijk', undefined, 'Van Dijk'],
  ['Kevin De Bruyne', undefined, 'De Bruyne'],
  ['Marc-André ter Stegen', undefined, 'ter Stegen'],
  ['Salem Al-Dawsari', undefined, 'Al-Dawsari'],
  ['Salem Al Dawsari', undefined, 'Al Dawsari'],
  ['Edwin van der Sar', undefined, 'van der Sar'],
  ['Marcos de la Fuente', undefined, 'de la Fuente'],
  ['Rodrigo De Paul', undefined, 'De Paul'],
  ['Stephan El Shaarawy', undefined, 'El Shaarawy'],
  ['Brandon Mc Donald', undefined, 'Mc Donald'],
  ['Rodri', undefined, 'Rodri'],
  ['Marquinhos', undefined, 'Marquinhos'],
  ['Lionel Messi', undefined, 'Messi'],
  ['Ben White', undefined, 'White'],
  ['Vinícius Júnior', undefined, 'Vinícius Júnior'],
  ['Pedro Neto', undefined, 'Pedro Neto'],
  ['van Dijk', undefined, 'van Dijk'],
  ['De Paul', undefined, 'De Paul'],
  ['Mac Allister', undefined, 'Mac Allister'],
  ['Van Dijk', undefined, 'Van Dijk'],
  ['Á. Di María', undefined, 'Di María'],
  ['V. van Dijk', undefined, 'van Dijk'],
  ['Randal Kolo Muani', 'R. Kolo Muani', 'Kolo Muani'],
  ['Ángel Di María', 'Á. Di María', 'Di María'],
  ['Alexis Mac Allister', 'A. Mac Allister', 'Mac Allister'],
  ['Rodri', 'Rodri', 'Rodri'],
  ['João Pedro Junqueira de Jesus', 'João Pedro', 'João Pedro'],
  ['Vinícius José Paixão de Oliveira Júnior', 'Vinícius Júnior', 'Vinícius Júnior'],
  [' Lionel  Messi ', undefined, 'Messi'],
  ['', 'K. Mbappé', 'Mbappé'],
  ['', undefined, ''],
];

describe('playerShortName', () => {
  it.each(SHORT_NAME_TABLE)('%s (%s) is %s', (name, short, expected) => {
    expect(playerShortName(name, short)).toBe(expected);
  });

  it('reads undefined as empty', () => {
    expect(playerShortName(undefined)).toBe('');
  });
});

/** Film 1: players known by a first name, a mononym or a compound name. */
describe('known-as names', () => {
  it.each([
    ['Vinícius José Paixão de Oliveira Júnior', 'Vinícius Júnior', 'Vinícius Júnior'],
    ['Vinícius Júnior', undefined, 'Vinícius Júnior'],
    ['Rodrygo', undefined, 'Rodrygo'],
    ['Rodrygo Silva de Goes', 'Rodrygo', 'Rodrygo'],
    ['Bruno Miguel Borges Fernandes', 'Bruno Fernandes', 'Bruno Fernandes'],
    ['Gabriel Martinelli', undefined, 'Martinelli'],
    ['Khvicha Kvaratskhelia', undefined, 'Kvaratskhelia'],
    ['Martin Ødegaard', undefined, 'Ødegaard'],
    ['Antônio Silva Filho', undefined, 'Silva Filho'],
    ['Gabriel Teodoro Martinelli Silva', undefined, 'Silva'],
  ] as const)('%s (%s) is %s', (name, short, expected) => {
    expect(playerShortName(name, short)).toBe(expected);
  });

  it('never leaves a suffix or a particle alone', () => {
    for (const name of ['Vinícius Júnior', 'Pedro Neto', 'Dida Filho', 'Rui Sobrinho']) {
      expect(playerShortName(name)).not.toMatch(
        /^(Júnior|Junior|Jr\.?|Neto|Filho|Sobrinho|de|da|van|von|dos)$/i
      );
    }
  });
});

describe('surname and monogram', () => {
  it('takes the short name with no provider form', () => {
    expect(surname('Ángel Di María')).toBe('Di María');
    expect(surname('Alexis Mac Allister')).toBe('Mac Allister');
    expect(surname('Pedri')).toBe('Pedri');
  });

  it('skips particles for the second initial', () => {
    expect(monogram('Alexis Mac Allister')).toBe('AA');
    expect(monogram('Bukayo Saka')).toBe('BS');
    expect(monogram('Pedri')).toBe('P');
    expect(monogram('')).toBe('?');
  });
});
