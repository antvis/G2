import { GroupX } from '../../../src/transform/groupX';
import { SortX } from '../../../src/transform/sortX';
import { column } from '../../../src/transform/utils/helper';

describe('numeric reducers', () => {
  const expected = { mean: 14 / 3, median: 2, min: 0, max: 12 };
  for (const reducer of ['mean', 'median', 'min', 'max'] as const) {
    const value = reducer === 'max' ? -8 : 8;

    it(`groupX ignores null when computing the ${reducer}`, async () => {
      const x = ['A', 'A', 'B', 'B', 'C', 'C', 'C'];
      const y = [value, null, null, undefined, '12', '2', 0];
      const [, mark] = await GroupX({ y: reducer })(
        x.map((_, i) => i),
        { data: x, encode: { x: column(x), y: column(y) } },
        {},
      );
      expect(mark.encode.y.value).toEqual([
        value,
        undefined,
        expected[reducer],
      ]);
    });

    it(`sortX ignores null when sorting by the ${reducer}`, async () => {
      const other = reducer === 'max' ? -5 : 5;
      const [, mark] = await SortX({ by: 'y', reducer })(
        [0, 1, 2],
        {
          encode: {
            x: column(['A', 'A', 'B']),
            y: column([value, null, other]),
          },
          scale: { x: {} },
        },
        {},
      );
      expect(mark.scale.x.domain).toEqual(
        reducer === 'max' ? ['A', 'B'] : ['B', 'A'],
      );
    });
  }
});
