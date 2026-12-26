import { filterMarkDataByDomain } from '../../../src/interaction/adaptiveFilter';

describe('filterMarkDataByDomain', () => {
  it('returns the y extent of the data inside the x domain', () => {
    const markDataPairs = [
      {
        markKey: 'line',
        channelData: { x: [0, 1, 2, 3, 4], y: [[5, -2, 7, 1, 9]] },
      },
    ];
    expect(
      filterMarkDataByDomain(markDataPairs, [1, 3], false, false, false),
    ).toEqual([-2, 7]);
    expect(
      filterMarkDataByDomain(markDataPairs, [1, 3], false, false, true),
    ).toEqual([0, 7]);
  });

  it('handles a domain that covers more points than the call argument limit', () => {
    const n = 200_000;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = x.map((i) => Math.sin(i / 1000) * 100);
    const markDataPairs = [{ markKey: 'line', channelData: { x, y: [y] } }];
    const domain = filterMarkDataByDomain(
      markDataPairs,
      [0, n - 1],
      false,
      false,
      false,
    );
    expect(domain[0]).toBeCloseTo(-100, 3);
    expect(domain[1]).toBeCloseTo(100, 3);
  });
});
