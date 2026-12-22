import { lttb } from '../../../src/transform/utils/lttb';

describe('lttb', () => {
  it('lttb(...) keeps the point forming the largest triangle', () => {
    const I = [0, 1, 2, 3, 4];
    const X = [0, 1, 2, 3, 4];
    const Y = [0, 0, 10, 0, 0];
    expect(lttb(I, X, Y, 3)).toEqual([0, 2, 4]);
  });

  it('keeps a peak just before the last point with fractional bucket sizes', () => {
    const I = Array.from({ length: 120 }, (_, i) => i);
    const Y = I.map((i) => (i === 118 ? 100 : 0));
    expect(lttb(I, I, Y, 60).slice(-2)).toEqual([118, 119]);
  });
});
