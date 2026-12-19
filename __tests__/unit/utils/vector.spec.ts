import { angleBetween } from '../../../src/utils/vector';

describe('angleBetween', () => {
  it('returns 0 for equal vectors', () => {
    expect(angleBetween([1, 0], [1, 0])).toBe(0);
    expect(angleBetween([1, 1], [2, 2])).toBe(0);
  });

  it('measures the counterclockwise angle', () => {
    expect(angleBetween([1, 0], [0, 1])).toBeCloseTo(Math.PI / 2);
    expect(angleBetween([0, 1], [1, 0])).toBeCloseTo((Math.PI * 3) / 2);
  });
});
