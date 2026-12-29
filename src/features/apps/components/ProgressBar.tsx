import { StyleSheet, View } from 'react-native';

import { colors } from '@/shared';

const HEIGHT = 8;

export type ProgressBarProps = {
  percent: number;
};

export function ProgressBar({ percent }: ProgressBarProps) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    backgroundColor: colors.accentTrack,
    overflow: 'hidden',
  },
  fill: { height: HEIGHT, borderRadius: HEIGHT / 2, backgroundColor: colors.accent },
});
