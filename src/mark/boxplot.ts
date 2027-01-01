import { min as d3Min, max as d3Max, quantile } from '@antv/vendor/d3-array';
import { CompositeMarkComponent as CC } from '../runtime';
import { BoxPlotMark } from '../spec';
import { createGroups } from '../transform/utils/order';
import { subObject } from '../utils/helper';
import { maybeAnimation, subTooltip } from '../utils/mark';

export type BoxPlotOptions = Omit<BoxPlotMark, 'type'>;

function min(I: number[], V: number[]): number {
  return d3Min(I, (i) => V[i]);
}

function max(I: number[], V: number[]): number {
  return d3Max(I, (i) => V[i]);
}

function lower(I: number[], V: number[]): number {
  const Q1 = q1(I, V);
  // Rounding can put the fence inside the box when the quartiles are equal.
  const lo = Math.min(Q1, Q1 * 2.5 - q3(I, V) * 1.5);
  return d3Min(I, (i) => (V[i] >= lo ? V[i] : NaN));
}

function q1(I: number[], V: number[]): number {
  return quantile(I, 0.25, (i) => V[i]);
}

function q2(I: number[], V: number[]): number {
  return quantile(I, 0.5, (i) => V[i]);
}

function q3(I: number[], V: number[]): number {
  return quantile(I, 0.75, (i) => V[i]);
}

function upper(I: number[], V: number[]): number {
  const Q3 = q3(I, V);
  const hi = Math.max(Q3, Q3 * 2.5 - q1(I, V) * 1.5);
  return d3Max(I, (i) => (V[i] <= hi ? V[i] : NaN));
}

/**
 * Group marks like groupX and reserve outlier indexes.
 */
function OutlierY() {
  return (I: number[], mark, { library }) => {
    const { shape, ...encode } = mark.encode;
    const { y } = encode;
    const { value: V } = y;
    const GI = createGroups(['x', 'color', 'series'], I, mark);
    const FI = GI.flatMap((I) => {
      const lo = lower(I, V);
      const hi = upper(I, V);
      return I.filter((i) => V[i] < lo || V[i] > hi);
    });
    // Let outliers use their own style or default for box-only shapes.
    const shapeName = shape?.constant ? shape.value[0] : undefined;
    if (
      typeof shapeName === 'string' &&
      !library['mark.point']?.props?.shape?.[shapeName] &&
      !library[`shape.point.${shapeName}`]
    ) {
      return [FI, { ...mark, encode }];
    }
    return [FI, mark];
  };
}

export const Boxplot: CC<BoxPlotOptions> = (options) => {
  const {
    data,
    encode,
    style = {},
    tooltip = {},
    transform,
    animate,
    ...rest
  } = options;
  const { point = true, ...restStyle } = style;
  const { y } = encode;
  const encodeY = { y, y1: y, y2: y, y3: y, y4: y };
  const qy = { y1: q1, y2: q2, y3: q3 };
  const markTransform = Array.isArray(transform)
    ? transform
    : transform
    ? [transform]
    : [];

  // Tooltips.
  const boxTooltip = subTooltip(
    tooltip,
    'box',
    {
      items: [
        { channel: 'y', name: 'min' },
        { channel: 'y1', name: 'q1' },
        { channel: 'y2', name: 'q2' },
        { channel: 'y3', name: 'q3' },
        { channel: 'y4', name: 'max' },
      ],
    },
    true,
  );
  const pointTooltip = subTooltip(tooltip, 'point', {
    title: { channel: 'x' },
    items: [{ name: 'outlier', channel: 'y' }],
  });

  // Only show min and max instead of lower and upper.
  // Only draw a box.
  if (!point) {
    return {
      type: 'box',
      data: data,
      transform: [
        ...markTransform,
        {
          type: 'groupX',
          y: min,
          ...qy,
          y4: max,
        },
      ],
      encode: { ...encode, ...encodeY },
      style: restStyle,
      tooltip: boxTooltip,
      ...rest,
    };
  }

  const boxStyle = subObject(restStyle, 'box');
  const pointStyle = subObject(restStyle, 'point');
  return [
    // Draw five-number box.
    {
      type: 'box',
      data: data,
      transform: [
        ...markTransform,
        {
          type: 'groupX',
          y: lower,
          ...qy,
          y4: upper,
        },
      ],
      encode: { ...encode, ...encodeY },
      style: boxStyle,
      tooltip: boxTooltip,
      animate: maybeAnimation(animate, 'box'),
      ...rest,
    },
    // Draw outliers.
    {
      type: 'point',
      data: data,
      transform: [...markTransform, { type: OutlierY }],
      encode,
      style: { ...pointStyle },
      tooltip: pointTooltip,
      animate: maybeAnimation(animate, 'point'),
    },
  ];
};

Boxplot.props = {};
