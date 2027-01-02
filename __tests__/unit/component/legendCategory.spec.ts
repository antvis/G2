import { Canvas } from '@antv/g';
import { Ordinal } from '@antv/scale';
import { LegendCategory } from '../../../src/component/legendCategory';
import { Light } from '../../../src/theme/light';
import { createNodeGCanvas } from '../../integration/utils/createNodeGCanvas';

function renderLegend(title?: string | string[] | false, theme = Light()) {
  const scale = new Ordinal({
    domain: ['a', 'b'],
    range: ['#1890ff', '#2fc25b'],
  });
  scale.update({
    // @ts-ignore G2 attaches scale name on options
    name: 'color',
  });
  const component = LegendCategory({
    position: 'top',
    title: title as any,
  });
  const node = component({
    scales: [scale],
    value: {
      bbox: { x: 0, y: 0, width: 320, height: 60 },
      library: {},
    },
    theme,
    markState: new Map(),
  } as any);
  return node.children[0] as any;
}

describe('LegendCategory title', () => {
  let canvas: Canvas;

  beforeEach(async () => {
    canvas = createNodeGCanvas(320, 60);
    await canvas.ready;
  });

  it('shows an explicit string title even when the theme defaults title to false', () => {
    const category = renderLegend('Category');
    expect(category.attributes.showTitle).toBe(true);
    expect(category.attributes.titleText).toBe('Category');
  });

  it('keeps inferred array titles hidden when the theme defaults title to false', () => {
    const category = renderLegend(['genre']);
    expect(category.attributes.showTitle).toBe(false);
    expect(category.attributes.titleText).toBe('genre');
  });

  it('respects an explicit false title even when the theme enables titles', () => {
    const theme = Light();
    theme.legendCategory.title = true;
    const category = renderLegend(false, theme);
    expect(category.attributes.showTitle).toBe(false);
  });

  it('hides the title when an empty string is passed explicitly', () => {
    const category = renderLegend('');
    expect(category.attributes.showTitle).toBe(false);
  });

  it('keeps inferred array titles visible when the theme enables titles', () => {
    const theme = Light();
    theme.legendCategory.title = true;
    const category = renderLegend(['genre'], theme);
    expect(category.attributes.showTitle).toBe(true);
    expect(category.attributes.titleText).toBe('genre');
  });
});
