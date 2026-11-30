import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Text, View } from 'react-native';
import { Button, Card, Row, Screen } from '../../components/ui';
import { StatusChip } from '../../components/mysp';
import type { MyspStackParamList } from '../../navigation/types';
import { claimDiscount, claimPlanPaid, claimYouOwe, claims, lineYouOwe, money } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

type Props = NativeStackScreenProps<MyspStackParamList, 'ClaimDetail'>;

const signed = (value: number) => (value < 0 ? `-${money(-value)}` : money(value));

export default function ClaimDetailScreen({ route, navigation }: Props) {
  const claim = claims.find((c) => c.id === route.params.id);

  if (!claim) {
    return (
      <Screen background={mysp.white}>
        <Text style={m.heading}>Claim not found</Text>
        <Text style={m.link} onPress={() => navigation.navigate('Claims')}>
          Back to claims
        </Text>
      </Screen>
    );
  }

  const rows: [string, number][] = [
    ['Amount billed', claim.billed],
    ['Plan discount', -claimDiscount(claim)],
    ['Plan paid', -claimPlanPaid(claim)],
    ['Applied to deductible', claim.lines.reduce((s, l) => s + l.deductible, 0)],
    ['Coinsurance', claim.lines.reduce((s, l) => s + l.coinsurance, 0)],
    ['Copay', claim.lines.reduce((s, l) => s + l.copay, 0)],
  ];

  return (
    <Screen background={mysp.white}>
      <View style={m.between}>
        <Text style={m.heading}>Claim {claim.id}</Text>
        <StatusChip status={claim.status} />
      </View>
      <Text style={m.secondary}>
        {claim.type} · {claim.dateOfService} · {claim.memberName} · {claim.provider}
      </Text>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>EOB breakdown</Text>
        {rows.map(([label, value]) => (
          <Row key={label} label={label} value={signed(value)} />
        ))}
        <Row label="You owe" value={money(claimYouOwe(claim))} bold />
        <Button
          label="Download EOB"
          color={mysp.primary}
          style={{ marginTop: 8 }}
          onPress={() => Alert.alert('Download EOB', 'EOB download started (demo — no file will download).')}
        />
      </Card>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Service lines</Text>
        {claim.lines.map((l, i) => (
          <View key={i} style={{ backgroundColor: mysp.surfaceNeutral, borderRadius: 14, padding: 12, gap: 2 }}>
            <Text style={m.strong}>{l.description}</Text>
            <Row label="Billed" value={money(l.billed)} />
            <Row label="Discount" value={money(l.discount)} />
            <Row label="Plan paid" value={money(l.planPaid)} />
            <Row label="You owe" value={money(lineYouOwe(l))} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
