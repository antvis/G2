import { Linear as LinearScale } from '@antv/scale';
import { piecewise } from '@antv/vendor/d3-interpolate';
import { ScaleComponent as SC } from '../runtime';
import { LinearScale as LinearScaleSpec } from '../spec';

export type LinearOptions = Omit<LinearScaleSpec, 'type'>;

class LinearColorScale extends LinearScale {
  protected composeOutput(transform, clamp) {
    const { domain, range, interpolate, breaks, round } = this.options;
    const [a, b] = domain;
    if (
      domain.length !== 2 ||
      a === b ||
      !domain.every(Number.isFinite) ||
      range.length <= 2 ||
      breaks ||
      round ||
      !range.every((d) => typeof d === 'string')
    ) {
      return super.composeOutput(transform, clamp);
    }

    // @antv/scale uses only the first two colors for a two-point domain.
    // Match its ascending interpolation order after nice has set the bounds.
    const colors = a < b ? range : range.slice().reverse();
    const color = piecewise(interpolate, colors);
    const min = Math.min(a, b);
    const span = Math.abs(b - a);
    this.output = (x) => {
      const t = (clamp(transform(x)) - min) / span;
      return Number.isNaN(t) ? this.options.unknown : color(t);
    };
  }

  clone() {
    return new LinearColorScale(this.options);
  }
}

export const Linear: SC<LinearOptions> = (
  options: LinearOptions & { name?: string },
) => {
  if (options?.name === 'color' && options.domain?.length === 2) {
    return new LinearColorScale(options);
  }
  return new LinearScale(options);
};

Linear.props = {};
