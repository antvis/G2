import { NormalizeY } from '../../../src/transform/normalizeY';

describe('NormalizeY', () => {
  it.each([
    ['max', [0.2, 1, 0, 0.25, 1]],
    ['min', [1, 5, 0, 1, 4]],
  ] as const)('uses the numeric %s within each group', (basis, expected) => {
    const [, mark] = NormalizeY({ basis })([0, 1, 2, 3, 4], {
      type: 'interval',
      encode: {
        x: { type: 'column', value: ['a', 'a', 'a', 'b', 'b'] },
        y: { type: 'column', value: ['2', '10', null, '5', '20'] },
      },
    } as any);

    expect((mark.encode as any).y.value).toEqual(expected);
  });
});
