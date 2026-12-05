import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it.each([{ percent: 0 }, { percent: 0, target: 70, total: 100 }])(
  'renders zero percent using the percentage scale: %o',
  async (value) => {
    const canvas = createNodeGCanvas(400, 400);
    const chart = new Chart({
      canvas,
      container: document.createElement('div'),
      width: 400,
      height: 400,
    });
    try {
      chart.gauge().data({ value }).axis(false);
      await chart.render();
      expect(chart.getScaleByChannel('y').getOptions().domain).toEqual([0, 1]);
      expect(
        canvas.document
          .getElementsByTagName('text')
          .map((node) => node.attributes.text),
      ).toContain('0');
    } finally {
      chart.destroy();
    }
  },
);
