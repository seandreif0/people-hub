import { StyleSheet, Text, View } from 'react-native';
import type { ClaimStatus } from '../shared/data';
import { progressPercent, money, remaining } from '../shared/data';
import { mysp } from '../theme';

const statusStyles: Record<ClaimStatus, { bg: string; fg: string }> = {
  Processed: { bg: mysp.surfaceTint, fg: mysp.primaryPressed },
  Pending: { bg: mysp.surfaceNeutral, fg: mysp.secondary },
  Denied: { bg: mysp.errorBg, fg: mysp.error },
};

export function StatusChip({ status }: { status: ClaimStatus }) {
  const s = statusStyles[status];
  return <Pill label={status} bg={s.bg} fg={s.fg} />;
}

export function Pill({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({ label, met, total }: { label: string; met: number; total: number }) {
  const pct = progressPercent(met, total);
  return (
    <View
      style={styles.progress}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${label}: ${money(met)} of ${money(total)}`}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
    >
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressValue}>
          {money(remaining(total, met))} remaining of {money(total)}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 13, fontWeight: '600' },
  progress: { gap: 6 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabel: { color: mysp.body, fontSize: 15, fontWeight: '600' },
  progressValue: { color: mysp.secondary, fontSize: 14 },
  track: { height: 10, borderRadius: 999, backgroundColor: mysp.surfaceNeutral, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 999, backgroundColor: mysp.primary },
});
