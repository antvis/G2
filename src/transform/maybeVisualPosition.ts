import { deepMix } from '@antv/util';
import { TransformComponent as TC } from '../runtime';
import { column } from './utils/helper';

export type MaybeVisualPositionOptions = { phase?: 'before' | 'after' };

/**
 * Set visual position with style.x and style.y.
 * The priority of style.x, style.y is higher than data.
 */
export const MaybeVisualPosition: TC<MaybeVisualPositionOptions> = ({
  phase,
} = {}) => {
  return (I, mark) => {
    const { data, style = {}, ...restMark } = mark;
    const { x: x0, y: y0, ...rest } = style;
    if (x0 == undefined || y0 == undefined) return [I, mark];
    // Let text transforms select a row before replacing its coordinates.
    // Supply fixed coordinates only for channels without an encoding.
    if (phase === 'before' && Array.isArray(data) && mark.transform?.length) {
      const encode = { x: column([x0]), y: column([y0]), ...mark.encode };
      return [I, { ...mark, encode }];
    }
    // Keep an empty selection empty, but allow standalone annotations.
    const index = phase === 'after' ? I.slice(0, 1) : [0];
    const [i = 0] = index;
    const X = [];
    const Y = [];
    X[i] = x0 || 0;
    Y[i] = y0 || 0;
    return [
      index,
      deepMix({ data: phase === 'after' ? data : [0] }, restMark, {
        cartesian: true,
        encode: {
          x: column(X),
          y: column(Y),
        },
        scale: {
          x: { type: 'identity', independent: true, guide: null }, // hide axis
          y: { type: 'identity', independent: true, guide: null }, // hide axis
        },
        style: rest,
      }),
    ];
  };
};

MaybeVisualPosition.props = {};
