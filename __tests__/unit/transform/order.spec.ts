import { normalizeComparator } from '../../../src/transform/utils/order';

describe('order', () => {
  it('normalizeComparator("sum") orders series by the sum of their y values', () => {
    const data = [{}, {}, {}, {}];
    const Y = [3, 3, 2, 2];
    const S = ['b', 'b', 'a', 'a'];
    const comparator = normalizeComparator('sum')(data, Y, S);
    expect([0, 2].sort(comparator)).toEqual([2, 0]);
  });
});
