import { isOnDrillPath } from '../../../src/interaction/treemapDrillDown';

describe('treemapDrillDown', () => {
  const relatedTo = (path: string, ids: string[]) =>
    ids.filter((id) => isOnDrillPath(id, path));

  it('isOnDrillPath() keeps the drilled node, its ancestors and descendants', () => {
    const ids = ['r', 'r/a', 'r/a/b', 'r/a/b/x', 'r/a/c', 'r/d'];
    expect(relatedTo('r/a/b', ids)).toEqual(['r', 'r/a', 'r/a/b', 'r/a/b/x']);
  });

  it('isOnDrillPath() supports names with special characters', () => {
    for (const name of ['C++', 'Go (new)', 'a.b', '[x]', 'a|b', '$']) {
      const ids = ['r', `r/${name}`, `r/${name}/x`, 'r/other', 'r/other/x'];
      expect(relatedTo(`r/${name}`, ids)).toEqual(ids.slice(0, 3));
    }
  });

  it('isOnDrillPath() skips nodes that only share a prefix', () => {
    const ids = ['r', 'r/A', 'r/A/x', 'r/AB', 'r/AB/x', 'q/r/AB/x'];
    expect(relatedTo('r/AB', ids)).toEqual(['r', 'r/AB', 'r/AB/x']);
  });
});
