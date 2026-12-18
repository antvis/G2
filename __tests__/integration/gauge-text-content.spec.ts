import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it.each(['Ready', ''])(
  'renders the literal gauge textContent %j',
  async (textContent) => {
    const canvas = createNodeGCanvas(400, 400);
    const chart = new Chart({
      canvas,
      container: document.createElement('div'),
      width: 400,
      height: 400,
    });
    try {
      chart
        .gauge()
        .data({ value: { target: 30, total: 100 } })
        .style({ textContent })
        .legend(false)
        .axis(false);
      await chart.render();
      expect(
        canvas.document
          .getElementsByTagName('text')
          .map((node) => node.attributes.text),
      ).toEqual([textContent]);
    } finally {
      chart.destroy();
    }
  },
);
