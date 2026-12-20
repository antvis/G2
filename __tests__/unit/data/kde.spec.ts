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
});
