import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../components/ui';
import { prescriptions as seed, type Prescription } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

export default function PharmacyScreen() {
  const [rxs, setRxs] = useState<Prescription[]>(seed);

  const refill = (id: string) => {
    const rx = rxs.find((r) => r.id === id);
    if (!rx) return;
    if (rx.refillsLeft === 0) {
      Alert.alert('No refills left', `${rx.drug} has no refills left — contact your prescriber.`);
      return;
    }
    setRxs((list) => list.map((r) => (r.id === id ? { ...r, refillsLeft: r.refillsLeft - 1 } : r)));
    Alert.alert('Refill requested', `Refill requested for ${rx.drug}. Ready in ~2 hours (demo).`);
  };

  return (
    <Screen background={mysp.white}>
      <View>
        <Text style={m.heading}>Pharmacy</Text>
        <Text style={m.secondary}>Manage your family&apos;s demo prescriptions.</Text>
      </View>

      {rxs.map((rx) => (
        <Card key={rx.id} style={m.card}>
          <View style={m.between}>
            <View style={{ flex: 1 }}>
              <Text style={[m.strong, { fontSize: 19 }]}>{rx.drug}</Text>
              <Text style={m.secondary}>{rx.dosage}</Text>
            </View>
            <Text style={[m.small, { fontWeight: '600' }, rx.refillsLeft === 0 && { color: mysp.error }]}>
              {rx.refillsLeft} {rx.refillsLeft === 1 ? 'refill' : 'refills'} left
            </Text>
          </View>
          <Text style={m.small}>For: {rx.memberName}</Text>
          <Text style={m.small}>Prescriber: {rx.prescriber}</Text>
          <Text style={m.small}>Pharmacy: {rx.pharmacy}</Text>
          <Text style={m.small}>Last filled: {rx.lastFilled}</Text>
          <Button
            label="Refill"
            color={mysp.primary}
            disabled={rx.refillsLeft === 0}
            style={{ alignSelf: 'flex-start', marginTop: 6, paddingVertical: 8 }}
            onPress={() => refill(rx.id)}
          />
        </Card>
      ))}

      <Card style={[m.card, { backgroundColor: mysp.surfaceTint, borderColor: mysp.surfaceTint }]}>
        <Text style={m.sectionTitle}>Save with home delivery</Text>
        <Text style={m.secondary}>
          Get a 90-day supply of maintenance medications delivered to your door — often for less than retail pickup.
        </Text>
        <Button
          label="Learn more"
          color={mysp.primary}
          style={{ alignSelf: 'flex-start', marginTop: 6 }}
          onPress={() => Alert.alert('Home delivery', 'Home delivery enrollment is not available in this demo.')}
        />
      </Card>
    </Screen>
  );
}
