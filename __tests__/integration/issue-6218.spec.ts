import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

describe('issue6218', () => {
  it.each([
    [{ type: 'band' }, {}, ['A', 'B'], ['A', 'B']],
    [
      { type: 'band' },
      { labelFormatter: (d) => d.toLowerCase() },
      ['A', 'B'],
      ['a', 'b'],
    ],
    [{ type: 'linear' }, { labelFormatter: '.1f' }, [1, 2], ['1.0', '2.0']],
    [{ type: 'linear', nice: true }, {}, [1, 2], ['1', '2']],
    [
      { type: 'time', mask: 'YYYY' },
      {},
      [new Date(2020, 0), new Date(2021, 0)],
      ['2020', '2021'],
    ],
  ])(
    'leaves slider labels blank until there is data (scale: %o, slider: %o)',
    async (scale, slider, values, labels) => {
      const canvas = createNodeGCanvas(640, 480);
      const chart = new Chart({
        canvas,
        container: document.createElement('div'),
      });
      const labelsOf = () =>
        canvas.document
          .getElementsByClassName('slider')[0]
          .getElementsByTagName('text')
          .map((node) => node.attributes.text);
      try {
        chart.options({
          type: 'point',
          data: [],
          encode: { x: 'x', y: 'y' },
          scale: { x: scale },
          slider: { x: slider },
          animate: false,
        });
        await chart.render();
        expect(labelsOf()).toEqual(['', '']);

        await chart.changeData(values.map((x, y) => ({ x, y })));
        expect(labelsOf()).toEqual(labels);
      } finally {
        chart.destroy();
      }
    },
  );
});
