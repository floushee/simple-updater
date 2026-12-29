import type { ExpoConfig } from 'expo/config';
import { withAndroidManifest } from 'expo/config-plugins';

/** Android hides other installed apps unless the manifest names them. */
export function withPackageQueries(config: ExpoConfig, packageNames: string[]): ExpoConfig {
  return withAndroidManifest(config, (mod) => {
    const { manifest } = mod.modResults;
    manifest.queries = [
      ...(manifest.queries ?? []),
      { package: packageNames.map((name) => ({ $: { 'android:name': name } })) },
    ];
    return mod;
  });
}
