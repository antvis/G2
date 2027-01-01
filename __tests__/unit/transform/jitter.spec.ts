import { Jitter, JitterX, JitterY } from '../../../src/transform';

describe('Jitter', () => {
  // The first and the third row were removed by another transform.
  const I = [1, 3];
  const mark = () =>
    ({
      type: 'point',
      data: [{}, {}, {}, {}],
      scale: {},
      encode: {
        x: { type: 'column', value: ['a', 'a', 'b', 'b'] },
        y: { type: 'column', value: ['c', 'd', 'c', 'd'] },
      },
    } as any);
  const randomOf = (...values: number[]) => {
    let i = 0;
    return () => values[i++];
  };
  const offsetsOf = (channel: any) => I.map((i) => channel.value[i]);

  it.each([
    ['dx', JitterX],
    ['dy', JitterY],
  ])('stores %s by row index for selected rows', async (channel, transform) => {
    const [newI, newMark] = await transform({ random: randomOf(0, 1) })(
      I,
      mark(),
      {} as any,
    );
    expect(newI).toEqual(I);
    expect(offsetsOf(newMark.encode[channel])).toEqual([-0.25, 0.25]);
  });

  it('stores dx and dy by row index for selected rows', async () => {
    const [newI, newMark] = await Jitter({ random: randomOf(0, 1, 1, 0) })(
      I,
      mark(),
      {} as any,
    );
    expect(newI).toEqual(I);
    expect(offsetsOf(newMark.encode.dy)).toEqual([-0.25, 0.25]);
    expect(offsetsOf(newMark.encode.dx)).toEqual([0.25, -0.25]);
  });
});
