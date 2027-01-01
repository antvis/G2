import { Fetch } from '../../../src/data';

describe.skip('Fetch', () => {
  it('Fetch({...}) returns a function fetching json by default', async () => {
    const transform = Fetch({
      value:
        'https://gw.alipayobjects.com/os/bmw-prod/ce45e3d7-ba78-4a08-b411-28df40ef9b7f.json',
    });
    const data = await transform({});
    expect(data).toEqual([
      { genre: 'Sports', sold: 275 },
      { genre: 'Strategy', sold: 115 },
      { genre: 'Action', sold: 120 },
      { genre: 'Shooter', sold: 350 },
      { genre: 'Other', sold: 150 },
    ]);
  });

  it('Fetch({...}) returns a function fetching json formatted by autoType config', async () => {
    const transform = Fetch({
      value:
        'https://gw.alipayobjects.com/os/bmw-prod/87092954-aed4-48b2-93ba-b07b255f04a2.csv',
      format: 'csv',
      autoType: true,
    });

    const data = await transform({});
    expect(data[0].weight).toEqual(5);
  });
});

describe('Fetch format', () => {
  const builtinFetch = global.fetch;

  beforeAll(() => {
    // @ts-ignore
    global.fetch = async () => ({
      text: async () => 'name,value\ncsv,1',
      json: async () => [{ name: 'json', value: 1 }],
    });
  });

  afterAll(() => {
    global.fetch = builtinFetch;
  });

  it.each([
    ['data/a.csv', 'csv'],
    ['data/a.json', 'json'],
    ['https://example.com/a.csv?v=1.2', 'csv'],
    ['https://example.com/a.json?token=ab.cd#top', 'json'],
    ['https://example.com/a.csv#top', 'csv'],
    ['https://example.com/a.json?from=b.csv', 'json'],
    ['https://example.com/download?file=a.csv', 'csv'],
  ])('infers the format of %s', async (value, name) => {
    const data = await Fetch({ value })({});
    expect(data[0]).toEqual({ name, value: 1 });
  });

  it('prefers the specified format', async () => {
    const data = await Fetch({ value: 'data/a.json', format: 'csv' })({});
    expect(data[0]).toEqual({ name: 'csv', value: 1 });
  });

  it('throws for an unknown format', async () => {
    await expect(Fetch({ value: 'data/a.txt?v=1' })({})).rejects.toThrow(
      'Unknown format',
    );
  });
});
