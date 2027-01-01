import { filterMarkDataByDomain } from '../../../src/interaction/adaptiveFilter';

const filterDiscrete = (x: unknown[], y: number[], domain: unknown[]) =>
  filterMarkDataByDomain(
    [{ markKey: 'line', channelData: { x, y: [y] } }],
    domain,
    true,
    false,
    false,
  );

describe('filterMarkDataByDomain with a discrete source scale', () => {
  it('returns the y extent of the rows whose category is in the domain', () => {
    const x = ['2024-01-01', '2024-01-02', '2024-01-03'];
    const X = [...x, ...x];
    const Y = [1, 5, 100, -3, 8, -100];

    expect(filterDiscrete(X, Y, x.slice(0, 2))).toEqual([-3, 8]);
    expect(filterDiscrete(X, Y, x)).toEqual([-100, 100]);
    expect(filterDiscrete(X, Y, ['2024-01-04'])).toEqual([]);
  });

  it('matches categories by value and type', () => {
    const date = new Date(0);
    const X = [1, '1', NaN, null, date, new Date(0)];
    const Y = [1, 2, 3, 4, 5, 6];

    X.slice(0, 5).forEach((x, i) => {
      expect(filterDiscrete(X, Y, [x])).toEqual([Y[i], Y[i]]);
    });
  });

  it('keeps every row when many rows share a long domain', () => {
    const x = Array.from({ length: 5000 }, (_, i) => `day-${i}`);
    const X = Array.from({ length: 10 }, () => x).flat();
    const Y = X.map((_, i) => i);

    expect(filterDiscrete(X, Y, x)).toEqual([0, 49999]);
    expect(filterDiscrete(X, Y, x.slice(1000, 2000))).toEqual([1000, 46999]);
  });
});
