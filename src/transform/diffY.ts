import { deepMix } from '@antv/util';
import { TransformComponent as TC } from '../runtime';
import { DiffYTransform } from '../spec';
import { column, columnOf } from './utils/helper';
import { createGroups } from './utils/order';

export type DiffYOptions = Omit<DiffYTransform, 'type'>;

/**
 * Set y1 to the smaller of y and the largest other y in the group.
 * Keep y1 unchanged if there is no other y to compare with.
 */
export const DiffY: TC<DiffYOptions> = (options = {}) => {
  const { groupBy = 'x' } = options;
  return (I, mark) => {
    const { encode } = mark;
    const [Y] = columnOf(encode, 'y');
    const [Y1, fy1] = columnOf(encode, 'y1');

    // Create groups and apply specified order for each group.
    const groups = createGroups(groupBy, I, mark);

    // Only adjust Y1 channel.
    const newY1 = new Array(I.length);
    for (const G of groups) {
      if (G.length === 1) {
        const [i] = G;
        newY1[i] = Y1 ? Y1[i] : 0;
        continue;
      }
      // Only a unique maximum can be larger than every other value.
      let max = -Infinity;
      let second = -Infinity;
      let maxIndex = -1;
      for (const i of G) {
        newY1[i] = Y[i];
        const value = +Y[i];
        if (value > max) {
          second = Math.max(second, max);
          max = value;
          maxIndex = i;
        } else {
          second = Math.max(second, value);
        }
      }
      if (max > second) newY1[maxIndex] = second;
    }

    return [
      I,
      deepMix({}, mark, {
        encode: {
          y1: column(newY1, fy1),
        },
      }),
    ];
  };
};

DiffY.props = {};
