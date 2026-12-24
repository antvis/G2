import { CustomEvent } from '@antv/g';
import { chartEmitScrollbarFilter as render } from '../plots/api/chart-emit-scrollbar-filter';
import { SCROLLBAR_CLASS_NAME } from '../../src/interaction/scrollbarFilter';
import { createNodeGCanvas } from './utils/createNodeGCanvas';
import { sleep } from './utils/sleep';
import { createPromise } from './utils/event';

describe('scrollbar', () => {
  const canvas = createNodeGCanvas(800, 500);

  it('clicking the track should filter the view.', async () => {
    const { chart, finished } = render({
      canvas,
      container: document.createElement('div'),
    });
    await finished;
    await sleep(20);

    const [SX] = Array.from(
      canvas.document.getElementsByClassName(SCROLLBAR_CLASS_NAME),
    ) as any[];

    const [filtered, resolve] = createPromise();
    chart.on('scrollbarX:filter', (event) => {
      if (!event.nativeEvent) return;
      expect(event.data.selection).toEqual([
        ['2001-12', '2002-05'],
        [0, 450],
      ]);
      resolve();
    });

    const [x, y] = SX.getPosition();
    SX.slider.dispatchEvent(
      new CustomEvent('trackClick', {
        detail: { canvas: { x: x + SX.attributes.trackLength * 0.75, y } },
      }),
    );
    await sleep(20);
    await filtered;
  });

  afterAll(() => {
    canvas?.destroy();
  });
});
