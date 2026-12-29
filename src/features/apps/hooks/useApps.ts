import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { AppInfo } from '../model/appStatus';
import { loadApps, reloadInstalledVersions } from '../service/appsService';

export type UseAppsResult = {
  /** null until the first check is done. */
  apps: AppInfo[] | null;
  isRefreshing: boolean;
  /** Checks GitHub again. */
  refresh: () => void;
  /** Reads the installed versions again, e.g. after an update. */
  reloadInstalled: () => Promise<void>;
};

export function useApps(): UseAppsResult {
  const [apps, setApps] = useState<AppInfo[] | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const latest = useRef<AppInfo[] | null>(null);

  const show = useCallback((next: AppInfo[]) => {
    latest.current = next;
    setApps(next);
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    show(await loadApps());
    setIsRefreshing(false);
  }, [show]);

  const reloadInstalled = useCallback(async () => {
    if (latest.current) show(await reloadInstalledVersions(latest.current));
  }, [show]);

  useEffect(() => {
    void refresh();
    // Apps may have been installed or removed in the meantime.
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') void reloadInstalled();
    });
    return () => subscription.remove();
  }, [refresh, reloadInstalled]);

  return { apps, isRefreshing, refresh, reloadInstalled };
}
