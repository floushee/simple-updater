import { Pressable, StyleSheet, Text, View } from 'react-native';

import { t } from '@/i18n';
import { Card, colors, fontSize, fontWeight, radius, spacing } from '@/shared';

import { type AppInfo, availableRelease } from '../model/appStatus';
import type { InstallState } from '../model/installState';
import type { Release } from '../model/release';
import { ProgressBar } from './ProgressBar';

export type AppCardProps = {
  info: AppInfo;
  install: InstallState;
  onInstall: (packageName: string, release: Release) => void;
};

export function AppCard({ info, install, onInstall }: AppCardProps) {
  const { app, installedVersion } = info;
  const release = availableRelease(info);
  // The state belongs to one app; the other cards only need to know that a download is running.
  const own = install.status !== 'idle' && install.packageName === app.packageName ? install : null;

  return (
    <Card title={app.repo}>
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text style={styles.version}>
            {installedVersion
              ? t('apps.installed', { version: installedVersion })
              : t('apps.notInstalled')}
          </Text>
          <StatusLine info={info} release={release} />
        </View>
        {release && own?.status !== 'downloading' ? (
          <InstallButton
            label={installedVersion ? t('apps.update') : t('apps.install')}
            appName={app.repo}
            isDisabled={install.status === 'downloading'}
            onPress={() => {
              onInstall(app.packageName, release);
            }}
          />
        ) : null}
      </View>
      {own?.status === 'downloading' && <ProgressBar percent={own.percent} />}
      {own?.status === 'installing' && <Text style={styles.version}>{t('apps.installing')}</Text>}
      {own?.status === 'failed' && (
        <Text style={styles.error}>{t(`apps.problems.${own.problem}`)}</Text>
      )}
    </Card>
  );
}

function StatusLine({ info, release }: { info: AppInfo; release: Release | null }) {
  if (release) {
    return (
      <Text style={styles.available}>{t('apps.available', { version: release.version })}</Text>
    );
  }
  switch (info.check.status) {
    case 'found':
      return <Text style={styles.current}>{t('apps.upToDate')}</Text>;
    case 'noRelease':
      return <Text style={styles.version}>{t('apps.noRelease')}</Text>;
    case 'failed':
      return <Text style={styles.error}>{t('apps.checkFailed')}</Text>;
  }
}

type InstallButtonProps = {
  label: string;
  appName: string;
  isDisabled: boolean;
  onPress: () => void;
};

function InstallButton({ label, appName, isDisabled, onPress }: InstallButtonProps) {
  return (
    <Pressable
      style={[styles.button, isDisabled && styles.disabled]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={`${appName}: ${label}`}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: spacing.xs },
  version: { fontSize: fontSize.body, color: colors.textMuted },
  available: { fontSize: fontSize.body, fontWeight: fontWeight.medium, color: colors.accent },
  current: { fontSize: fontSize.body, color: colors.success },
  error: { fontSize: fontSize.body, color: colors.error },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    minHeight: spacing.xxxl,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  buttonLabel: {
    color: colors.onAccent,
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
  },
});
