import type { CatalogApp } from './catalog';
import type { Release } from './release';
import { isNewer } from './version';

export type ReleaseCheck =
  { status: 'found'; release: Release } | { status: 'noRelease' } | { status: 'failed' };

export type AppInfo = {
  app: CatalogApp;
  /** null when the app is not installed. */
  installedVersion: string | null;
  check: ReleaseCheck;
};

/** The release the user can install now, or null when there is nothing to do. */
export function availableRelease({ installedVersion, check }: AppInfo): Release | null {
  if (check.status !== 'found') return null;
  const { release } = check;
  if (installedVersion !== null && !isNewer(release.version, installedVersion)) return null;
  return release;
}
