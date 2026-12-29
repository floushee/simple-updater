import { useCallback, useEffect, useRef, useState } from 'react';

import { type InstallState, toFailedState } from '../model/installState';
import type { Release } from '../model/release';
import { nativeInstaller } from '../service/nativeInstaller';

export type UseInstallResult = {
  state: InstallState;
  install: (packageName: string, release: Release) => Promise<void>;
};

/** Installs one app at a time. */
export function useInstall(onFinished: () => Promise<void>): UseInstallResult {
  const [state, setState] = useState<InstallState>({ status: 'idle' });
  // Starting again replaces an unanswered Android dialog; the old attempt must not change the state.
  const attempt = useRef(0);

  useEffect(() => {
    const subscription = nativeInstaller.addListener('onProgress', ({ packageName, percent }) => {
      setState((current) => {
        if (current.status !== 'downloading' || current.packageName !== packageName) return current;
        return percent < 100
          ? { status: 'downloading', packageName, percent }
          : { status: 'installing', packageName };
      });
    });
    return () => subscription.remove();
  }, []);

  const install = useCallback(
    async (packageName: string, { apkUrl, sha256 }: Release) => {
      attempt.current += 1;
      const thisAttempt = attempt.current;
      setState({ status: 'downloading', packageName, percent: 0 });

      let next: InstallState = { status: 'idle' };
      try {
        await nativeInstaller.install(packageName, apkUrl, sha256);
        await onFinished();
      } catch (error) {
        next = toFailedState(packageName, error);
      }
      if (attempt.current === thisAttempt) setState(next);
    },
    [onFinished],
  );

  return { state, install };
}
