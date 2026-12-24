import {
  createGroups,
  normalizeComparator,
} from '../../../src/transform/utils/order';

describe('order', () => {
  it('normalizeComparator("sum") orders series by the sum of their y values', () => {
    const data = [{}, {}, {}, {}];
    const Y = [3, 3, 2, 2];
    const S = ['b', 'b', 'a', 'a'];
    const comparator = normalizeComparator('sum')(data, Y, S);
    expect([0, 2].sort(comparator)).toEqual([2, 0]);
  });

  it('createGroups() keeps values containing a hyphen separate', () => {
    const mark = {
      encode: {
        x: { type: 'column', value: ['a-b', 'a', 'a'] },
        color: { type: 'column', value: ['c', 'b-c', 'b-c'] },
      },
    };
    expect(createGroups(['x', 'color'], [0, 1, 2], mark as any)).toEqual([
      [0],
      [1, 2],
    ]);
  });
});
