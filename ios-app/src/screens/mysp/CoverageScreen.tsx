import { useState } from 'react';
import { Text, View } from 'react-native';
import { Card, ChipSelect, Screen } from '../../components/ui';
import { coverageByTab, members, type CoverageTab } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

const tabs = ['Medical', 'Dental', 'Pharmacy', 'Vision'] as const satisfies readonly CoverageTab[];

export default function CoverageScreen() {
  const [tab, setTab] = useState<CoverageTab>('Medical');

  return (
    <Screen background={mysp.white}>
      <View>
        <Text style={m.heading}>Coverage</Text>
        <Text style={m.secondary}>What your demo plan pays for covered services.</Text>
      </View>

      <ChipSelect options={tabs} value={tab} onChange={setTab} color={mysp.primary} />

      <Card style={m.card} >
        {coverageByTab[tab].map((r, i) => (
          <View key={r.service} style={i > 0 ? m.listItem : { gap: 4 }}>
            <Text style={m.strong}>{r.service}</Text>
            <View style={m.between}>
              <Text style={m.small}>In-network</Text>
              <Text style={[m.body, { flexShrink: 1, textAlign: 'right' }]}>{r.inNetwork}</Text>
            </View>
            <View style={m.between}>
              <Text style={m.small}>Out-of-network</Text>
              <Text style={[m.secondary, { flexShrink: 1, textAlign: 'right' }]}>{r.outOfNetwork}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Covered family members</Text>
        {members.map((mm) => (
          <View key={mm.id} style={{ backgroundColor: mysp.surfaceTint, borderRadius: 14, padding: 12 }}>
            <Text style={m.strong}>{mm.name}</Text>
            <Text style={m.small}>
              {mm.relationship} · {mm.memberId}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
