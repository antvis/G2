import { Band } from '@antv/scale';
import { deepMix } from '@antv/util';
import { Primitive, TransformComponent as TC } from '../runtime';
import { JitterTransform } from '../spec';
import { column, columnOf } from './utils/helper';
import { domainOf } from './utils/order';

export type JitterOptions = Omit<JitterTransform, 'type'>;

export function rangeOf(
  value: Primitive[],
  scaleOptions: Record<string, any>,
  padding: number,
): [number, number] {
  if (value === null) return [-0.5, 0.5];
  const domain = domainOf(value, scaleOptions);
  const scale = new Band({ domain, range: [0, 1], padding });
  const step = scale.getBandWidth();
  return [-step / 2, step / 2];
}

export function interpolate(t: number, a: number, b: number): number {
  return a * (1 - t) + b * t;
}

/**
 * Random offsets for the rows in I. They are stored by row index, because I
 * can be a part of the data, say after a select or sample transform.
 */
export function jitterOf(
  I: number[],
  range: [number, number],
  random: () => number,
): number[] {
  const offsets: number[] = [];
  for (const i of I) offsets[i] = interpolate(random(), ...range);
  return offsets;
}

/**
 * The jitter transform produce dx and dy channels for marks (especially for point)
 * with ordinal x and y dimension, say to make them jitter in their own space.
 */
export const Jitter: TC<JitterOptions> = (options = {}) => {
  const {
    padding = 0,
    paddingX = padding,
    paddingY = padding,
    random = Math.random,
  } = options;
  return (I, mark) => {
    const { encode, scale } = mark;
    const { x: scaleX, y: scaleY } = scale;
    const [X] = columnOf(encode, 'x');
    const [Y] = columnOf(encode, 'y');
    const rangeX = rangeOf(X, scaleX, paddingX);
    const rangeY = rangeOf(Y, scaleY, paddingY);
    const DY = jitterOf(I, rangeY, random);
    const DX = jitterOf(I, rangeX, random);
    return [
      I,
      deepMix(
        {
          scale: {
            x: { padding: 0.5 },
            y: { padding: 0.5 },
          },
        },
        mark,
        {
          encode: { dy: column(DY), dx: column(DX) },
        },
      ),
    ];
  };
};

Jitter.props = {};
