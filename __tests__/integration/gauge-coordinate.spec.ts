import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it.each([
  [undefined, Math.PI],
  [{ endAngle: Math.PI / 2 }, Math.PI / 2],
] as const)(
  'inherits radial view options before applying gauge overrides: %o',
  async (coordinate, endAngle) => {
    const canvas = createNodeGCanvas(400, 400);
    const chart = new Chart({
      canvas,
      container: document.createElement('div'),
      width: 400,
      height: 400,
    });
    try {
      chart.options({
        type: 'view',
        coordinate: {
          type: 'radial',
          startAngle: 0,
          endAngle: Math.PI,
          innerRadius: 0.7,
        },
        children: [
          {
            type: 'gauge',
            data: { value: { percent: 0.5 } },
            coordinate,
            axis: false,
          },
        ],
      });
      await chart.render();
      const { transformations } = chart.getCoordinate().getOptions();
      expect(transformations.find(([type]) => type === 'polar')).toEqual([
        'polar',
        0,
        endAngle,
        0.7,
        1,
      ]);
    } finally {
      chart.destroy();
    }
  },
);
