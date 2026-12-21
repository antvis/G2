import { Sequential } from '@antv/scale';
import { interpolateYlGnBu } from '@antv/vendor/d3-scale-chromatic';
import { inferScale } from '../../../src/runtime/scale';

function inferColorScale(values: number[]) {
  return inferScale('color', [values], {}, [], {} as any, {});
}

describe('inferScale', () => {
  it('infers a [min, max] sequential domain for positive values', () => {
    const { type, domain } = inferColorScale([2, 5, 10]);
    expect(type).toBe('sequential');
    expect(domain).toEqual([2, 10]);
  });

  it('infers a [min, max] sequential domain for negative values', () => {
    const { type, domain } = inferColorScale([-10, -5, -2]);
    expect(type).toBe('sequential');
    expect(domain).toEqual([-10, -2]);
  });

  it('infers a [min, 0] sequential domain for non-positive values', () => {
    const { domain } = inferColorScale([-10, -5, 0]);
    expect(domain).toEqual([-10, 0]);
  });

  it('keeps a symmetric sequential domain for values crossing zero', () => {
    const { domain } = inferColorScale([-5, 0, 10]);
    expect(domain).toEqual([-10, 10]);
  });

  it('maps different negative values to different colors', () => {
    const { domain, interpolator } = inferColorScale([-10, -5, -2]);
    const scale = new Sequential({ domain, interpolator });
    expect(scale.map(-10)).toBe(interpolateYlGnBu(0));
    expect(scale.map(-2)).toBe(interpolateYlGnBu(1));
    expect(new Set([-10, -5, -2].map((d) => scale.map(d))).size).toBe(3);
  });
});
