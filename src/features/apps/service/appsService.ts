import type { AppInfo } from '../model/appStatus';
import { CATALOG, type CatalogApp } from '../model/catalog';
import { nativeInstaller } from './nativeInstaller';
import { checkLatestRelease } from './releaseService';

/** Reads the installed version and the latest release of every app. */
export function loadApps(): Promise<AppInfo[]> {
  return Promise.all(CATALOG.map(loadApp));
}

/** Updates only the installed versions, without asking GitHub again. */
export function reloadInstalledVersions(apps: readonly AppInfo[]): Promise<AppInfo[]> {
  return Promise.all(
    apps.map(async (info) => ({
      ...info,
      installedVersion: await nativeInstaller.getInstalledVersion(info.app.packageName),
    })),
  );
}

async function loadApp(app: CatalogApp): Promise<AppInfo> {
  const [installedVersion, check] = await Promise.all([
    nativeInstaller.getInstalledVersion(app.packageName),
    checkLatestRelease(app.repo),
  ]);
  return { app, installedVersion, check };
}
