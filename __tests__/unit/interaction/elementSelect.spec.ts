import { CustomEvent as GCustomEvent } from '@antv/g';
import { vi } from 'vitest';
import { Chart, ELEMENT_CLASS_NAME, PLOT_CLASS_NAME } from '../../../src';
import { createDatumof } from '../../../src/interaction/utils';
import { createNodeGCanvas } from '../../integration/utils/createNodeGCanvas';

const FACET_DATA = [
  { id: 'a1', group: 'A', step: 'View', value: 100 },
  { id: 'a2', group: 'A', step: 'Click', value: 60 },
  { id: 'b1', group: 'B', step: 'View', value: 90 },
  { id: 'b2', group: 'B', step: 'Click', value: 45 },
  { id: 'c1', group: 'C', step: 'View', value: 80 },
  { id: 'c2', group: 'C', step: 'Click', value: 30 },
];

async function createFacetFunnelChart({
  single = true,
  region = true,
}: {
  single?: boolean;
  region?: boolean;
} = {}) {
  const canvas = createNodeGCanvas(800, 400);
  const chart = new Chart({
    container: document.createElement('div'),
    canvas,
  });

  chart.options({
    type: 'facetRect',
    data: FACET_DATA,
    encode: { x: 'group' },
    legend: false,
    children: [
      {
        type: 'interval',
        encode: { x: 'step', y: 'value', color: 'step', shape: 'funnel' },
        transform: [{ type: 'symmetryY' }],
        coordinate: { transform: [{ type: 'transpose' }] },
        animate: false,
        axis: false,
        legend: false,
        state: {
          selected: { opacity: 1 },
          unselected: { opacity: 0.2 },
        },
        interaction: {
          elementSelect: { single, region },
          tooltip: false,
        },
      },
    ],
  });

  await chart.render();
  return { chart, canvas };
}

function getElements(canvas: any) {
  return Array.from(
    canvas.document.getElementsByClassName(ELEMENT_CLASS_NAME),
  ) as any[];
}

function getPlots(canvas: any) {
  return Array.from(
    canvas.document.getElementsByClassName(PLOT_CLASS_NAME),
  ) as any[];
}

function selectedIds(chart: Chart, canvas: any) {
  const datum = createDatumof(chart.getContext().views);
  return getElements(canvas)
    .filter((el) => el.__states__?.includes('selected'))
    .map((el) => datum(el).id);
}

function unselectedIds(chart: Chart, canvas: any) {
  const datum = createDatumof(chart.getContext().views);
  return getElements(canvas)
    .filter((el) => el.__states__?.includes('unselected'))
    .map((el) => datum(el).id);
}

describe('elementSelect in facetRect', () => {
  it.each([true, false])(
    'keeps selected element across every facet when region=%s',
    async (region) => {
      const { chart, canvas } = await createFacetFunnelChart({
        single: true,
        region,
      });

      try {
        for (const [id, peerId] of [
          ['a1', 'a2'],
          ['b2', 'b1'],
          ['c1', 'c2'],
          ['a2', 'a1'],
        ]) {
          chart.emit('element:unselect', {});
          chart.emit('element:select', { data: { data: [{ id }] } });

          expect(selectedIds(chart, canvas)).toEqual([id]);
          expect(unselectedIds(chart, canvas)).toEqual([peerId]);
        }
      } finally {
        canvas.destroy();
      }
    },
  );

  it('selects matching elements across multiple facets in multi-select mode', async () => {
    const { chart, canvas } = await createFacetFunnelChart({
      single: false,
      region: false,
    });

    try {
      chart.emit('element:select', {
        data: { data: [{ id: 'a1' }, { id: 'c2' }] },
      });

      expect(selectedIds(chart, canvas).sort()).toEqual(['a1', 'c2']);
      expect(unselectedIds(chart, canvas).sort()).toEqual(['a2', 'c1']);
    } finally {
      canvas.destroy();
    }
  });

  it('clears selections across all facets with or without an event payload', async () => {
    const { chart, canvas } = await createFacetFunnelChart({
      single: false,
      region: false,
    });

    try {
      chart.emit('element:select', {
        data: { data: [{ id: 'a1' }, { id: 'b2' }] },
      });
      expect(selectedIds(chart, canvas).sort()).toEqual(['a1', 'b2']);

      chart.emit('element:unselect', {});
      expect(selectedIds(chart, canvas)).toEqual([]);
      expect(unselectedIds(chart, canvas)).toEqual([]);

      chart.emit('element:select', {
        data: { data: [{ id: 'a2' }, { id: 'c1' }] },
      });
      expect(selectedIds(chart, canvas).sort()).toEqual(['a2', 'c1']);

      chart.emit('element:unselect');
      expect(selectedIds(chart, canvas)).toEqual([]);
      expect(unselectedIds(chart, canvas)).toEqual([]);
    } finally {
      canvas.destroy();
    }
  });

  it('isolates native click clears and avoids spurious nativeEvent on programmatic toggle-off', async () => {
    const { chart, canvas } = await createFacetFunnelChart({
      single: true,
      region: false,
    });
    const nativeUnselect = vi.fn();
    chart.on('element:unselect', (event) => {
      if (event?.nativeEvent) nativeUnselect(event);
    });

    try {
      chart.emit('element:select', { data: { data: [{ id: 'a1' }] } });
      expect(selectedIds(chart, canvas)).toEqual(['a1']);

      // A native clear click in facet B should notify external listeners
      // without clearing facet A via the shared emitter.
      const plots = getPlots(canvas);
      const facetBPlot = plots[plots.length - 1];
      facetBPlot.dispatchEvent(new GCustomEvent('click', {}));

      expect(nativeUnselect).toHaveBeenCalledTimes(1);
      expect(selectedIds(chart, canvas)).toEqual(['a1']);

      // Programmatically toggling off the already-selected element clears it
      // without emitting a nativeEvent: true unselect event.
      nativeUnselect.mockClear();
      chart.emit('element:select', { data: { data: [{ id: 'a1' }] } });

      expect(selectedIds(chart, canvas)).toEqual([]);
      expect(unselectedIds(chart, canvas)).toEqual([]);
      expect(nativeUnselect).not.toHaveBeenCalled();
    } finally {
      canvas.destroy();
    }
  });
});
