import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';

import { t } from '@/i18n';
import { colors, fontSize, fontWeight, StatusMessage, spacing } from '@/shared';

import { useApps } from '../hooks/useApps';
import { useInstall } from '../hooks/useInstall';
import { AppCard } from './AppCard';

const TITLE_SIZE = 28;

export function AppsScreen() {
  const { apps, isRefreshing, refresh, reloadInstalled } = useApps();
  const { state, install } = useInstall(reloadInstalled);

  if (!apps) return <StatusMessage isLoading title={t('apps.loading')} />;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} colors={[colors.accent]} />
      }
    >
      <Text style={styles.title} accessibilityRole="header">
        {t('apps.title')}
      </Text>
      {apps.map((info) => (
        <AppCard key={info.app.packageName} info={info} install={state} onInstall={install} />
      ))}
      <Text style={styles.hint}>{t('apps.hint')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontSize: TITLE_SIZE,
    fontWeight: fontWeight.semibold,
    color: colors.text,
    paddingHorizontal: spacing.xs,
  },
  hint: { fontSize: fontSize.small, color: colors.textMuted, textAlign: 'center' },
});
