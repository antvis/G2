import { DiffY } from '../../../src/transform/diffY';

function diff(X: number[], Y: number[], Y1?: number[]) {
  const I = Y.map((_, i) => i);
  const [, mark] = DiffY({})(I, {
    type: 'area',
    encode: {
      x: { type: 'column', value: X },
      y: { type: 'column', value: Y },
      ...(Y1 && { y1: { type: 'column', value: Y1 } }),
    },
  } as any);
  return (mark.encode as any).y1.value;
}

describe('DiffY', () => {
  it('DiffY() sets y1 to the max of the other y in the group', () => {
    expect(diff([1, 1, 1], [10, 14, 12], [0, 0, 0])).toEqual([10, 12, 12]);
  });

  it('DiffY() keeps y1 when there is no other y in the group', () => {
    expect(diff([1, 1, 2], [10, 14, 12], [0, 0, 0])).toEqual([10, 10, 0]);
    expect(diff([1, 2], [10, 14], [3, 4])).toEqual([3, 4]);
    expect(diff([1, 2], [10, 14])).toEqual([0, 0]);
  });

  it('DiffY() handles tied maxima, negative values and missing values', () => {
    const X = [1, 2, 1, 2, 3, 3, 3];
    const Y = [-1, -4, -1, -2, 3, NaN, 8];
    expect(diff(X, Y)).toEqual([-1, -4, -1, -4, 3, NaN, 8]);
  });

  it('DiffY() handles a group larger than the function argument limit', () => {
    const size = 200000;
    const X = new Array(size).fill(1);
    const Y = new Array(size).fill(2);
    Y[0] = 5;
    Y[size - 1] = 8;
    const y1 = diff(X, Y);
    expect(y1[0]).toBe(5);
    expect(y1[size - 1]).toBe(5);
  });
});
