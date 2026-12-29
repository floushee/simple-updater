import { t } from './translate';

describe('t', () => {
  it('returns the German text for a key', () => {
    expect(t('apps.title')).toBe('Meine Apps');
  });

  it('fills placeholders from params', () => {
    expect(t('apps.available', { version: '1.2.3' })).toBe('Neu: 1.2.3');
  });

  it('keeps a placeholder when its param is missing', () => {
    expect(t('apps.available')).toBe('Neu: {version}');
  });
});
