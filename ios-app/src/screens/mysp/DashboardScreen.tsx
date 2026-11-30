import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Screen } from '../../components/ui';
import { ProgressBar, StatusChip } from '../../components/mysp';
import type { MyspStackParamList } from '../../navigation/types';
import { claimYouOwe, claims, money, plan } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

type Nav = NativeStackNavigationProp<MyspStackParamList>;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const quickActions = [
  { to: 'IdCards', label: 'View ID card' },
  { to: 'FindCare', label: 'Find a doctor' },
  { to: 'Claims', label: 'Claims' },
  { to: 'Pharmacy', label: 'Refill Rx' },
  { to: 'Coverage', label: 'Coverage' },
] as const;

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const recent = [...claims].sort((a, b) => b.dateOfService.localeCompare(a.dateOfService)).slice(0, 4);

  return (
    <Screen background={mysp.white}>
      <View style={styles.hero}>
        <Text style={m.heading}>{greeting()}, Test Member</Text>
        <Text style={m.secondary}>Here&apos;s a snapshot of your health plan — all demo data, of course.</Text>
      </View>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Quick actions</Text>
        <View style={styles.actions}>
          {quickActions.map((a) => (
            <Pressable
              key={a.to}
              accessibilityRole="button"
              onPress={() => navigation.navigate(a.to)}
              style={({ pressed }) => [styles.action, pressed && { backgroundColor: mysp.primaryTint }]}
            >
              <Text style={styles.actionText}>{a.label}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Your plan</Text>
        <Field label="Plan name" value={plan.name} />
        <Field label="Member ID" value={plan.memberId} />
        <Field label="Group number" value={plan.groupNumber} />
        <Field label="Coverage period" value={`${plan.coverageStart} – ${plan.coverageEnd}`} />
        <Text style={m.link} onPress={() => navigation.navigate('Coverage')}>
          View full coverage
        </Text>
      </Card>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Deductible</Text>
        <ProgressBar label="Individual" met={plan.deductible.individualMet} total={plan.deductible.individual} />
        <ProgressBar label="Family" met={plan.deductible.familyMet} total={plan.deductible.family} />
        <Text style={[m.sectionTitle, styles.spaced]}>Out-of-pocket max</Text>
        <ProgressBar label="Individual" met={plan.outOfPocketMax.individualMet} total={plan.outOfPocketMax.individual} />
        <ProgressBar label="Family" met={plan.outOfPocketMax.familyMet} total={plan.outOfPocketMax.family} />
      </Card>

      <Card style={[m.card, styles.nurse]}>
        <Text style={[m.sectionTitle, styles.white]}>Talk to a nurse 24/7</Text>
        <Text style={styles.nurseText}>Questions about symptoms or care? A nurse is always available.</Text>
        <Text style={styles.nursePhone} onPress={() => Linking.openURL('tel:1-800-000-0000')}>
          1-800-000-0000
        </Text>
      </Card>

      <Card style={m.card}>
        <View style={m.between}>
          <Text style={m.sectionTitle}>Recent claims</Text>
          <Text style={m.link} onPress={() => navigation.navigate('Claims')}>
            View all
          </Text>
        </View>
        {recent.map((c) => (
          <Pressable
            key={c.id}
            accessibilityRole="link"
            onPress={() => navigation.navigate('ClaimDetail', { id: c.id })}
            style={m.listItem}
          >
            <View style={m.between}>
              <Text style={[m.link, styles.flex]}>{c.provider}</Text>
              <StatusChip status={c.status} />
            </View>
            <Text style={m.small}>
              {c.dateOfService} · {c.memberName} · You owe {money(claimYouOwe(c))}
            </Text>
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text style={m.small}>{label}</Text>
      <Text style={m.strong}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: mysp.surfaceTint, borderRadius: 18, padding: 20, gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: mysp.surfaceTint,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  actionText: { color: mysp.primary, fontSize: 15, fontWeight: '600' },
  spaced: { marginTop: 10 },
  nurse: { backgroundColor: mysp.primary, borderColor: mysp.primary },
  white: { color: mysp.white },
  nurseText: { color: mysp.primaryTint, fontSize: 15 },
  nursePhone: { color: mysp.white, fontSize: 22, fontWeight: '700', fontFamily: 'Georgia', textDecorationLine: 'underline' },
  flex: { flex: 1 },
});
