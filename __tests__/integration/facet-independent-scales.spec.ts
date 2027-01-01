import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it.each([
  {
    y: { independent: true },
    domains: [
      [1, 2],
      [3, 4],
    ],
  },
  {
    y: { key: 'rate' },
    domains: [
      [1, 4],
      [1, 4],
    ],
  },
])(
  'respects the line scale $y in a dual-axis facetRect',
  async ({ y, domains }) => {
    const chart = new Chart({ canvas: createNodeGCanvas(640, 480) });
    const view = chart
      .facetRect()
      .data([
        { group: 'A', month: 'Jan', count: 100, rate: 1 },
        { group: 'A', month: 'Feb', count: 200, rate: 2 },
        { group: 'B', month: 'Jan', count: 300, rate: 3 },
        { group: 'B', month: 'Feb', count: 400, rate: 4 },
      ])
      .encode('x', 'group')
      .view();
    view.interval().encode('x', 'month').encode('y', 'count');
    view.line().encode('x', 'month').encode('y', 'rate').scale('y', y);

    try {
      await chart.render();
      const facets = chart.getContext().views.slice(1);
      expect(facets.map(({ scale }) => scale.y.getOptions().domain)).toEqual([
        [0, 400],
        [0, 400],
      ]);
      expect(facets.map(({ scale }) => scale.y1.getOptions().domain)).toEqual(
        domains,
      );
    } finally {
      chart.destroy();
    }
  },
);
