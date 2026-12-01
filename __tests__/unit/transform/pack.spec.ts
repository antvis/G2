import { Pack } from '../../../src/transform/pack';

describe('Pack', () => {
  it('Pack() places a single shape in a wide layout without NaN offsets', () => {
    const [, mark] = Pack({})([0], {} as any);
    const square = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const transforms = mark.modifier([square], 1, {
      innerWidth: 200,
      innerHeight: 100,
    });
    expect(transforms).toEqual(['translate(0, 0) scale(10, 10)']);
  });
});
