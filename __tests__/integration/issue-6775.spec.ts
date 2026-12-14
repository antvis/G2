import { Chart, seriesOf } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';
import { dispatchFirstElementPointerMoveEvent } from './utils/event';

it.each([{ range: ['red', 'blue'] }, { range: ['red', 'blue', 'red'] }])(
  'keeps shared tooltip names when the color range %o repeats',
  async ({ range }) => {
    const canvas = createNodeGCanvas(640, 480);
    const chart = new Chart({
      canvas,
      container: document.createElement('div'),
    });
    try {
      chart.options({
        type: 'interval',
        data: [
          { x: 'X', y: 10, club: 'A' },
          { x: 'X', y: 20, club: 'B' },
          { x: 'X', y: 10, club: 'C' },
        ],
        encode: { x: 'x', y: 'y', color: 'club' },
        scale: { color: { range } },
        interaction: { tooltip: { shared: true } },
        animate: false,
      });
      await chart.render();

      const show = vi.fn();
      chart.on('tooltip:show', show);
      dispatchFirstElementPointerMoveEvent(canvas);

      // A and C share both a color and a value but are separate tooltip items.
      const { items } = show.mock.calls[0][0].data;
      expect(items.map((item) => item.name)).toEqual(['A', 'B', 'C']);
      const elements = canvas.document.getElementsByClassName('element');
      expect(elements.map(seriesOf)).toEqual(['A', 'B', 'C']);
    } finally {
      chart.destroy();
    }
  },
);
