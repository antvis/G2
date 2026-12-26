import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';
import { sleep } from './utils/sleep';

const TOKYO = '#1783FF';
const LONDON = '#00C9C9';

// London has no record in January and Tokyo has none in March.
const data = [
  { month: 'Jan', city: 'Tokyo', temperature: 7 },
  { month: 'Feb', city: 'Tokyo', temperature: 6.9 },
  { month: 'Feb', city: 'London', temperature: 4.2 },
  { month: 'Mar', city: 'London', temperature: 5.7 },
  { month: 'Apr', city: 'Tokyo', temperature: 14.5 },
  { month: 'Apr', city: 'London', temperature: 8.5 },
];

it('keeps the color of tooltip items when a series has no data at the focus', async () => {
  const chart = new Chart({
    canvas: createNodeGCanvas(640, 480),
    container: document.createElement('div'),
  });
  try {
    chart.options({
      type: 'view',
      data,
      encode: { x: 'month', y: 'temperature', color: 'city' },
      scale: { x: { domain: ['Jan', 'Feb', 'Mar', 'Apr'] } },
      children: [
        { type: 'line' },
        { type: 'point', tooltip: { items: [{ channel: 'y' }] } },
      ],
      interaction: { tooltip: { wait: 0 } },
      animate: false,
    });
    await chart.render();

    const colorsOf = async (month: string) => {
      const show = vi.fn();
      chart.on('tooltip:show', show);
      chart.emit('tooltip:show', { data: { data: { x: month } } });
      await sleep(20);
      chart.off('tooltip:show', show);
      const shown = show.mock.calls.map(([e]) => e.data).find((d) => d.items);
      return shown.items.map((d) => [d.value, d.color]);
    };

    // The line and the point of a city are the same item.
    expect(await colorsOf('Jan')).toEqual([[7, TOKYO]]);
    expect(await colorsOf('Mar')).toEqual([[5.7, LONDON]]);
    expect(await colorsOf('Apr')).toEqual([
      [14.5, TOKYO],
      [8.5, LONDON],
    ]);
  } finally {
    chart.destroy();
  }
});
