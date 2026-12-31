import { Chart } from '../../src';
import { SLIDER_CLASS_NAME } from '../../src/interaction/sliderFilter';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

it('zooms the slider on a wheel event in an SVG chart', async () => {
  const canvas = createNodeGCanvas(400, 300);
  const chart = new Chart({
    canvas,
    container: document.createElement('div'),
    width: 400,
    height: 300,
  });

  try {
    chart.options({
      type: 'line',
      data: [
        { x: 0, y: 1 },
        { x: 5, y: 3 },
        { x: 10, y: 2 },
      ],
      encode: { x: 'x', y: 'y' },
      slider: { x: { values: [0, 1] } },
      interaction: {
        sliderFilter: false,
        sliderWheel: { y: false },
      },
      animate: false,
    });
    await chart.render();

    const svg = canvas.getContextService().getDomElement();
    expect(svg).toBeInstanceOf(SVGElement);
    const [slider] = canvas.document.getElementsByClassName(SLIDER_CLASS_NAME);
    expect(slider.attributes.values).toEqual([0, 1]);

    const wheel = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      clientX: 200,
      clientY: 150,
      deltaY: -10,
    });
    svg.firstElementChild.dispatchEvent(wheel);

    expect(wheel.defaultPrevented).toBe(true);
    const [start, end] = slider.attributes.values;
    expect(start).toBeGreaterThan(0);
    expect(end).toBeLessThan(1);
    expect(end).toBeGreaterThan(start);
  } finally {
    chart.destroy();
  }
});
