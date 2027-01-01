import { Sequential } from '@antv/scale';
import { interpolateYlGnBu } from '@antv/vendor/d3-scale-chromatic';
import { Linear } from '../../../src/scale/linear';
import { inferScale, useRelationScale } from '../../../src/runtime/scale';

function inferColorScale(values: number[], options = {}) {
  return inferScale('color', [values], options, [], {} as any, {});
}

function linearColor(options: Record<string, any>) {
  const scale = inferColorScale([150, 175, 200], {
    type: 'linear',
    ...options,
  });
  return useRelationScale(scale, { 'scale.linear': Linear });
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

  it('maps all stops of a linear color range, including intermediate values', () => {
    const color = linearColor({ range: ['red', '#aaa', 'blue'] });
    expect([150, 162.5, 175, 187.5, 200].map((x) => color.map(x))).toEqual([
      'rgba(255, 0, 0, 1)',
      'rgba(213, 85, 85, 1)',
      'rgba(170, 170, 170, 1)',
      'rgba(85, 85, 213, 1)',
      'rgba(0, 0, 255, 1)',
    ]);
  });

  it('uses each adjacent color pair in ascending domain order', () => {
    const range = ['red', 'yellow', 'green', 'blue'];
    const color = linearColor({
      domain: [12, 0],
      range,
      interpolate: (a, b) => (t) => `${a}-${b}-${t}`,
    });
    expect(color.map(1)).toBe('blue-green-0.25');
    expect(color.map(5)).toBe('green-yellow-0.25');
    expect(color.map(9)).toBe('yellow-red-0.25');
    expect(range[0]).toBe('red');
  });

  it('keeps nice endpoints and updates colors when a clone changes', () => {
    const color = linearColor({
      domain: [1, 98],
      nice: true,
      range: 'red-#aaa-blue',
    });
    expect(color.getOptions().domain).toEqual([0, 100]);
    expect(color.map(50)).toBe('rgba(170, 170, 170, 1)');
    const clone = color.clone();
    clone.update({ domain: [2, 198], range: ['blue', 'green', 'red'] });
    expect(clone.map(100)).toBe('rgba(0, 128, 0, 1)');
    expect(color.map(100)).toBe('rgba(0, 0, 255, 1)');
  });

  it('retains explicit nonuniform color stops', () => {
    const color = linearColor({
      domain: [0, 20, 100],
      range: ['red', '#aaa', 'blue'],
    });
    expect(color.map(20)).toBe('rgba(170, 170, 170, 1)');
  });
});
