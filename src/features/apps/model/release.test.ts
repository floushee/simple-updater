import { toRelease } from './release';

const apk = {
  name: 'simple-weather-1.2.3.apk',
  browser_download_url: 'https://github.com/floushee/simple-weather/releases/download/v1.2.3/a.apk',
  digest: 'sha256:abc123',
};

describe('toRelease', () => {
  it('reads the version, the APK and its checksum', () => {
    const notes = { name: 'notes.txt', browser_download_url: 'https://example.com', digest: null };

    expect(toRelease({ tag_name: 'v1.2.3', assets: [notes, apk] })).toEqual({
      version: '1.2.3',
      apkUrl: apk.browser_download_url,
      sha256: 'abc123',
    });
  });

  it('accepts an APK without a checksum', () => {
    const release = toRelease({ tag_name: 'v1.2.3', assets: [{ ...apk, digest: null }] });

    expect(release?.sha256).toBeNull();
  });

  it('ignores a release without an APK', () => {
    expect(toRelease({ tag_name: 'v1.2.3', assets: [] })).toBeNull();
  });
});
