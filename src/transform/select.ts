import { maxIndex, minIndex, sort } from '@antv/vendor/d3-array';
import { TransformComponent as TC } from '../runtime';
import { SelectTransform, Selector } from '../spec';
import { defined } from '../utils/helper';
import { columnOf } from './utils/helper';
import { createGroups } from './utils/order';

export type SelectOptions = Omit<SelectTransform, 'type'>;

type SelectorFunction = (I: number[], V: number[]) => number[];

function first(I: number[], V: number[]): number[] {
  return [I[0]];
}

function last(I: number[], V: number[]): number[] {
  const i = I.length - 1;
  return [I[i]];
}

function max(I: number[], V: number[]): number[] {
  const i = maxIndex(I, (i) => V[i]);
  return [I[i]];
}

function min(I: number[], V: number[]): number[] {
  const i = minIndex(I, (i) => V[i]);
  return [I[i]];
}

function median(I: number[], V: number[]): number[] {
  // Unlike d3's medianIndex, this skips missing values and works for strings.
  const sorted = sort(
    I.filter((i) => defined(V[i])),
    (i) => V[i],
  );
  return sorted.length ? [sorted[(sorted.length - 1) >> 1]] : first(I, V);
}

function normalizeSelector(selector: Selector): SelectorFunction {
  if (typeof selector === 'function') return selector;
  const registry = { first, last, max, min, median };
  return registry[selector] || first;
}

/**
 * The select transform groups marks with specified channels, and
 * filter index by specified selector for each series, say to
 * pull a single or multiple values out of each series.
 */
export const Select: TC<SelectOptions> = (options = {}) => {
  const { groupBy = 'series', channel, selector } = options;
  return (I, mark) => {
    const { encode } = mark;
    const groups = createGroups(groupBy, I, mark);
    const [V] = columnOf(encode, channel);
    const selectFunction = normalizeSelector(selector);
    return [groups.flatMap((GI) => selectFunction(GI, V as number[])), mark];
  };
};

Select.props = {};
