export type Release = {
  /** Version without the leading "v", e.g. "1.2.3". */
  version: string;
  apkUrl: string;
  /** Checksum of the APK as published by GitHub; null when GitHub has none. */
  sha256: string | null;
};

/** The parts of GitHub's release response that the app uses. */
export type GithubRelease = {
  tag_name: string;
  assets: { name: string; browser_download_url: string; digest?: string | null }[];
};

const SHA256_PREFIX = 'sha256:';

/** Returns null for a release without an APK, e.g. while GitHub Actions is still building. */
export function toRelease({ tag_name, assets }: GithubRelease): Release | null {
  const apk = assets.find((asset) => asset.name.endsWith('.apk'));
  if (!apk) return null;
  return {
    version: tag_name.replace(/^v/, ''),
    apkUrl: apk.browser_download_url,
    sha256: apk.digest?.startsWith(SHA256_PREFIX) ? apk.digest.slice(SHA256_PREFIX.length) : null,
  };
}
