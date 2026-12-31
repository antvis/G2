import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it('keeps the last row for fixed-position text across data changes', async () => {
  const canvas = createNodeGCanvas(400, 300);
  const chart = new Chart({
    canvas,
    container: document.createElement('div'),
    width: 400,
    height: 300,
  });
  const data = [
    { time: 1, value: 1081 },
    { time: 2, value: 379 },
  ];
  const labels = () =>
    canvas.document
      .getElementsByTagName('text')
      .map((node) => node.attributes.text);
  try {
    chart.options({
      type: 'text',
      data,
      encode: { x: 'time', y: 'value', text: (d) => d.value.toFixed(2) },
      transform: [{ type: 'selectX', selector: 'last' }],
      style: { x: '100%', y: -10 },
      axis: false,
      animate: false,
    });
    await chart.render();
    expect(labels()).toEqual(['379.00']);
    await chart.changeData([...data, { time: 3, value: 741 }]);
    expect(labels()).toEqual(['741.00']);

    await chart.changeData([]);
    expect(labels()).toEqual([]);
  } finally {
    chart.destroy();
  }
});
