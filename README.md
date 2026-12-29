# simple-updater

A minimal Android app that installs and updates my own apps from their GitHub releases, in German. Sister app of [simple-weather](https://github.com/floushee/simple-weather) and [simple-steps](https://github.com/floushee/simple-steps). It also updates itself.

## Adding an app

Add its repository and package name to `src/features/apps/model/catalog.ts` and release a new version of simple-updater. The app needs:

- a public repository of the same GitHub owner,
- a latest release with a tag like `v1.2.3` and one `.apk` file attached,
- a `versionName` that matches the tag.

## How it works

On start and when you pull down, the app asks GitHub for the latest release of every app and compares it with the installed version. GitHub allows 60 of these requests per hour without an account.

An update is streamed into Android's own installer. It is only installed when

- its SHA-256 checksum matches the one GitHub publishes,
- it contains the expected app, and
- it is signed with the same key as the installed version (checked by Android).

Android asks for confirmation when an app is installed or updated by simple-updater for the first time. Android 12 and newer can skip the question for later updates.

## Tech

TypeScript, React Native with Expo. The only runtime dependencies are `expo`, `react` and `react-native`. Tests with Jest and React Native Testing Library, lint and format with Biome. `modules/apk-installer` is a small Kotlin bridge to Android's `PackageInstaller`.

## Development

Requirements: Node 22 (see `.nvmrc`), JDK 17 and the Android SDK. Expo Go does not work, because it does not contain the Kotlin bridge.

```sh
npm install
npm run android    # builds and installs a development app on the connected phone
npm start          # later on: start only the dev server
```

| Command                             | What it does                    |
| ----------------------------------- | ------------------------------- |
| `npm test`                          | Run all tests                   |
| `npm run typecheck`                 | Type check                      |
| `npm run lint` / `npm run lint:fix` | Check / fix lint and formatting |
| `npm run check`                     | All of the above                |

## Releasing an APK

Pushing a version tag builds a signed APK on GitHub Actions and attaches it to a GitHub Release:

```sh
git tag v1.0.0
git push origin v1.0.0
```

The version code Android uses for updates is derived from the tag (`v1.2.3` → `10203`), so every new tag must be higher than the last.

To install: open the release page on your phone, download `simple-updater-<version>.apk` and allow installing apps from your browser when asked.

### One-time setup: signing key

The workflow needs a keystore in _Settings → Secrets and variables → Actions_. The key of another app, e.g. simple-weather, can be reused; the values must be entered again, because GitHub does not show saved secrets.

| Secret                      | Value                                      |
| --------------------------- | ------------------------------------------ |
| `ANDROID_KEYSTORE_BASE64`   | output of `base64 -w0 <file>.keystore`     |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password                          |
| `ANDROID_KEY_ALIAS`         | alias inside the keystore                  |
| `ANDROID_KEY_PASSWORD`      | key password (often the keystore password) |

To create a new key instead (requires a JDK):

```sh
keytool -genkeypair -v -keystore simple-updater.keystore -alias simple-updater \
  -keyalg RSA -keysize 4096 -validity 10000
```

**Back up the keystore and its passwords.** Android only installs an update that is signed with the same key. Never commit the keystore; `.gitignore` excludes `*.keystore`.

## Dependency updates

Dependabot (`.github/dependabot.yml`) opens weekly pull requests for npm packages and GitHub Actions. Packages that belong to the Expo SDK only get patch updates from Dependabot; upgrade the SDK by hand:

```sh
npx expo install expo@latest
npx expo install --fix
npm run check
```

**Security updates** are switched on in the repository settings, not in the file: _Settings → Code security → Dependabot alerts_ and _Dependabot security updates_.

## License

[MIT](LICENSE)
