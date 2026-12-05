import './utils/useSnapshotMatchers';
import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';
import { sleep } from './utils/sleep';
import {
  dispatchFirstElementPointerMoveEvent,
  dispatchPlotEvent,
} from './utils/event';
import { kebabCase } from './utils/kebabCase';

// The stacks of B and C only fill a part of the plot,
// so there is a blank area right above them.
const barData = [
  { category: 'A', type: 'x', value: 30 },
  { category: 'A', type: 'y', value: 20 },
  { category: 'B', type: 'x', value: 10 },
  { category: 'B', type: 'y', value: 10 },
  { category: 'C', type: 'x', value: 5 },
  { category: 'C', type: 'y', value: 5 },
];

const lineData = [
  { x: 1, y: 5, series: 'a' },
  { x: 2, y: 12, series: 'a' },
  { x: 3, y: 8, series: 'a' },
  { x: 1, y: 15, series: 'b' },
  { x: 2, y: 6, series: 'b' },
  { x: 3, y: 18, series: 'b' },
];

function renderBar(canvas, container, tooltip = {}) {
  const chart = new Chart({ canvas, container });
  chart.options({
    type: 'interval',
    data: barData,
    encode: { x: 'category', y: 'value', color: 'type' },
    transform: [{ type: 'stackY' }],
    interaction: { tooltip },
  });
  return chart;
}

function renderLine(canvas, container, tooltip = {}) {
  const chart = new Chart({ canvas, container });
  chart.options({
    type: 'line',
    data: lineData,
    encode: { x: 'x', y: 'y', color: 'series' },
    interaction: { tooltip },
  });
  return chart;
}

function boundsOf(node) {
  const {
    min: [x0, y0],
    max: [x1, y1],
  } = node.getRenderBounds() ?? node.getBounds();
  return { x0, y0, x1, y1 };
}

// Hovers the blank area of the plot, right above the last bar.
function hoverBlankAboveLastBar(canvas) {
  const elements = canvas.document.getElementsByClassName('element');
  const bar = elements[elements.length - 1];
  const { x0, x1 } = boundsOf(bar);
  const plot = canvas.document.getElementsByClassName('plot')[0];
  const { y0, y1 } = boundsOf(plot);
  const offsetX = (x0 + x1) / 2;
  const offsetY = y0 + (y1 - y0) * 0.1;
  dispatchPlotEvent(canvas, 'pointermove', { offsetX, offsetY });
}

// Hovers the blank area near the top of the plot.
function hoverBlankTop(canvas) {
  const plot = canvas.document.getElementsByClassName('plot')[0];
  const { x0, y0, x1, y1 } = boundsOf(plot);
  const offsetX = x0 + (x1 - x0) * 0.8;
  const offsetY = y0 + (y1 - y0) * 0.1;
  dispatchPlotEvent(canvas, 'pointermove', { offsetX, offsetY });
}

const canvases = [];

function createCanvas() {
  const canvas = createNodeGCanvas(640, 480);
  canvases.push(canvas);
  return canvas;
}

function tooltipOf(canvas) {
  const container = canvas.getConfig().container as HTMLElement;
  return container.querySelector('.g2-tooltip') as HTMLElement | null;
}

function isTooltipShown(canvas) {
  const tooltip = tooltipOf(canvas);
  return !!tooltip && tooltip.style.visibility === 'visible';
}

// The tooltip is updated at most every 50ms, wait for the next slot.
const waitForNextUpdate = () => sleep(60);

function listenTooltipEvents(chart) {
  const events = [];
  chart.on('tooltip:show', ({ data }) => {
    const { title, items } = data;
    events.push(['show', title, items.map((d) => [d.name, d.value])]);
  });
  chart.on('tooltip:hide', () => events.push(['hide']));
  return events;
}

describe('interaction.tooltip.trigger', () => {
  const dir = `${__dirname}/snapshots/api/${kebabCase(
    'interactionTooltipTrigger',
  )}`;

  afterAll(() => canvases.forEach((canvas) => canvas.destroy()));

  it('plot (default) shows the tooltip over the blank area of a bar chart', async () => {
    const canvas = createCanvas();
    const chart = renderBar(canvas, document.createElement('div'));
    await chart.render();
    const events = listenTooltipEvents(chart);

    hoverBlankAboveLastBar(canvas);
    await waitForNextUpdate();

    expect(events).toHaveLength(1);
    expect(events[0][0]).toBe('show');
    expect(isTooltipShown(canvas)).toBe(true);
  });

  it('element only shows the tooltip over an element of a bar chart', async () => {
    const canvas = createCanvas();
    const chart = renderBar(canvas, document.createElement('div'), {
      trigger: 'element',
    });
    await chart.render();
    const events = listenTooltipEvents(chart);

    // The blank area of the plot does not trigger the tooltip.
    hoverBlankAboveLastBar(canvas);
    await waitForNextUpdate();
    expect(events).toEqual([['hide']]);
    expect(tooltipOf(canvas)).toBeNull();

    // The element under the pointer does.
    dispatchFirstElementPointerMoveEvent(canvas);
    await waitForNextUpdate();
    expect(events).toHaveLength(2);
    expect(events[1][0]).toBe('show');
    expect(isTooltipShown(canvas)).toBe(true);
    await expect(canvas).toMatchDOMSnapshot(dir, 'bar-element', {
      fileFormat: 'html',
      selector: '.g2-tooltip',
    });

    // Moving back to the blank area hides it.
    hoverBlankAboveLastBar(canvas);
    await waitForNextUpdate();
    expect(events).toHaveLength(3);
    expect(events[2]).toEqual(['hide']);
    expect(isTooltipShown(canvas)).toBe(false);
  });

  it('element only shows the series tooltip over an element of a line chart', async () => {
    const canvas = createCanvas();
    const chart = renderLine(canvas, document.createElement('div'), {
      trigger: 'element',
    });
    await chart.render();
    const events = listenTooltipEvents(chart);

    // The blank area of the plot does not trigger the tooltip.
    hoverBlankTop(canvas);
    await waitForNextUpdate();
    expect(events).toEqual([['hide']]);
    expect(tooltipOf(canvas)).toBeNull();

    // The element under the pointer does.
    dispatchFirstElementPointerMoveEvent(canvas);
    await waitForNextUpdate();
    expect(events).toHaveLength(2);
    expect(events[1][0]).toBe('show');
    expect(isTooltipShown(canvas)).toBe(true);
    await expect(canvas).toMatchDOMSnapshot(dir, 'line-element', {
      fileFormat: 'html',
      selector: '.g2-tooltip',
    });

    // Moving back to the blank area hides it.
    hoverBlankTop(canvas);
    await waitForNextUpdate();
    expect(events).toHaveLength(3);
    expect(events[2]).toEqual(['hide']);
    expect(isTooltipShown(canvas)).toBe(false);
  });

  it('plot (default) shows the series tooltip over the blank area of a line chart', async () => {
    const canvas = createCanvas();
    const chart = renderLine(canvas, document.createElement('div'));
    await chart.render();
    const events = listenTooltipEvents(chart);

    hoverBlankTop(canvas);
    await waitForNextUpdate();

    expect(events).toHaveLength(1);
    expect(events[0][0]).toBe('show');
    expect(isTooltipShown(canvas)).toBe(true);
  });
});
