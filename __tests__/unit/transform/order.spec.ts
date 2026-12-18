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
});


describe('createGroups', () => {
  it('does not merge groups whose values only differ around a hyphen', () => {
    const mark = {
      encode: {
        series: { value: ['a-b', 'a', 'a-b', 'a'] },
        color: { value: ['c', 'b-c', 'c', 'b-c'] },
      },
    } as any;
    expect(createGroups(['series', 'color'], [0, 1, 2, 3], mark)).toEqual([
      [0, 2],
      [1, 3],
    ]);
  });
});
