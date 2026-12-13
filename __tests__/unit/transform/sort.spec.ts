import { SortX } from '../../../src/transform/sortX';
import { column } from '../../../src/transform/utils/helper';

describe('sortX', () => {
  it('treats a zero slice like [0, 0] rather than an omitted limit', async () => {
    const domain = async (slice?: number | [number, number]) => {
      const [, mark] = await SortX({ by: 'y', slice })(
        [0, 1],
        {
          encode: { x: column(['A', 'B']), y: column([2, 1]) },
          scale: { x: {} },
        },
        {},
      );
      return mark.scale.x.domain;
    };

    expect(await domain()).toEqual(['B', 'A']);
    expect(await domain(1)).toEqual(['B']);
    expect(await domain([0, 0])).toEqual([]);
    expect(await domain(0)).toEqual([]);
  });
});
