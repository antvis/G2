import { G2Spec } from '../../../src';

export function penguinsBoxPlotGrouped(): G2Spec {
  return {
    type: 'boxplot',
    inset: 6,
    data: {
      type: 'fetch',
      value: 'data/penguins.csv',
    },
    transform: [{ type: 'dodgeX' }],
    encode: {
      x: 'species',
      color: 'sex',
      y: 'flipper_length_mm',
    },
  };
}
