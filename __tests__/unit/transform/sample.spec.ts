import { Sample } from '../../../src/transform/sample';
import { column } from '../../../src/transform/utils/helper';

describe('sample', () => {
  const sample = (strategy, Y: any[], thresholds?: number) => {
    const I = Y.map((_, i) => i);
    const mark = { encode: { x: column(I), y: column(Y) } };
    return Sample({ strategy, thresholds })(I, mark, {} as any)[0];
  };

  it.each([
    ['first', [0, 3]],
    ['last', [2, 5]],
    ['min', [1, 3]],
    ['max', [0, 5]],
    ['median', [2, 4]],
  ] as const)('selects the %s datum of each frame', (strategy, expected) => {
    expect(sample(strategy, [9, 1, 5, 2, 4, 8], 2)).toEqual(expected);
  });

  it.each(['first', 'last', 'min', 'max', 'median', 'lttb'] as const)(
    '%s keeps missing values when there are fewer data than thresholds',
    (strategy) => {
      const Y = [null, 3, undefined, NaN, 4];
      expect(sample(strategy, Y)).toEqual([0, 1, 2, 3, 4]);
    },
  );

  it.each([
    ['min', [1, 2]],
    ['max', [0, 2]],
    ['median', [1, 2]],
  ] as const)(
    '%s selects the first datum of a frame without values',
    (strategy, expected) => {
      expect(sample(strategy, [3, 1, null, null], 2)).toEqual(expected);
    },
  );

  it('median selects the first datum of a frame of strings', () => {
    expect(sample('median', ['a', 'b', 'c', 'd'], 2)).toEqual([0, 2]);
  });
});
