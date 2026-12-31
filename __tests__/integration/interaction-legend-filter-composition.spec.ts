import { CustomEvent } from '@antv/g';
import { Chart, G2Spec } from '../../src';
import {
  itemsOf,
  labelOf,
  legendsOf,
  markerOf,
} from '../../src/interaction/legendFilter';
import { selectG2Elements } from '../../src/interaction/utils';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

describe('legendFilter in compositions', () => {
  let chart: Chart;
  let canvas: ReturnType<typeof createNodeGCanvas>;

  const data = ['p', 'q', 'r'].flatMap((facet) =>
    ['m', 'n'].flatMap((row) =>
      ['A', 'B', 'C'].map((series) => ({ facet, row, series, y: 1 })),
    ),
  );
  // The fill tells which chart and which series an element belongs to.
  const interval = (range = ['red', 'green', 'blue']): G2Spec => ({
    type: 'interval',
    encode: { x: 'series', y: 'y', color: 'series' },
    scale: { color: { range } },
  });
  const other = () => interval(['pink', 'lime', 'navy']);

  async function render(options: G2Spec) {
    canvas = createNodeGCanvas(640, 480);
    chart = new Chart({ canvas, container: document.createElement('div') });
    chart.options({ data, animate: false, ...options } as G2Spec);
    await chart.render();
  }

  afterEach(() => chart.destroy());

  const legends = () => legendsOf(canvas.document.documentElement);
  const legendOf = (color: string) =>
    legends().find((legend) =>
      itemsOf(legend).some((d) => markerOf(d).attr('fill') === color),
    );
  const click = (legend, value: string) =>
    itemsOf(legend)
      .find((d) => labelOf(d).attr('text') === value)
      .dispatchEvent(new CustomEvent('click'));
  // Fills of the elements, without the transparent cells of facets.
  const fills = () =>
    Array.from(
      new Set(
        selectG2Elements(canvas.document.documentElement)
          .map((d) => d.attr('fill'))
          .filter((d) => d !== 'transparent'),
      ),
    ).sort();

  it('filters only the chart of the legend in spaceFlex', async () => {
    await render({ type: 'spaceFlex', children: [interval(), other()] });
    const first = legendOf('red');
    const second = legendOf('pink');

    click(first, 'B');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'lime', 'navy', 'pink', 'red']),
    );
    expect(legends()).toHaveLength(2);

    click(second, 'C');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'lime', 'pink', 'red']),
    );
    expect(legends()).toHaveLength(2);

    click(first, 'B');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'green', 'lime', 'pink', 'red']),
    );
  });

  it('filters only the chart of the legend in spaceLayer', async () => {
    await render({ type: 'spaceLayer', children: [interval(), other()] });
    click(legendOf('pink'), 'B');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'green', 'navy', 'pink', 'red']),
    );
    expect(legends()).toHaveLength(2);
  });

  it('filters all the facets, but not the chart next to them', async () => {
    await render({
      type: 'spaceFlex',
      children: [
        { type: 'facetRect', encode: { x: 'facet' }, children: [interval()] },
        other(),
      ],
    });
    click(legendOf('red'), 'B');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'lime', 'navy', 'pink', 'red']),
    );

    click(legendOf('pink'), 'C');
    await vi.waitFor(() =>
      expect(fills()).toEqual(['blue', 'lime', 'pink', 'red']),
    );
  });

  it.each<[string, G2Spec]>([
    [
      'facetRect',
      { type: 'facetRect', encode: { y: 'row' }, children: [interval()] },
    ],
    ['spaceFlex', { type: 'spaceFlex', children: [interval(), interval()] }],
    ['spaceLayer', { type: 'spaceLayer', children: [interval(), interval()] }],
  ])('filters the views of a %s inside a facet', async (_, child) => {
    await render({
      type: 'facetRect',
      encode: { x: 'facet' },
      children: [child],
    } as G2Spec);
    click(legends()[0], 'B');
    await vi.waitFor(() => expect(fills()).toEqual(['blue', 'red']));
  });

  it.each(['spaceFlex', 'spaceLayer'])(
    'filters all charts by a legend without a chart in %s',
    async (type) => {
      const legend = {
        type: 'legends',
        height: 60,
        scale: {
          color: {
            type: 'ordinal',
            domain: ['A', 'B', 'C'],
            range: ['red', 'green', 'blue'],
          },
        },
      };
      await render({
        type,
        children: [
          legend,
          { ...interval(), legend: false },
          { ...other(), legend: false },
        ],
      } as G2Spec);
      const all = ['blue', 'green', 'lime', 'navy', 'pink', 'red'];
      expect(fills()).toEqual(all);

      click(legends()[0], 'B');
      await vi.waitFor(() =>
        expect(fills()).toEqual(['blue', 'navy', 'pink', 'red']),
      );

      click(legends()[0], 'B');
      await vi.waitFor(() => expect(fills()).toEqual(all));
    },
  );

  it.each<[string, () => G2Spec]>([
    [
      'facetRect',
      () => ({
        type: 'facetRect',
        encode: { y: 'row' },
        children: () => ({ ...interval(), legend: false }),
      }),
    ],
    [
      'spaceFlex',
      () => ({
        type: 'spaceFlex',
        children: [
          { ...interval(), legend: false },
          { ...interval(), legend: false },
        ],
      }),
    ],
  ])('works if a function returns the %s inside a facet', async (_, child) => {
    await render({
      type: 'facetRect',
      encode: { x: 'facet', color: 'series' },
      scale: { color: { range: ['red', 'green', 'blue'] } },
      children: child,
    } as G2Spec);
    expect(fills()).toEqual(['blue', 'green', 'red']);
    click(legends()[0], 'B');
    await vi.waitFor(() => expect(fills()).toEqual(['blue', 'red']));
  });
});
