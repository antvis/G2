import { KDE } from '../../../src/data';

describe('KDE', () => {
  it.each(['-', '-1:'])('separates groups containing "%s"', async (sep) => {
    const kde = KDE({ field: 'value', groupBy: ['region', 'station'] });
    const west = [1, 2, 3].map((value) => ({
      region: `North${sep}West`,
      station: 'Lake',
      value,
    }));
    const north = [11, 12, 13].map((value) => ({
      region: 'North',
      station: `West${sep}Lake`,
      value,
    }));

    const rows = west.flatMap((row, i) => [row, north[i]]);
    expect(await kde(rows)).toEqual([
      ...(await kde(west)),
      ...(await kde(north)),
    ]);
  });

  it.each([NaN, undefined, null])(
    'ignores missing samples (%s)',
    async (missing) => {
      const kde = KDE({ field: 'value', groupBy: ['series'] });
      const rows = [0, 1, 2].map((value) => ({ series: 'A', value }));
      const gap = { series: 'A', value: missing };

      expect(await kde([rows[0], gap, ...rows.slice(1)])).toEqual(
        await kde(rows),
      );
    },
  );

  it('keeps zero as an observation', async () => {
    const kde = KDE({ field: 'value', groupBy: [] });
    const [row] = await kde([{ value: 0 }, { value: NaN }]);

    expect(row.y).toEqual([0]);
    expect(row.size).toEqual([1]);
  });

  it('preserves a group with no observations and its output names', async () => {
    const kde = KDE({
      field: 'value',
      groupBy: ['series'],
      as: ['price', 'density'],
    });
    const gap = { series: 'A', value: null };
    const rows = [100, 102, 104].map((value) => ({ series: 'B', value }));

    expect(await kde([gap, ...rows])).toEqual([
      { ...gap, price: [], density: [] },
      ...(await kde(rows)),
    ]);
  });
});
