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
});
