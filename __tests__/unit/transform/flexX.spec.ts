import { FlexX, SortX } from '../../../src/transform';
import { column } from '../../../src/transform/utils/helper';

describe('FlexX', () => {
  const data = [
    { x: 'A', y: 1 },
    { x: 'B', y: 2 },
    { x: 'C', y: 3 },
    { x: 'C', y: 4 },
  ];
  const I = data.map((_, i) => i);
  const markOf = (scale = {}) => ({
    type: 'interval',
    data,
    encode: {
      x: column(
        data.map((d) => d.x),
        'x',
      ),
      y: column(
        data.map((d) => d.y),
        'y',
      ),
    },
    scale,
  });
  const flexOf = (mark, options = {}) => {
    const [, newMark] = FlexX(options)(I, mark as any, null) as any;
    return newMark.scale.x.flex;
  };

  it('returns flex in order of appearance by default', () => {
    expect(flexOf(markOf())).toEqual([1, 2, 7]);
  });

  it('returns flex in order of the specified domain', () => {
    const mark = markOf({ x: { domain: ['C', 'B', 'A'] } });
    expect(flexOf(mark)).toEqual([7, 2, 1]);
    expect(flexOf(mark, { field: (d) => d.y * 10 })).toEqual([70, 20, 10]);
  });

  it('matches flex for a domain with fewer or more values than data', () => {
    expect(flexOf(markOf({ x: { domain: ['C', 'A'] } }))).toEqual([7, 1]);
    expect(flexOf(markOf({ x: { domain: ['D', 'A'] } }))).toEqual([1, 1]);
  });

  it('matches flex for a domain of dates', () => {
    const dates = [new Date(2024, 0, 1), new Date(2024, 0, 2)];
    const mark = {
      data: [{ y: 1 }, { y: 2 }],
      encode: { x: column(dates as any), y: column([1, 2]) },
      scale: { x: { domain: [new Date(2024, 0, 2), new Date(2024, 0, 1)] } },
    };
    const [, newMark] = FlexX({})([0, 1], mark as any, null) as any;
    expect(newMark.scale.x.flex).toEqual([2, 1]);
  });

  it('returns flex in order of the domain sorted by sortX', () => {
    const sortX = SortX({ by: 'y', reverse: true });
    const [, sorted] = sortX(I, markOf({ x: {} }) as any, null) as any;
    expect(sorted.scale.x.domain).toEqual(['C', 'B', 'A']);
    expect(flexOf(sorted)).toEqual([7, 2, 1]);
  });
});
