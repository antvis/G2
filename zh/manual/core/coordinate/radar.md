---
title: "radar"
description: "将多个数据维度映射为从中心向外放射的独立坐标轴，用封闭多边形对比多维数据。"
language: "zh"
canonical: "https://g2.antv.antgroup.com/zh/manual/core/coordinate/radar/"
version: "5.4.9"
---

[资料索引](/llms.txt)

## 概述

雷达坐标系（Radar）由平行坐标系和极坐标系组合而成：平行坐标系把一条记录的多个维度排成一组序列，极坐标系再把这组序列弯成一个圆。于是每个维度都对应一条从中心向外的坐标轴，所有坐标轴等角分布，组成一个星形网格。每条数据记录被绘制成一个封闭的多边形，多边形在各个轴上的位置对应该维度的取值。

雷达坐标系常用于以下场景：

- 多维能力评估：例如对比产品、员工、运动员在多个指标上的表现
- 多条记录的多维对比：在一个视图中同时比较多条记录的多个变量
- 各维度量纲不同的多维数据：每个维度可以使用自己的比例尺

### 坐标系原理

雷达坐标系的变换分两步：

1. 平行（parallel）：把 n 个维度的值映射成一组归一化的序列
2. 极坐标（polar）：把这组序列映射为等角分布的坐标轴，维度的值映射为半径

第一个维度位于 12 点钟方向，其余维度沿顺时针方向依次排列。`line` 标记会把一条记录的各个维度依次连成折线，并自动闭合。

### 与 polar 坐标系的区别

常见的"雷达图"也可以用 `polar` 坐标系配合 `x`、`y` 编码来画（见 [polar](/zh/manual/core/coordinate/polar/)）。两者的区别在于比例尺：

- `polar`：所有维度共用同一个 `y` 比例尺，适合各维度量纲相同的数据
- `radar`：每个维度拥有独立的 `position` 比例尺，各维度的取值范围可以不同

### 开始使用



```ts
import { Chart } from '@antv/g2';

const dimensions = ['性能', '易用', '稳定', '安全', '生态'];
const data = [
  { name: '产品 A', 性能: 85, 易用: 60, 稳定: 75, 安全: 55, 生态: 65 },
  { name: '产品 B', 性能: 60, 易用: 90, 稳定: 65, 安全: 80, 生态: 70 },
];

// 每个维度对应一个独立的通道：position、position1、position2 ...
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



## 使用场景

雷达坐标系适合以下场景：

1. **多维评估**：用一个多边形概括一条记录在多个指标上的整体表现，例如能力模型、产品测评
2. **轮廓对比**：把多条记录的多边形叠在一起，比较它们的形状差异，而不只是单项数值的高低
3. **维度量纲不一致**：各维度的取值范围差别很大时，可以为每个维度单独设置比例尺

### 注意事项

1. **只支持 `line` 标记**：多字段的 `position` 编码目前只有 `line` 标记支持。`area`、`point` 等标记要求 `x`、`y` 通道，在雷达坐标系下会报 `Missing encoding for channel: x`。需要填充效果时，可以直接给 `line` 标记设置 `fill`（只设置 `fillOpacity` 不会生效，`line` 默认没有填充）
2. **统一各维度的量程**：如果没有指定比例尺，每个维度会按各自数据的取值范围归一化，多边形会因此失真。各维度量纲相同时，像上面的例子一样为每个通道指定相同的定义域
3. **维度顺序**：相邻的维度在视觉上更接近，把需要相互比较的维度放在一起更易于观察
4. **记录数量**：多边形过多时会相互遮挡，可以使用透明度或交互式的筛选来保持可读性

## 配置项

| 参数        | 说明                         | 类型   | 默认值               | 必选 |
| ----------- | ---------------------------- | ------ | -------------------- | ---- |
| startAngle  | 起始弧度，第一个维度轴的方向 | number | `-Math.PI / 2`       |      |
| endAngle    | 结束弧度                     | number | `(Math.PI * 3) / 2` |      |
| innerRadius | 内半径，范围 0-1             | number | `0`                  |      |
| outerRadius | 外半径，范围 0-1             | number | `1`                  |      |

### 角度单位说明

角度使用弧度（radians），沿顺时针方向增大。常用角度与钟表位置的对照如下：

| 角度 | 弧度 | 位置               |
| ---- | ---- | ------------------ |
| 0°   | 0    | 3 点钟方向         |
| 90°  | π/2  | 6 点钟方向         |
| 180° | π    | 9 点钟方向         |
| 270° | 3π/2 | 12 点钟方向        |
| 360° | 2π   | 3 点钟方向（一周） |

默认的 `startAngle` 是 `-Math.PI / 2`，与 `3π/2` 是同一个方向，所以第一个维度位于 12 点钟方向。

## 常见用例

### 1. 带填充的雷达图

多边形是闭合的，给 `line` 标记设置 `fill` 和 `fillOpacity` 就可以得到填充效果。



```ts
import { Chart } from '@antv/g2';

const dimensions = ['力量', '速度', '耐力', '技巧', '心态'];
const data = [{ name: '张三', 力量: 80, 速度: 70, 耐力: 60, 技巧: 90, 心态: 75 }];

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



### 2. 空心雷达图

通过 `innerRadius` 留出中心的空间，各维度的刻度从内圈开始。



```ts
import { Chart } from '@antv/g2';

const dimensions = ['沟通', '执行', '创新', '学习', '协作'];
const data = [
  { name: '本季度', 沟通: 80, 执行: 70, 创新: 60, 学习: 85, 协作: 75 },
  { name: '上季度', 沟通: 65, 执行: 72, 创新: 55, 学习: 70, 协作: 68 },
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



### 3. 调整起始角度

把 `startAngle` 和 `endAngle` 同时平移，可以让雷达图整体旋转。下面的例子让第一个维度位于 3 点钟方向。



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
  // 默认是 -Math.PI / 2 到 3 * Math.PI / 2，这里整体顺时针旋转了 90°
  coordinate: { type: 'radar', startAngle: 0, endAngle: Math.PI * 2 },
  data,
  encode: { position: dimensions, color: 'name' },
  scale,
  axis,
});

chart.render();
```



### 4. 为每个维度设置独立的量程

各维度的取值范围差别很大时，可以分别设置每个通道的比例尺，把它们归一化到同一个网格上。



```ts
import { Chart } from '@antv/g2';

const dimensions = ['销量（万）', '评分', '复购率（%）'];
const data = [
  { name: '店铺甲', '销量（万）': 12, 评分: 4.8, '复购率（%）': 35 },
  { name: '店铺乙', '销量（万）': 30, 评分: 4.2, '复购率（%）': 20 },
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



## 完整示例

下面的例子为每个维度设置了标题，并且只在第一条轴上显示刻度值，让图表更简洁。



```ts
import { Chart } from '@antv/g2';

const dimensions = ['语文', '数学', '英语', '物理', '化学', '生物'];
const data = [
  { name: '小明', 语文: 90, 数学: 75, 英语: 85, 物理: 70, 化学: 80, 生物: 65 },
  { name: '小红', 语文: 70, 数学: 92, 英语: 78, 物理: 88, 化学: 85, 生物: 90 },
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
      // 只在第一条轴上显示刻度值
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
  title: '六门课程成绩对比',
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
