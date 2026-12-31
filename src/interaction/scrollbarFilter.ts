import { CustomEvent } from '@antv/g';
import { G2_CLASS_PREFIX } from '../component/constant';
import { SliderFilter } from './sliderFilter';

export const SCROLLBAR_CLASS_NAME = `${G2_CLASS_PREFIX}scrollbar`;

export function ScrollbarFilter(options: any = {}) {
  return (context, _, emitter) => {
    const { view, container } = context;
    const scrollbars = container.getElementsByClassName(SCROLLBAR_CLASS_NAME);
    if (!scrollbars.length) return () => {};
    const { scale } = view;
    const { x: scaleX, y: scaleY } = scale;

    // The filtered domain, computed by the ratio attribute.
    const initDomain = {
      x: [...scaleX.getOptions().domain],
      y: [...scaleY.getOptions().domain],
    };

    // The ordinal domain for each channel.
    scaleX.update({ domain: scaleX.getOptions().expectedDomain });
    scaleY.update({ domain: scaleY.getOptions().expectedDomain });

    const interaction = SliderFilter({
      initDomain,
      className: SCROLLBAR_CLASS_NAME,
      prefix: 'scrollbar',
      hasState: true,
      setValue: (component, values) => component.setValue(values[0]),
      getInitValues: (scrollbar) => {
        const values = scrollbar.slider.attributes.values;
        if (values[0] !== 0 || values[1] !== 1) return values;
      },
      // Scrollbar should not have adaptive filtering by default
      // Only enable if explicitly set in options
      adaptiveMode: false,
      ...options,
    });

    const trackClickHandlers = Array.from(scrollbars).map((scrollbar: any) => {
      const { slider } = scrollbar;
      const onTrackClick = () => {
        slider.dispatchEvent(
          new CustomEvent('valuechange', {
            detail: { value: slider.attributes.values },
          }),
        );
      };
      slider.addEventListener('trackClick', onTrackClick);
      return [slider, onTrackClick];
    });

    const dispose = interaction(context, _, emitter);
    return () => {
      for (const [slider, handler] of trackClickHandlers) {
        slider.removeEventListener('trackClick', handler);
      }
      dispose();
    };
  };
}
