import { treeDataTransform } from '../../../src/utils/treeDataTransform';

describe('treeDataTransform', () => {
  const layout: any = {
    tile: 'treemapSquarify',
    ratio: 1.6,
    size: [100, 100],
    ignoreParentValue: true,
    paddingInner: 0,
    paddingOuter: 0,
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    sort: (a, b) => b.value - a.value,
    layer: 0,
    path: (d) => d.name,
  };
  const summaryOf = (data, encode = { value: 'value' }) =>
    treeDataTransform(data, layout, encode)[1].map((d: any) => [
      d.id,
      d.value,
      d.path,
    ]);

  const leaves = [
    { name: 'r/a/x', value: 1 },
    { name: 'r/a/y', value: 2 },
    { name: 'r/b', value: 4 },
  ];
  const expected = [
    ['r', 7, ['r']],
    ['r/b', 4, ['r', 'b']],
    ['r/a', 3, ['r', 'a']],
    ['r/a/y', 2, ['r', 'a', 'y']],
    ['r/a/x', 1, ['r', 'a', 'x']],
  ];

  it('returns nodes for flat data with all parents', () => {
    const data = [{ name: 'r' }, { name: 'r/a' }, ...leaves].map((d) => ({
      value: 0,
      ...d,
    }));
    expect(summaryOf(data).sort()).toEqual([...expected].sort());
  });

  it('creates the parents that are missing in flat data', () => {
    expect(summaryOf(leaves).sort()).toEqual([...expected].sort());
  });

  it('counts leaves for missing parents without value encode', () => {
    const nodes = treeDataTransform(leaves, layout, {})[1];
    expect(nodes.find((d) => d.id === 'r').value).toBe(3);
  });
});
