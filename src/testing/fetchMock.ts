/** Replaces fetch; jest.setup.ts restores it after every test. */
export function mockFetch() {
  return jest.spyOn(globalThis, 'fetch');
}

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

export function githubRelease(repo: string, version: string) {
  return {
    tag_name: `v${version}`,
    assets: [
      {
        name: `${repo}-${version}.apk`,
        browser_download_url: `https://github.com/floushee/${repo}/releases/download/v${version}/${repo}-${version}.apk`,
        digest: 'sha256:abc123',
      },
    ],
  };
}
