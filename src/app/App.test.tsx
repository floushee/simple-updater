import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { nativeInstaller, type ProgressEvent } from '@/features/apps/service/nativeInstaller';
import { githubRelease, jsonResponse, mockFetch } from '@/testing/fetchMock';

import { App } from './App';

jest.mock('@/features/apps/service/nativeInstaller', () => ({
  nativeInstaller: { getInstalledVersion: jest.fn(), install: jest.fn(), addListener: jest.fn() },
}));

const native = jest.mocked(nativeInstaller);
const WEATHER = 'floushee.simpleweather';
const UPDATE_WEATHER = 'simple-weather: Aktualisieren';

let installed: Record<string, string>;
let sendProgress: (event: ProgressEvent) => void;

/** simple-weather has an update, simple-steps no release yet, simple-updater is up to date. */
beforeEach(() => {
  jest.clearAllMocks();
  installed = { [WEATHER]: '1.0.0', 'floushee.simpleupdater': '1.0.0' };
  native.getInstalledVersion.mockImplementation(async (name) => installed[name] ?? null);
  native.addListener.mockImplementation((_event, listener) => {
    sendProgress = listener;
    return { remove: jest.fn() };
  });
  mockFetch().mockImplementation(async (url) => {
    if (String(url).includes('simple-steps')) return jsonResponse({}, 404);
    if (String(url).includes('simple-weather')) {
      return jsonResponse(githubRelease('simple-weather', '1.1.0'));
    }
    return jsonResponse(githubRelease('simple-updater', '1.0.0'));
  });
});

/** Starts an install whose end the test controls. */
async function startInstall() {
  let succeed = () => {};
  let fail = (_code: string) => {};
  native.install.mockImplementationOnce(
    () =>
      new Promise<void>((resolve, reject) => {
        succeed = resolve;
        fail = (code) => reject(Object.assign(new Error(code), { code }));
      }),
  );
  await fireEvent.press(await screen.findByLabelText(UPDATE_WEATHER));
  return { succeed, fail };
}

describe('App', () => {
  it('shows what is installed and what is new', async () => {
    await render(<App />);

    expect(await screen.findByText('Neu: 1.1.0')).toBeOnTheScreen();
    expect(screen.getByText('Noch keine Version veröffentlicht')).toBeOnTheScreen();
    expect(screen.getByText('Aktuell')).toBeOnTheScreen();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('installs an update and shows the new version', async () => {
    await render(<App />);
    const { succeed } = await startInstall();

    expect(native.install).toHaveBeenCalledWith(
      WEATHER,
      expect.stringMatching(/simple-weather-1\.1\.0\.apk$/),
      'abc123',
    );
    expect(screen.queryByLabelText(UPDATE_WEATHER)).not.toBeOnTheScreen();

    await act(() => sendProgress({ packageName: WEATHER, percent: 100 }));
    expect(screen.getByText('Wird installiert …')).toBeOnTheScreen();

    installed[WEATHER] = '1.1.0';
    await act(async () => succeed());

    expect(await screen.findByText('Installiert: 1.1.0')).toBeOnTheScreen();
    expect(screen.getAllByText('Aktuell')).toHaveLength(2);
  });

  it('returns quietly to the button when the user cancels', async () => {
    await render(<App />);
    const { fail } = await startInstall();

    await act(async () => fail('ERR_CANCELLED'));

    expect(screen.getByLabelText(UPDATE_WEATHER)).toBeOnTheScreen();
    expect(screen.queryByText(/konnte/)).not.toBeOnTheScreen();
  });

  it('explains a different signing key', async () => {
    await render(<App />);
    const { fail } = await startInstall();

    await act(async () => fail('ERR_CONFLICT'));

    expect(screen.getByText(/anderen Schlüssel signiert/)).toBeOnTheScreen();
  });

  it('ignores the end of an attempt that was started again', async () => {
    await render(<App />);
    const first = await startInstall();
    await act(() => sendProgress({ packageName: WEATHER, percent: 100 }));
    await startInstall();

    await act(async () => first.fail('ERR_INSTALL'));

    expect(screen.queryByText('Android konnte die App nicht installieren.')).not.toBeOnTheScreen();
  });

  it('keeps showing the installed versions when GitHub cannot be reached', async () => {
    mockFetch().mockRejectedValue(new Error('offline'));

    await render(<App />);

    expect(await screen.findAllByText('GitHub ist gerade nicht erreichbar')).toHaveLength(3);
    expect(screen.getAllByText('Installiert: 1.0.0')).toHaveLength(2);
  });
});
