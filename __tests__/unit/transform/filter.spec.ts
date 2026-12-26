import { Filter } from '../../../src/transform/filter';

describe('Filter', () => {
  it('keeps missing channel entries aligned with the retained rows', () => {
    const data = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const [index, mark] = Filter({ color: (value) => value === 'keep' })(
      [0, 1, 2, 3],
      {
        type: 'point',
        data,
        encode: {
          color: { type: 'column', value: ['keep', 'drop', 'keep', 'keep'] },
          x: { type: 'column', value: [1, 2, 3, 4] },
          y: { type: 'column', value: [undefined, 20, 30, 40] },
          size: { type: 'column', value: [5, 6, undefined, 8] },
        },
      } as any,
    );

    expect(index).toEqual([0, 1, 2]);
    expect(mark.data).toEqual([data[0], data[2], data[3]]);
    const { x, y, size } = mark.encode as any;
    expect(x.value).toEqual([1, 3, 4]);
    expect(y.value).toEqual([undefined, 30, 40]);
    expect(size.value).toEqual([5, undefined, 8]);
  });
});
