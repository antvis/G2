import { CustomEvent, Path } from '@antv/g';
import { ELEMENT_CLASS_NAME } from '../../src';
import { renderSpec } from './utils/renderSpec';

describe('issue5500', () => {
  it.each([
    [false, false],
    [true, false],
    [false, true],
  ])(
    'links the rendered edges of stacked intervals (transpose: %s, reversed: %s)',
    async (transpose, reversed) => {
      const canvas = await renderSpec(() => ({
        type: 'interval',
        data: [
          { x: 'A', y: 2, group: 'base' },
          { x: 'A', y: 5, group: 'top' },
          { x: 'B', y: 4, group: 'base' },
          { x: 'B', y: 1, group: 'top' },
        ],
        encode: { x: 'x', y: 'y', color: 'group' },
        transform: [{ type: 'stackY' }],
        coordinate: { transform: transpose ? [{ type: 'transpose' }] : [] },
        scale: { x: { range: reversed ? [1, 0] : [0, 1] } },
        style: { maxWidth: 40 },
        interaction: { elementHighlightByColor: { link: true } },
        axis: false,
        legend: false,
        animate: false,
      }));
      try {
        const { document } = canvas;
        const bars = document.getElementsByClassName(ELEMENT_CLASS_NAME);
        const axis = transpose ? 'y' : 'x';
        const fill = bars[1].getAttribute('fill');
        const [a, b] = bars
          .filter((bar) => bar.getAttribute('fill') === fill)
          .map((bar) => bar.parsedStyle)
          .sort((a, b) => a[axis] - b[axis]);
        bars[1].dispatchEvent(new CustomEvent('pointerover'));
        const link = document.getElementsByClassName('element-link')[0] as Path;
        const path = link.parsedStyle.d.absolutePath;
        expect(a[transpose ? 'height' : 'width']).toBe(40);
        const corners = path.slice(0, 4).map((p) => p.slice(1));
        expect(corners).toEqual(
          transpose
            ? [
                [a.x + a.width, a.y + a.height],
                [b.x + b.width, b.y],
                [b.x, b.y],
                [a.x, a.y + a.height],
              ]
            : [
                [a.x + a.width, a.y],
                [b.x, b.y],
                [b.x, b.y + b.height],
                [a.x + a.width, a.y + a.height],
              ],
        );
      } finally {
        canvas.destroy();
      }
    },
  );
});
