import { DataComponent as DC } from '../runtime';
import { SortByTransform } from '../spec';
import { normalizeFields } from './utils/fields';

export type SortByOptions = Omit<SortByTransform, 'type'>;

/**
 * Immutable data sort by specified fields.
 */
export const SortBy: DC<SortByOptions> = (options) => {
  const { fields: F = [] } = options;

  const normalizedF = normalizeFields(F, true);

  return (data) => {
    const comparator = (a: any, b: any) =>
      normalizedF.reduce((ret: number, [field, order = true]) => {
        if (ret !== 0) {
          return ret;
        }

        const x = a[field];
        const y = b[field];
        if (x < y) return order ? -1 : 1;
        if (x > y) return order ? 1 : -1;
        return 0;
      }, 0);

    return [...data].sort(comparator);
  };
};

SortBy.props = {};
