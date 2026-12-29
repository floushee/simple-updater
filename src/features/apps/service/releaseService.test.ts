import { githubRelease, jsonResponse, mockFetch } from '@/testing/fetchMock';

import { checkLatestRelease } from './releaseService';

describe('checkLatestRelease', () => {
  it('finds the latest release of the repository', async () => {
    const fetch = mockFetch().mockResolvedValue(
      jsonResponse(githubRelease('simple-weather', '1.2.0')),
    );

    expect(await checkLatestRelease('simple-weather')).toMatchObject({
      status: 'found',
      release: { version: '1.2.0', sha256: 'abc123' },
    });
    expect(fetch.mock.calls[0]?.[0]).toBe(
      'https://api.github.com/repos/floushee/simple-weather/releases/latest',
    );
  });

  it('knows repositories without a release', async () => {
    mockFetch().mockResolvedValue(jsonResponse({}, 404));

    expect(await checkLatestRelease('simple-steps')).toEqual({ status: 'noRelease' });
  });

  it('reports when GitHub refuses or cannot be reached', async () => {
    mockFetch()
      .mockResolvedValueOnce(jsonResponse({}, 403))
      .mockRejectedValueOnce(new Error('offline'));

    expect(await checkLatestRelease('simple-weather')).toEqual({ status: 'failed' });
    expect(await checkLatestRelease('simple-weather')).toEqual({ status: 'failed' });
  });
});
