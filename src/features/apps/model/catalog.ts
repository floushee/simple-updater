export type CatalogApp = {
  /** Repository name on GitHub, also shown as the app's name. */
  repo: string;
  /** Android package name, see `android.package` in the app's app.config.ts. */
  packageName: string;
};

export const GITHUB_OWNER = 'floushee';

/** The apps to keep up to date. Add a new app here and release a new version of simple-updater. */
export const CATALOG: readonly CatalogApp[] = [
  { repo: 'simple-weather', packageName: 'floushee.simpleweather' },
  { repo: 'simple-steps', packageName: 'floushee.simplesteps' },
  { repo: 'simple-updater', packageName: 'floushee.simpleupdater' },
];
