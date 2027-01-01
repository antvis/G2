import { SelectX } from '../../../src/transform/selectX';
import { SelectY } from '../../../src/transform/selectY';
import { column } from '../../../src/transform/utils/helper';

describe('select extrema', () => {
  it.each(['min', 'max'] as const)(
    'selectY skips series with no %s and keeps the original row indices',
    (selector) => {
      const mark = {
        encode: {
          series: column(['A', 'A', 'B', 'C', 'A', 'C', 'B']),
          y: column([5, NaN, 0, undefined, null, 8, 3]),
        },
      };
      // Row 0 was filtered out. A now has only missing values.
      const [indices] = SelectY({ selector })(
        [1, 2, 3, 4, 5, 6],
        mark,
        {} as any,
      ) as [number[], unknown];
      expect(indices).toEqual(selector === 'min' ? [2, 5] : [6, 5]);
    },
  );

  it('selectX returns no indices when every value is missing', () => {
    const mark = { encode: { x: column([null, undefined, NaN]) } };
    const [indices] = SelectX({ selector: 'max' })(
      [0, 1, 2],
      mark,
      {} as any,
    ) as [number[], unknown];
    expect(indices).toEqual([]);
  });
});
