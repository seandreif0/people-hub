import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button, ChipSelect, FieldLabel, Row, Screen } from '../../components/ui';
import { members, plan } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

const memberIds = members.map((mm) => mm.memberId);
const memberLabels = Object.fromEntries(members.map((mm) => [mm.memberId, `${mm.name} (${mm.relationship})`]));

export default function IdCardsScreen() {
  const [memberId, setMemberId] = useState(members[0].memberId);
  const member = members.find((mm) => mm.memberId === memberId) ?? members[0];

  return (
    <Screen background={mysp.white}>
      <View>
        <Text style={m.heading}>ID Cards</Text>
        <Text style={m.secondary}>Digital ID cards for everyone on your plan.</Text>
      </View>

      <FieldLabel>Family member</FieldLabel>
      <ChipSelect options={memberIds} value={memberId} onChange={setMemberId} labels={memberLabels} color={mysp.primary} />

      <View accessibilityLabel={`ID card front for ${member.name}`} style={styles.front}>
        <View style={m.between}>
          <View style={styles.logoBox}>
            <Text style={styles.logo}>myS&P</Text>
          </View>
          <Text style={styles.frontSmall}>Demo Plan</Text>
        </View>
        <Text style={styles.frontName}>{member.name}</Text>
        <View style={styles.grid}>
          <CardField label="Member ID" value={member.memberId} />
          <CardField label="Group" value={plan.groupNumber} />
        </View>
        <CardField label="Plan" value={plan.name} />
        <View style={styles.copays}>
          <CardField label="PCP" value={`$${plan.copays.pcp}`} center />
          <CardField label="Spec" value={`$${plan.copays.specialist}`} center />
          <CardField label="UC" value={`$${plan.copays.urgentCare}`} center />
          <CardField label="ER" value={`$${plan.copays.er}`} center />
        </View>
        <Text style={styles.frontSmall}>
          Rx BIN: {plan.rx.bin}   PCN: {plan.rx.pcn}   Grp: {plan.rx.group}
        </Text>
      </View>

      <View accessibilityLabel={`ID card back for ${member.name}`} style={styles.back}>
        <Text style={m.sectionTitle}>Important numbers</Text>
        <Row label="Member services" value="1-800-000-0000" />
        <Row label="24/7 nurse line" value="1-800-000-0001" />
        <Row label="Pharmacy help" value="1-800-000-0002" />
        <Row label="Behavioral health" value="1-800-000-0003" />
        <Text style={[m.sectionTitle, { marginTop: 10 }]}>Claims address</Text>
        <Text style={m.secondary}>Demo Claims Processing{'\n'}PO Box 0000{'\n'}Sampletown, CT 00000</Text>
        <Text style={[m.small, { marginTop: 8 }]}>Fictional demo card — not valid proof of insurance.</Text>
      </View>

      <View style={styles.actions}>
        <Button label="Print" color={mysp.primary} onPress={() => Alert.alert('Print', 'Print dialog would open (demo).')} />
        <Button
          label="Email"
          variant="secondary"
          color={mysp.primary}
          onPress={() => Alert.alert('Email', `ID card emailed (demo) for ${member.name}.`)}
        />
      </View>
    </Screen>
  );
}

function CardField({ label, value, center }: { label: string; value: string; center?: boolean }) {
  return (
    <View style={[{ flex: 1 }, center && { alignItems: 'center' }]}>
      <Text style={styles.frontLabel}>{label}</Text>
      <Text style={styles.frontValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  front: {
    backgroundColor: mysp.primary,
    borderRadius: 24,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  logoBox: { backgroundColor: mysp.white, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  logo: { color: mysp.primary, fontSize: 18, fontWeight: '800' },
  frontName: { color: mysp.white, fontSize: 24, fontWeight: '700', fontFamily: 'Georgia' },
  frontLabel: { color: mysp.primaryTint, fontSize: 13 },
  frontValue: { color: mysp.white, fontSize: 15, fontWeight: '600' },
  frontSmall: { color: mysp.primaryTint, fontSize: 12 },
  grid: { flexDirection: 'row', gap: 12 },
  copays: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.4)',
    paddingTop: 10,
  },
  back: { backgroundColor: mysp.surfaceNeutral, borderRadius: 24, padding: 20, gap: 4 },
  actions: { flexDirection: 'row', gap: 12 },
});
