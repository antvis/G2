import { Chart } from '../../src';
import { LEGEND_ITEMS_CLASS_NAME } from '../../src/interaction/legendFilter';
import { createNodeGCanvas } from './utils/createNodeGCanvas';
import { createPromise, dispatchFirstShapeEvent } from './utils/event';

it('dims category legend values and restores their own fill on reset', async () => {
  const canvas = createNodeGCanvas(600, 320);
  const chart = new Chart({ canvas, container: document.createElement('div') });
  const data = [
    { type: 'A', value: 40 },
    { type: 'B', value: 60 },
  ];
  chart
    .interval()
    .data(data)
    .encode('x', 'type')
    .encode('y', 'value')
    .encode('color', 'type')
    .animate(false);
  chart.legend('color', {
    itemLabelFill: '#123456',
    itemValueFill: '#654321',
    itemValueText: (_, i) => `${data[i].value}%`,
  });

  const click = async (event: string) => {
    const [done, resolve] = createPromise();
    chart.once(event, resolve);
    dispatchFirstShapeEvent(canvas, LEGEND_ITEMS_CLASS_NAME, 'click', {
      nativeEvent: true,
    });
    await done;
  };
  const fills = (part: string) =>
    canvas.document
      .getElementsByClassName(`legend-category-item-${part}`)
      .map((node) => node.style.fill);

  try {
    await chart.render();
    await click('legend:filter');
    expect(fills('label')).toEqual(['#aaa', '#123456']);
    expect(fills('value')).toEqual(['#aaa', '#654321']);

    await click('legend:reset');
    expect(fills('label')).toEqual(['#123456', '#123456']);
    expect(fills('value')).toEqual(['#654321', '#654321']);
  } finally {
    chart.destroy();
  }
});
