import { Bin } from '../../../src/transform/bin';
import { BinX } from '../../../src/transform/binX';
import { Sample } from '../../../src/transform/sample';

function rect(X: number[], Y: (number | null)[] = X) {
  return {
    type: 'rect',
    data: X.map((x, i) => ({ x, y: Y[i] })),
    encode: {
      x: { type: 'column', value: X },
      y: { type: 'column', value: Y },
    },
  };
}

describe('Bin', () => {
  it('excludes rows with missing y when estimating x thresholds', async () => {
    const values = Array.from({ length: 30 }, (_, i) => i);
    const input = rect([...values, 1000], [...values, null]);
    const I = input.data.map((_, i) => i);
    const [, mark] = await Bin({ color: 'count' })(I, input, {});

    expect(mark.encode.x.value).toEqual([0, 10, 20]);
    expect(mark.encode.x1.value).toEqual([10, 20, 30]);
    expect(mark.encode.color.value).toEqual([10, 10, 10]);
  });

  it('estimates binX thresholds from the sampled rows', async () => {
    const X = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((x) => [x, x]);
    const I = X.map((_, i) => i);
    const sample = Sample({ strategy: 'first', thresholds: 8 });
    const [J, sampled] = await sample(I, rect(X), {});
    const [, mark] = await BinX({ y: 'count' })(J, sampled, {});

    expect(mark.encode.x.value).toEqual([0, 5]);
    expect(mark.encode.x1.value).toEqual([5, 10]);
    expect(mark.encode.y.value).toEqual([5, 3]);
  });
});
