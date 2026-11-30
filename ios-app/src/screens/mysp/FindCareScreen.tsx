import { useMemo, useState } from 'react';
import { Alert, Switch, Text, TextInput, View } from 'react-native';
import { Button, Card, ChipSelect, FieldLabel, Screen, styles as ui } from '../../components/ui';
import { Pill } from '../../components/mysp';
import { providers, specialties } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

const specialtyOptions = ['all', ...specialties];
const sortOptions = ['distance', 'rating'] as const;

export default function FindCareScreen() {
  const [specialty, setSpecialty] = useState('all');
  const [zip, setZip] = useState('');
  const [query, setQuery] = useState('');
  const [inNetworkOnly, setInNetworkOnly] = useState(false);
  const [acceptingOnly, setAcceptingOnly] = useState(false);
  const [sort, setSort] = useState<(typeof sortOptions)[number]>('distance');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return providers
      .filter((p) => specialty === 'all' || p.specialty === specialty)
      .filter((p) => !inNetworkOnly || p.inNetwork)
      .filter((p) => !acceptingOnly || p.acceptingNewPatients)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.specialty.toLowerCase().includes(q))
      .sort((a, b) => (sort === 'distance' ? a.distanceMiles - b.distanceMiles : b.rating - a.rating));
  }, [specialty, query, inNetworkOnly, acceptingOnly, sort]);

  return (
    <Screen background={mysp.white}>
      <View>
        <Text style={m.heading}>Find Care</Text>
        <Text style={m.secondary}>Search fictional in-network doctors, dentists, and specialists.</Text>
      </View>

      <Card style={m.card}>
        <FieldLabel>Specialty</FieldLabel>
        <ChipSelect
          options={specialtyOptions}
          value={specialty}
          onChange={setSpecialty}
          labels={{ all: 'All specialties' }}
          color={mysp.primary}
        />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <FieldLabel>ZIP code</FieldLabel>
            <TextInput
              accessibilityLabel="ZIP code"
              style={ui.input}
              keyboardType="number-pad"
              placeholder="00000"
              placeholderTextColor="#9aa3b2"
              maxLength={5}
              value={zip}
              onChangeText={setZip}
            />
          </View>
          <View style={{ flex: 2 }}>
            <FieldLabel>Name or keyword</FieldLabel>
            <TextInput
              accessibilityLabel="Name or keyword"
              style={ui.input}
              placeholder="e.g. Sample"
              placeholderTextColor="#9aa3b2"
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>
        </View>
        <FieldLabel>Sort by</FieldLabel>
        <ChipSelect
          options={sortOptions}
          value={sort}
          onChange={setSort}
          labels={{ distance: 'Distance', rating: 'Rating' }}
          color={mysp.primary}
        />
        <Toggle label="In-network only" value={inNetworkOnly} onChange={setInNetworkOnly} />
        <Toggle label="Accepting new patients" value={acceptingOnly} onChange={setAcceptingOnly} />
      </Card>

      <Text style={m.secondary} accessibilityLiveRegion="polite">
        {results.length} {results.length === 1 ? 'result' : 'results'}
      </Text>

      {results.length === 0 ? (
        <Card style={m.card}>
          <Text style={m.empty}>No providers match your filters. Try clearing a filter.</Text>
        </Card>
      ) : (
        results.map((p) => (
          <Card key={p.id} style={m.card}>
            <View style={m.between}>
              <Text style={[m.strong, { fontSize: 18, flex: 1 }]}>{p.name}</Text>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[m.strong, { fontSize: 17 }]}>{p.distanceMiles.toFixed(1)} mi</Text>
                <Text style={m.small} accessibilityLabel={`Rated ${p.rating} out of 5`}>
                  ★ {p.rating.toFixed(1)}
                </Text>
              </View>
            </View>
            <View style={m.wrap}>
              {p.inNetwork ? (
                <Pill label="✓ In-network" bg={mysp.successBg} fg={mysp.success} />
              ) : (
                <Pill label="Out-of-network" bg={mysp.surfaceNeutral} fg={mysp.secondary} />
              )}
              {p.acceptingNewPatients ? (
                <Pill label="Accepting new patients" bg={mysp.surfaceTint} fg={mysp.primaryPressed} />
              ) : null}
            </View>
            <Text style={m.secondary}>{p.specialty}</Text>
            <Text style={m.small}>{p.address}</Text>
            <Text style={m.small}>{p.phone}</Text>
            <Button
              label="View profile"
              variant="secondary"
              color={mysp.primary}
              style={{ alignSelf: 'flex-start', marginTop: 4, paddingVertical: 8 }}
              onPress={() => Alert.alert(p.name, 'Provider profiles are not available in this demo.')}
            />
          </Card>
        ))
      )}
    </Screen>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={[m.between, { alignItems: 'center', marginTop: 6 }]}>
      <Text style={m.strong}>{label}</Text>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: mysp.primary }} />
    </View>
  );
}
