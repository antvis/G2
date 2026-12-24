import { StackY } from '../../../src/transform/stackY';

function intervals(X: string[], Y: number[]) {
  return {
    type: 'interval',
    data: Y.map((y, i) => ({ x: X[i], y })),
    encode: {
      x: { type: 'column', value: X },
      y: { type: 'column', value: Y },
    },
  } as any;
}

function layers(X: string[], Y: number[]) {
  const I = Y.map((_, i) => i);
  const [, mark] = StackY({})(I, intervals(X, Y));
  const { first, last } = mark.style;
  return {
    first: I.filter((i) => first(null, i)),
    last: I.filter((i) => last(null, i)),
  };
}

describe('StackY', () => {
  it('StackY() marks a single positive or negative bar as both the first and last layer', () => {
    expect(layers(['a'], [5])).toEqual({ first: [0], last: [0] });
    expect(layers(['a'], [-5])).toEqual({ first: [0], last: [0] });
  });

  it('StackY() marks the layer next to zero as the first layer of an all-negative stack', () => {
    // -3 is stacked first, from 0 to -3; -5 is stacked below it, from -3 to -8.
    expect(layers(['a', 'a'], [-5, -3])).toEqual({ first: [1], last: [0] });
    // the all-positive stack keeps its outermost layers.
    expect(layers(['a', 'a'], [5, 3])).toEqual({ first: [1], last: [0] });
  });

  it('StackY() keeps the outer layers of a diverging stack', () => {
    expect(layers(['a', 'a', 'a'], [-5, 3, 4])).toEqual({
      first: [2],
      last: [0],
    });
  });
});
