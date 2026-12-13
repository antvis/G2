import { Chart } from '../../src';
import { createNodeGCanvas } from './utils/createNodeGCanvas';

const data = [
  { x: 'A', y: 10, type: 'T1' },
  { x: 'B', y: 20, type: 'T2' },
];

async function renderLegend(options: Record<string, any>) {
  const canvas = createNodeGCanvas(400, 300);
  const chart = new Chart({
    canvas,
    container: document.createElement('div'),
    width: 400,
    height: 300,
  });
  try {
    chart.options(options);
    await chart.render();
    const [legend] = canvas.document.getElementsByClassName('legend-category');
    const titleNodes =
      canvas.document.getElementsByClassName('g2-legend-title');
    const [itemsGroup] =
      canvas.document.getElementsByClassName('legend-items-group');
    return {
      showTitle: legend?.attributes?.showTitle,
      titleText: legend?.attributes?.titleText,
      titles: titleNodes.map((node) => ({
        text: node.attributes.text,
        fill: node.attributes.fill,
        fontSize: node.attributes.fontSize,
      })),
      itemsTransform: itemsGroup?.style?.transform,
      legendBBoxHeight: legend?.parentElement?.attributes?.height,
    };
  } finally {
    chart.destroy();
  }
}

describe('issue7224', () => {
  it('keeps categorical legend title hidden by default when title is omitted', async () => {
    const res = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
    });
    expect(res.showTitle).toBe(false);
    expect(res.titles).toEqual([]);
  });

  it('renders categorical legend title when configured as a string', async () => {
    const defaultRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
    });
    const res = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          title: '类型',
        },
      },
    });
    expect(res.showTitle).toBe(true);
    expect(res.titleText).toBe('类型');
    expect(res.titles).toHaveLength(1);
    expect(res.titles[0].text).toBe('类型');
    expect(res.legendBBoxHeight).toBeGreaterThan(defaultRes.legendBBoxHeight);
    expect(res.itemsTransform).toMatch(/^translate\(0,\s*[1-9]\d*/);
  });

  it('renders categorical legend title when configured as a string array', async () => {
    const defaultRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
    });
    const res = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          title: ['类型A', '类型B'],
        },
      },
    });
    expect(res.showTitle).toBe(true);
    expect(res.titleText).toBe('类型A, 类型B');
    expect(res.titles).toHaveLength(1);
    expect(res.titles[0].text).toBe('类型A, 类型B');
    expect(res.legendBBoxHeight).toBeGreaterThan(defaultRes.legendBBoxHeight);
  });

  it('renders the encoded field name when title is set to true', async () => {
    const res = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          title: true,
        },
      },
    });
    expect(res.showTitle).toBe(true);
    expect(res.titleText).toBe('type');
    expect(res.titles).toHaveLength(1);
    expect(res.titles[0].text).toBe('type');

    // Callback encode with no field name should not render literal "true".
    const noFieldRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: (d) => d.type },
      legend: {
        color: {
          title: true,
        },
      },
    });
    expect(noFieldRes.titles).toEqual([]);
  });

  it.each([false, null, '', []])(
    'hides categorical legend title when title is %p',
    async (title) => {
      const res = await renderLegend({
        type: 'interval',
        data,
        encode: { x: 'x', y: 'y', color: 'type' },
        legend: {
          color: {
            title,
          },
        },
      });
      expect(res.showTitle).toBe(false);
      expect(res.titles).toEqual([]);
    },
  );

  it('respects custom title styles and vertical legend position', async () => {
    const res = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          position: 'right',
          title: '类型',
          titleFill: '#ff0000',
          titleFontSize: 16,
        },
      },
    });
    expect(res.showTitle).toBe(true);
    expect(res.titles).toHaveLength(1);
    expect(res.titles[0]).toEqual({
      text: '类型',
      fill: '#ff0000',
      fontSize: 16,
    });
  });

  it('respects theme.legendCategory.title and allows user title: false override', async () => {
    const themeEnabledRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      theme: {
        legendCategory: {
          title: true,
        },
      },
    });
    expect(themeEnabledRes.showTitle).toBe(true);
    expect(themeEnabledRes.titles).toHaveLength(1);
    expect(themeEnabledRes.titles[0].text).toBe('type');

    const userDisabledRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      theme: {
        legendCategory: {
          title: true,
        },
      },
      legend: {
        color: {
          title: false,
        },
      },
    });
    expect(userDisabledRes.showTitle).toBe(false);
    expect(userDisabledRes.titles).toEqual([]);
    expect(themeEnabledRes.legendBBoxHeight).toBeGreaterThan(
      userDisabledRes.legendBBoxHeight,
    );
  });

  it('respects explicit showTitle overrides in both rendering and layout', async () => {
    const defaultRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
    });
    const hiddenRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          title: '类型',
          showTitle: false,
        },
      },
    });
    expect(hiddenRes.showTitle).toBe(false);
    expect(hiddenRes.titles).toEqual([]);
    expect(hiddenRes.legendBBoxHeight).toBe(defaultRes.legendBBoxHeight);

    const shownRes = await renderLegend({
      type: 'interval',
      data,
      encode: { x: 'x', y: 'y', color: 'type' },
      legend: {
        color: {
          showTitle: true,
        },
      },
    });
    expect(shownRes.showTitle).toBe(true);
    expect(shownRes.titles.map((d) => d.text)).toEqual(['type']);
    expect(shownRes.legendBBoxHeight).toBeGreaterThan(
      defaultRes.legendBBoxHeight,
    );
  });

  it('renders title on standalone categorical legends component', async () => {
    const stringRes = await renderLegend({
      type: 'view',
      children: [
        {
          type: 'legends',
          title: '图例标题',
          scale: {
            color: {
              type: 'ordinal',
              domain: ['T1', 'T2'],
              range: ['steelblue', 'orange'],
            },
          },
        },
      ],
    });
    expect(stringRes.showTitle).toBe(true);
    expect(stringRes.titles.map((d) => d.text)).toEqual(['图例标题']);

    const arrayRes = await renderLegend({
      type: 'view',
      children: [
        {
          type: 'legends',
          title: ['分类A', '分类B'],
          scale: {
            color: {
              type: 'ordinal',
              domain: ['T1', 'T2'],
              range: ['steelblue', 'orange'],
            },
          },
        },
      ],
    });
    expect(arrayRes.showTitle).toBe(true);
    expect(arrayRes.titles.map((d) => d.text)).toEqual(['分类A, 分类B']);
  });

  it('supports toggling categorical legend title across re-renders', async () => {
    const canvas = createNodeGCanvas(400, 300);
    const chart = new Chart({
      canvas,
      container: document.createElement('div'),
      width: 400,
      height: 300,
    });
    try {
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'x', y: 'y', color: 'type' },
        legend: { color: { title: '类型' } },
      });
      await chart.render();
      expect(
        canvas.document
          .getElementsByClassName('g2-legend-title')
          .map((n) => n.attributes.text),
      ).toEqual(['类型']);

      chart.options({
        type: 'interval',
        data,
        encode: { x: 'x', y: 'y', color: 'type' },
        legend: { color: { title: false } },
      });
      await chart.render();
      expect(canvas.document.getElementsByClassName('g2-legend-title')).toEqual(
        [],
      );
    } finally {
      chart.destroy();
    }
  });

  it('handles categorical legend title consistently on facetRect compositions', async () => {
    const facetData = [
      { site: 'S1', x: 'A', y: 10, type: 'T1' },
      { site: 'S1', x: 'B', y: 20, type: 'T2' },
      { site: 'S2', x: 'A', y: 15, type: 'T1' },
      { site: 'S2', x: 'B', y: 25, type: 'T2' },
    ];

    const defaultRes = await renderLegend({
      type: 'facetRect',
      data: facetData,
      encode: { x: 'site' },
      children: [
        {
          type: 'interval',
          encode: { x: 'x', y: 'y', color: 'type' },
        },
      ],
    });
    expect(defaultRes.showTitle).toBe(false);
    expect(defaultRes.titles).toEqual([]);

    const titledRes = await renderLegend({
      type: 'facetRect',
      data: facetData,
      encode: { x: 'site' },
      children: [
        {
          type: 'interval',
          encode: { x: 'x', y: 'y', color: 'type' },
          legend: { color: { title: '类型' } },
        },
      ],
    });
    expect(titledRes.showTitle).toBe(true);
    expect(titledRes.titles.map((d) => d.text)).toEqual(['类型']);
    expect(titledRes.legendBBoxHeight).toBeGreaterThan(
      defaultRes.legendBBoxHeight,
    );
  });
});
