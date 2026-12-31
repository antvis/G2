import { Chart, TextMark, ViewComposition } from '../../src';
import { temperaturesLineLegendFilterChildrenText } from '../plots/interaction/temperatures-line-legend-filter-children-text';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it('keeps the month scale when filtering a reordered tuple annotation', async () => {
  const canvas = createNodeGCanvas(640, 480);
  const chart = new Chart({
    canvas,
    container: document.createElement('div'),
    width: 640,
    height: 480,
  });
  try {
    const spec = temperaturesLineLegendFilterChildrenText() as ViewComposition;
    const text = spec.children.find(
      (child) => child.type === 'text',
    ) as TextMark;
    text.transform = [
      { type: 'select', channel: 'y', selector: (I) => I.slice().reverse() },
      { type: 'filter', color: (v) => v === 'London' },
    ];
    chart.options(spec);
    await chart.render();
    const { domain } = chart.getScaleByChannel('x').getOptions();
    expect(domain).toHaveLength(12);
    expect(domain).toContain('Jul');
    expect(domain).not.toContain(undefined);
  } finally {
    chart.destroy();
  }
});
