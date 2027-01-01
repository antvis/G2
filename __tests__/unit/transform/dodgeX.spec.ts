import { DodgeX } from '../../../src/transform/dodgeX';

const X = ['a', 'a', 'a', 'b', 'b', 'b'];
const Y = [1, 2, 3, 6, 5, 4];
const COLOR = ['A', 'B', 'C', 'A', 'B', 'C'];

function dodge(options, scale = {}) {
  const I = Y.map((_, i) => i);
  const [, mark] = DodgeX(options)(I, {
    type: 'interval',
    data: Y.map((y, i) => ({ x: X[i], y, color: COLOR[i] })),
    encode: {
      x: { type: 'column', value: X },
      y: { type: 'column', value: Y },
      color: { type: 'column', value: COLOR },
    },
    scale,
  } as any);
  return {
    domain: mark.scale.series.domain,
    series: (mark.encode.series as any).value,
  };
}

describe('DodgeX', () => {
  it('DodgeX() keeps the order of the series by default', () => {
    expect(dodge({})).toEqual({ domain: ['A', 'B', 'C'], series: COLOR });
  });

  it('DodgeX({reverse: true}) reverses the order of the series without orderBy', () => {
    expect(dodge({ reverse: true })).toEqual({
      domain: ['C', 'B', 'A'],
      series: COLOR,
    });
  });

  it('DodgeX({reverse: true}) reverses a specified domain without changing it', () => {
    const domain = ['B', 'C', 'A'];
    expect(dodge({ reverse: true }, { series: { domain } })).toEqual({
      domain: ['A', 'C', 'B'],
      series: COLOR,
    });
    expect(domain).toEqual(['B', 'C', 'A']);
  });

  it('DodgeX({orderBy, reverse: true}) reverses the elements of each group', () => {
    expect(dodge({ orderBy: 'value', reverse: true })).toEqual({
      domain: ['A', 'B', 'C'],
      series: ['C', 'B', 'A', 'A', 'B', 'C'],
    });
  });
});
