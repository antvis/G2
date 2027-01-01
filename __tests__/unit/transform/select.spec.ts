import { Select } from '../../../src/transform/select';
import { column } from '../../../src/transform/utils/helper';

describe('select', () => {
  it.each([
    ['first', [0, 3]],
    ['last', [2, 6]],
    ['min', [1, 3]],
    ['max', [0, 5]],
    ['median', [2, 4]],
  ] as const)('selects the %s datum of each series', (selector, expected) => {
    const mark = {
      encode: {
        y: column([9, 1, 5, 2, 4, 8, 6]),
        series: column(['A', 'A', 'A', 'B', 'B', 'B', 'B']),
      },
    };
    const [I] = Select({ channel: 'y', selector })(
      [0, 1, 2, 3, 4, 5, 6],
      mark,
      {} as any,
    ) as [number[], unknown];
    expect(I).toEqual(expected);
  });

  it.each([
    ['skips missing values', [1, 2, 100, null, undefined, NaN, NaN], [1]],
    ['works for strings', ['c', 'a', 'b'], [2]],
    ['works for dates', [new Date(3), new Date(1), new Date(2)], [2]],
    ['falls back to the first datum', [null, null], [0]],
  ])('median %s', (_, values, expected) => {
    const mark = { encode: { y: column(values) } };
    const I = values.map((_, i) => i);
    const [selected] = Select({ channel: 'y', selector: 'median' })(
      I,
      mark,
      {} as any,
    ) as [number[], unknown];
    expect(selected).toEqual(expected);
  });
});
