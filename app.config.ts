import type { ExpoConfig } from 'expo/config';

import { withPackageQueries } from './plugins/withPackageQueries.ts';
import { CATALOG } from './src/features/apps/model/catalog.ts';

// The release workflow sets APP_VERSION from the git tag (v1.2.3 → 1.2.3).
const version = process.env.APP_VERSION ?? '0.0.1';

/** Android needs a growing integer per release: 1.2.3 → 10203. */
function toVersionCode(semver: string): number {
  const [major = 0, minor = 0, patch = 0] = semver.split('.').map(Number);
  return Math.max(1, major * 10_000 + minor * 100 + patch);
}

const config: ExpoConfig = {
  name: 'simple-updater',
  slug: 'simple-updater',
  version,
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  platforms: ['android'],
  android: {
    package: 'floushee.simpleupdater',
    versionCode: toVersionCode(version),
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
      backgroundColor: '#2563EB',
    },
    permissions: [
      'android.permission.REQUEST_INSTALL_PACKAGES',
      // Lets Android 12 and newer skip the question for apps this app installed before.
      'android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION',
    ],
    // Remove everything else Expo would add by default; the app needs none of it.
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.VIBRATE',
    ],
    // The app stores nothing, so there is nothing to back up.
    allowBackup: false,
  },
};

export default withPackageQueries(
  config,
  CATALOG.map((app) => app.packageName),
);
