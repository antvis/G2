import { inferChannelsType } from '../../../src/runtime/transform';

describe('inferChannelsType', () => {
  it('recognizes a field even when all its values are undefined', () => {
    const data = [{ previous: undefined }, { previous: undefined }];
    const encode = {
      y: 'previous',
      color: 'blue',
      series: { type: 'constant', value: 'previous' },
    };
    const [, mark] = inferChannelsType([0, 1], { data, encode }, {});

    expect(mark.encode).toEqual({
      y: { type: 'field', value: 'previous' },
      color: { type: 'constant', value: 'blue' },
      series: { type: 'constant', value: 'previous' },
    });
  });
});
