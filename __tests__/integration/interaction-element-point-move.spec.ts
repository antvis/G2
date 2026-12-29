import { CustomEvent } from '@antv/g';
import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

describe('interaction.elementPointMove', () => {
  const canvas = createNodeGCanvas(400, 200);
  const chart = new Chart({ canvas, width: 400, height: 200 });

  afterAll(() => chart.destroy());

  it('keeps the selected line draggable after moving its first point', async () => {
    chart.options({
      type: 'line',
      data: [
        { x: 'a', y: 6, series: 'A' },
        { x: 'b', y: 4, series: 'A' },
        { x: 'a', y: 2, series: 'B' },
        { x: 'b', y: 3, series: 'B' },
      ],
      encode: { x: 'x', y: 'y', color: 'series' },
      scale: { y: { domain: [0, 10] } },
      interaction: { elementPointMove: true },
      animate: false,
    });
    await chart.render();
    chart.emit('element-point:select', { data: { selection: [0] } });

    const points = () => canvas.document.getElementsByName('movePoint');
    const first = points()[0];
    const y = first.getAttribute('cy');
    first.dispatchEvent(new CustomEvent('mousedown', { clientY: 0 }));
    window.dispatchEvent(new MouseEvent('mousemove', { clientY: 20 }));
    first.dispatchEvent(new CustomEvent('mouseup', { bubbles: true }));

    await vi.waitFor(() => {
      const updated = points();
      expect(updated).toHaveLength(2);
      expect(updated[0]).not.toBe(first);
      expect(updated[0].getAttribute('cy')).toBeCloseTo(y + 20, 0);
    });
  });
});
