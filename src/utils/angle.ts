export function toRadian(degree: number): number {
  return (degree * Math.PI) / 180;
}

export function toDegree(radian: number): number {
  return (radian * 180) / Math.PI;
}

// convert the angle to the range of 0 to 4*Math.PI
export function convertAngles(startAngle: number, endAngle: number) {
  startAngle = startAngle % (2 * Math.PI);
  endAngle = endAngle % (2 * Math.PI);

  if (startAngle < 0) {
    startAngle = 2 * Math.PI + startAngle;
  }
  if (endAngle < 0) {
    endAngle = 2 * Math.PI + endAngle;
  }

  // A full turn can come out a few ULPs apart after the modulo (startAngle
  // PI / 6 and endAngle PI / 6 + 2 * PI end 3e-16 apart), which drew an empty
  // circle, so treat angles that close as equal.
  if (startAngle >= endAngle - 1e-10) {
    endAngle = endAngle + 2 * Math.PI;
  }

  return {
    startAngle,
    endAngle,
  };
}
