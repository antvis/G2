import { Chart } from '../../../src';
import { Box } from '../../../src/shape/box/box';
import { Diamond } from '../../../src/shape/point/diamond';
import { createNodeGCanvas } from '../../integration/utils/createNodeGCanvas';

describe('boxplot outliers', () => {
  let chart: Chart;

  beforeEach(() => {
    chart = new Chart({ canvas: createNodeGCanvas(640, 480) });
  });

  afterEach(() => chart.destroy());

  async function render(shape, style = {}) {
    const values = [
      118, 126, 135, 142, 150, 161, 172, 183, 194, 205, 218, 231, 243, 255,
      1000,
    ];
    chart.options({
      type: 'boxplot',
      data: values.map((y) => ({ x: 'A', y })),
      encode: { x: 'x', y: 'y', shape },
      style,
      animate: false,
    });
    await chart.render();
    const elements = chart
      .getContext()
      .canvas.document.querySelectorAll('.element');
    return elements.map(({ markType, __data__, style }) => ({
      type: markType,
      shape: __data__.shape,
      fill: style.fill,
      items: Object.fromEntries(
        __data__.items.map(({ name, value }) => [name, value]),
      ),
    }));
  }

  it.each([
    ['box', 'box', {}],
    ['violin', 'violin', {}],
    ['violin', { type: 'constant', value: 'violin' }, { point: true }],
  ])(
    'renders a hollow outlier for %s with shape %j',
    async (boxShape, shape, style) => {
      const elements = await render(shape, style);
      expect(elements).toMatchObject([
        { type: 'box', shape: boxShape, items: { max: 255 } },
        { type: 'point', fill: 'transparent', items: { outlier: 1000 } },
      ]);
    },
  );

  it('preserves point styles', async () => {
    const [, point] = await render('violin', { pointFill: 'red' });
    expect(point?.fill).toBe('red');
  });

  it('uses a registered violin point shape', async () => {
    chart.getContext().library['shape.point.violin'] = Diamond;
    const [, point] = await render('violin');
    expect(point).toMatchObject({ type: 'point', shape: 'violin' });
  });

  it('keeps a built-in point shape shared with the box', async () => {
    chart.getContext().library['shape.box.diamond'] = Box;
    const [, point] = await render('diamond');
    expect(point).toMatchObject({ type: 'point', shape: 'diamond' });
  });

  it('includes the maximum in the box when points are disabled', async () => {
    const elements = await render('violin', { point: false });
    expect(elements).toMatchObject([
      { type: 'box', shape: 'violin', items: { max: 1000 } },
    ]);
  });
});
