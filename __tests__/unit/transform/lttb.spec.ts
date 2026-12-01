import { lttb } from '../../../src/transform/utils/lttb';

describe('lttb', () => {
  it('lttb(...) keeps the point forming the largest triangle', () => {
    const I = [0, 1, 2, 3, 4];
    const X = [0, 1, 2, 3, 4];
    const Y = [0, 0, 10, 0, 0];
    expect(lttb(I, X, Y, 3)).toEqual([0, 2, 4]);
  });
});
