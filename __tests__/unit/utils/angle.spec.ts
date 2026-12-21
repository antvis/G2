import { convertAngles } from '../../../src/utils/angle';

describe('convertAngles', () => {
  it('keeps a part of a turn', () => {
    const { startAngle, endAngle } = convertAngles(0, Math.PI);
    expect(startAngle).toBe(0);
    expect(endAngle).toBe(Math.PI);
  });

  it('keeps a full turn when the angles differ by 2 * PI', () => {
    for (const a of [0, Math.PI / 6, Math.PI / 8, -Math.PI / 2, 1, -1]) {
      const { startAngle, endAngle } = convertAngles(a, a + 2 * Math.PI);
      expect(endAngle - startAngle).toBeCloseTo(2 * Math.PI, 10);
    }
  });

  it('treats equal angles as a full turn', () => {
    const { startAngle, endAngle } = convertAngles(1, 1);
    expect(endAngle - startAngle).toBeCloseTo(2 * Math.PI, 10);
  });
});
