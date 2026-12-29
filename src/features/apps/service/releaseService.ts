import type { ReleaseCheck } from '../model/appStatus';
import { GITHUB_OWNER } from '../model/catalog';
import { type GithubRelease, toRelease } from '../model/release';

const HTTP_NOT_FOUND = 404;

/** Asks GitHub for the latest release. Problems are part of the result, so apps don't affect each other. */
export async function checkLatestRelease(repo: string): Promise<ReleaseCheck> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${repo}/releases/latest`,
      { headers: { Accept: 'application/vnd.github+json' } },
    );
    if (response.status === HTTP_NOT_FOUND) return { status: 'noRelease' };
    if (!response.ok) return { status: 'failed' };

    const release = toRelease((await response.json()) as GithubRelease);
    return release ? { status: 'found', release } : { status: 'noRelease' };
  } catch {
    return { status: 'failed' };
  }
}
