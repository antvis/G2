import { Rect } from '@antv/g';
import { Color, rect } from '../../../src/shape/interval/color';

describe('Color radius', () => {
  const points = [
    [0, 0],
    [100, 0],
    [100, 100],
    [0, 100],
  ];
  const coordinate = { getOptions: () => ({ transformations: [] }) } as any;
  const document = { createElement: () => new Rect({}) } as any;

  it('applies array radii to the four corners', () => {
    const shape = rect(document, points, {}, coordinate, {
      radius: [10, 20, 30],
    });
    expect(shape.style.radius).toEqual([10, 20, 30, 20]);
  });

  it('allows individual corners to override array radii', () => {
    const shape = rect(document, points, {}, coordinate, {
      radius: [10, 20, 30, 40],
      radiusTopLeft: 0,
      radiusBottomRight: 50,
    });
    expect(shape.style.radius).toEqual([0, 20, 50, 40]);
  });

  it('supports inner radius arrays and per-corner overrides', () => {
    const color = Color(
      {
        colorAttribute: 'fill',
        innerRadius: [1, 2, 3],
        innerRadiusTopRight: 0,
        first: false,
        last: false,
      },
      { coordinate, document },
    );
    const shape = color(points, { color: 'red' }, {});
    expect(shape.style.radius).toEqual([1, 0, 3, 2]);
  });
});
