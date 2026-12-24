---
title: "radar"
description: "Map each data dimension to its own axis radiating from the center, and compare multi-dimensional records with closed polygons."
language: "en"
canonical: "https://g2.antv.antgroup.com/en/manual/core/coordinate/radar/"
version: "5.4.9"
---

[Resource index](/llms.txt)

## Overview

The radar coordinate system combines the parallel and the polar coordinate system. The parallel part lines up the dimensions of one record, and the polar part bends that line into a circle. Each dimension becomes an axis radiating from the center. The axes are evenly distributed in angle and form a star-shaped grid. Every data record is drawn as one closed polygon, and its position on each axis is the value of that dimension.

The radar coordinate system is commonly used for:

- Multi-dimensional assessments: comparing products, employees or players across several indicators
- Comparing several records across many variables in a single view
- Dimensions with different units: every dimension can have a scale of its own

### How it works

The transformation has two steps:

1. Parallel: map the values of n dimensions to a normalized sequence
2. Polar: map that sequence to evenly distributed axes, with the value of each dimension mapped to the radius

The first dimension points to 12 o'clock, and the remaining dimensions follow clockwise. The `line` mark connects the dimensions of one record and closes the path automatically.

### Difference from the polar coordinate system

A conventional "radar chart" can also be drawn with the `polar` coordinate system and `x` / `y` encoding (see [polar](/en/manual/core/coordinate/polar/)). They differ in their scales:

- `polar`: all dimensions share one `y` scale, which suits data whose dimensions have the same unit
- `radar`: every dimension has its own `position` scale, so the dimensions can have different ranges

### Getting started



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Performance', 'Usability', 'Stability', 'Security', 'Ecosystem'];
const data = [
  { name: 'Product A', Performance: 85, Usability: 60, Stability: 75, Security: 55, Ecosystem: 65 },
  { name: 'Product B', Performance: 60, Usability: 90, Stability: 65, Security: 80, Ecosystem: 70 },
];

// Each dimension gets its own channel: position, position1, position2, ...
const keyOf = (i: number) => 'position' + (i || '');
const scale = Object.fromEntries(
  dimensions.map((_, i) => [keyOf(i), { domainMin: 0, domainMax: 100 }]),
);
const axis = Object.fromEntries(dimensions.map((_, i) => [keyOf(i), { zIndex: 1 }]));

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  coordinate: { type: 'radar' },
  data,
  encode: { position: dimensions, color: 'name' },
  scale,
  axis,
});

chart.render();
```



## When to use

The radar coordinate system is a good fit when:

1. **Assessing many dimensions**: one polygon summarizes a record across several indicators, as in a competency model or a product review
2. **Comparing shapes**: overlay the polygons of several records to compare their overall shape, not just single values
3. **Dimensions have different units**: give each dimension its own scale when their ranges differ a lot

### Notes

1. **Only the `line` mark is supported**: the `line` mark is currently the only mark that supports a multi-field `position` encoding. Marks such as `area` and `point` require the `x` and `y` channels and throw `Missing encoding for channel: x` in the radar coordinate system. To fill the polygon, set `fill` on the `line` mark (`fillOpacity` alone has no effect, since `line` has no fill by default)
2. **Use a shared domain**: without explicit scales, every dimension is normalized to the range of its own data, which distorts the polygons. When the dimensions share a unit, specify the same domain for every channel as in the example above
3. **Dimension order**: adjacent dimensions sit closer to each other, so place the dimensions to compare next to each other
4. **Number of records**: too many polygons overlap and hide each other. Use transparency or interactive filtering to keep the chart readable

## Options

| Parameter   | Description                                  | Type   | Default              | Required |
| ----------- | -------------------------------------------- | ------ | -------------------- | -------- |
| startAngle  | Start angle, the direction of the first axis | number | `-Math.PI / 2`       |          |
| endAngle    | End angle                                    | number | `(Math.PI * 3) / 2` |          |
| innerRadius | Inner radius, between 0 and 1                | number | `0`                  |          |
| outerRadius | Outer radius, between 0 and 1                | number | `1`                  |          |

### Angles

Angles are in radians and increase clockwise. The common angles map to clock positions as follows:

| Angle | Radians | Position                  |
| ----- | ------- | ------------------------- |
| 0°    | 0       | 3 o'clock                 |
| 90°   | π/2     | 6 o'clock                 |
| 180°  | π       | 9 o'clock                 |
| 270°  | 3π/2    | 12 o'clock                |
| 360°  | 2π      | 3 o'clock (full circle)   |

The default `startAngle` is `-Math.PI / 2`, which is the same direction as `3π/2`, so the first dimension points to 12 o'clock.

## Examples

### 1. Filled radar

The polygon is closed, so setting `fill` and `fillOpacity` on the `line` mark fills it.



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Strength', 'Speed', 'Stamina', 'Technique', 'Mindset'];
const data = [{ name: 'Alice', Strength: 80, Speed: 70, Stamina: 60, Technique: 90, Mindset: 75 }];

const keyOf = (i: number) => 'position' + (i || '');
const scale = Object.fromEntries(
  dimensions.map((_, i) => [keyOf(i), { domainMin: 0, domainMax: 100 }]),
);
const axis = Object.fromEntries(dimensions.map((_, i) => [keyOf(i), { zIndex: 1 }]));

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  coordinate: { type: 'radar' },
  data,
  encode: { position: dimensions },
  scale,
  axis,
  style: { stroke: '#5B8FF9', lineWidth: 2, fill: '#5B8FF9', fillOpacity: 0.2 },
});

chart.render();
```



### 2. Hollow radar

`innerRadius` leaves the center empty, and the ticks of every dimension start from the inner ring.



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Communication', 'Execution', 'Innovation', 'Learning', 'Teamwork'];
const data = [
  { name: 'This quarter', Communication: 80, Execution: 70, Innovation: 60, Learning: 85, Teamwork: 75 },
  { name: 'Last quarter', Communication: 65, Execution: 72, Innovation: 55, Learning: 70, Teamwork: 68 },
];

const keyOf = (i: number) => 'position' + (i || '');
const scale = Object.fromEntries(
  dimensions.map((_, i) => [keyOf(i), { domainMin: 0, domainMax: 100 }]),
);
const axis = Object.fromEntries(dimensions.map((_, i) => [keyOf(i), { zIndex: 1 }]));

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  coordinate: { type: 'radar', innerRadius: 0.3 },
  data,
  encode: { position: dimensions, color: 'name' },
  scale,
  axis,
});

chart.render();
```



### 3. Changing the start angle

Shifting `startAngle` and `endAngle` together rotates the whole chart. The example below puts the first dimension at 3 o'clock.



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Q1', 'Q2', 'Q3', 'Q4'];
const data = [
  { name: '2025', Q1: 70, Q2: 85, Q3: 60, Q4: 90 },
  { name: '2026', Q1: 82, Q2: 78, Q3: 88, Q4: 70 },
];

const keyOf = (i: number) => 'position' + (i || '');
const scale = Object.fromEntries(
  dimensions.map((_, i) => [keyOf(i), { domainMin: 0, domainMax: 100 }]),
);
const axis = Object.fromEntries(dimensions.map((_, i) => [keyOf(i), { zIndex: 1 }]));

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  // The default is -Math.PI / 2 to 3 * Math.PI / 2. This rotates it by 90° clockwise.
  coordinate: { type: 'radar', startAngle: 0, endAngle: Math.PI * 2 },
  data,
  encode: { position: dimensions, color: 'name' },
  scale,
  axis,
});

chart.render();
```



### 4. A scale for each dimension

When the ranges of the dimensions differ a lot, set the scale of each channel separately to normalize them onto the same grid.



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Sales (10k)', 'Rating', 'Repeat purchase (%)'];
const data = [
  { name: 'Store A', 'Sales (10k)': 12, Rating: 4.8, 'Repeat purchase (%)': 35 },
  { name: 'Store B', 'Sales (10k)': 30, Rating: 4.2, 'Repeat purchase (%)': 20 },
];

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  coordinate: { type: 'radar' },
  data,
  encode: { position: dimensions, color: 'name' },
  scale: {
    position: { domainMin: 0, domainMax: 40 },
    position1: { domainMin: 0, domainMax: 5 },
    position2: { domainMin: 0, domainMax: 50 },
  },
  axis: { position: { zIndex: 1 }, position1: { zIndex: 1 }, position2: { zIndex: 1 } },
});

chart.render();
```



## A complete example

The example below gives every dimension a title and shows tick labels only on the first axis, which keeps the chart uncluttered.



```ts
import { Chart } from '@antv/g2';

const dimensions = ['Chinese', 'Math', 'English', 'Physics', 'Chemistry', 'Biology'];
const data = [
  { name: 'Ming', Chinese: 90, Math: 75, English: 85, Physics: 70, Chemistry: 80, Biology: 65 },
  { name: 'Hong', Chinese: 70, Math: 92, English: 78, Physics: 88, Chemistry: 85, Biology: 90 },
];

const keyOf = (i: number) => 'position' + (i || '');
const scale = Object.fromEntries(
  dimensions.map((_, i) => [keyOf(i), { domainMin: 0, domainMax: 100 }]),
);
const axis = Object.fromEntries(
  dimensions.map((dimension, i) => [
    keyOf(i),
    {
      zIndex: 1,
      title: dimension,
      titleFontSize: 12,
      titleSpacing: 10,
      // Show tick labels on the first axis only
      label: i === 0,
    },
  ]),
);

const chart = new Chart({
  container: 'container',
  autoFit: true,
});

chart.options({
  type: 'line',
  title: 'Scores across six subjects',
  coordinate: { type: 'radar' },
  data,
  encode: { position: dimensions, color: 'name' },
  scale,
  axis,
  style: { lineWidth: 2 },
  legend: { color: { position: 'bottom', layout: { justifyContent: 'center' } } },
  interaction: { tooltip: { series: false } },
});

chart.render();
```
