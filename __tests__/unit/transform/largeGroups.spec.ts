import { StackEnter } from '../../../src/transform/stackEnter';
import { SymmetryY } from '../../../src/transform/symmetryY';
import { column } from '../../../src/transform/utils/helper';

describe('transforms with more groups than the call argument limit', () => {
  const size = 200000;
  const I = Array.from({ length: size }, (_, i) => i);

  it('aligns both ends of each interval in symmetryY', () => {
    const [, mark] = SymmetryY({})(I, {
      type: 'interval',
      encode: { x: column(I), y: column(I), y1: column(I.map((i) => i + 2)) },
    } as any);
    const { y, y1 } = mark.encode as any;
    for (const i of [0, size / 2, size - 1]) {
      expect(y.value[i]).toBe(size - 1);
      expect(y1.value[i]).toBe(size + 1);
    }
  });

  it('preserves the order and delay of every group in stackEnter', () => {
    const [, mark] = StackEnter({ duration: size })(I, {
      type: 'interval',
      encode: { x: column(I) },
    } as any);
    const { enterDelay, enterDuration } = mark.encode as any;
    expect(enterDelay.value.every((delay, i) => delay === i)).toBe(true);
    expect(enterDelay.value).toHaveLength(size);
    expect(enterDuration.value[size - 1]).toBe(1);
  });
});
