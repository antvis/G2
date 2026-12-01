import { parseRadius } from '../../../src/shape/utils';

describe('parseRadius', () => {
  it.each([
    { radius: 10, expected: [10, 10, 10, 10] },
    { radius: [10], expected: [10, 10, 10, 10] },
    { radius: [10, 20], expected: [10, 20, 10, 20] },
    { radius: [10, 20, 30], expected: [10, 20, 30, 20] },
    { radius: [10, 20, 30, 40], expected: [10, 20, 30, 40] },
    { radius: [10, 20, 30, 40, 50], expected: [10, 20, 30, 40] },
    { radius: [], expected: [0, 0, 0, 0] },
  ])('parses $radius', ({ radius, expected }) => {
    expect(parseRadius(radius)).toEqual(expected);
  });
});
