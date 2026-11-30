import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Card, ChipSelect, FieldLabel, Screen, styles as ui } from '../../components/ui';
import { StatusChip } from '../../components/mysp';
import type { MyspStackParamList } from '../../navigation/types';
import { claimYouOwe, claims, members, money, type ClaimStatus, type ClaimType } from '../../shared/data';
import { mysp } from '../../theme';
import { m } from './styles';

type Nav = NativeStackNavigationProp<MyspStackParamList>;

const statuses = ['all', 'Processed', 'Pending', 'Denied'] as const satisfies readonly ('all' | ClaimStatus)[];
const types = ['all', 'Medical', 'Dental', 'Pharmacy'] as const satisfies readonly ('all' | ClaimType)[];
const memberOptions = ['all', ...members.map((mm) => mm.memberId)];
const memberLabels: Record<string, string> = Object.fromEntries([
  ['all', 'All members'],
  ...members.map((mm) => [mm.memberId, mm.name]),
]);

export default function ClaimsScreen() {
  const navigation = useNavigation<Nav>();
  const [member, setMember] = useState('all');
  const [type, setType] = useState<(typeof types)[number]>('all');
  const [status, setStatus] = useState<(typeof statuses)[number]>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...claims]
      .sort((a, b) => b.dateOfService.localeCompare(a.dateOfService))
      .filter((c) => member === 'all' || c.memberId === member)
      .filter((c) => type === 'all' || c.type === type)
      .filter((c) => status === 'all' || c.status === status)
      .filter(
        (c) =>
          !q ||
          c.provider.toLowerCase().includes(q) ||
          c.memberName.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q),
      );
  }, [member, type, status, query]);

  return (
    <Screen background={mysp.white}>
      <View>
        <Text style={m.heading}>Claims</Text>
        <Text style={m.secondary}>Review and filter your family&apos;s claims.</Text>
      </View>

      <Card style={m.card}>
        <FieldLabel>Member</FieldLabel>
        <ChipSelect options={memberOptions} value={member} onChange={setMember} labels={memberLabels} color={mysp.primary} />
        <FieldLabel>Type</FieldLabel>
        <ChipSelect options={types} value={type} onChange={setType} labels={{ all: 'All types' }} color={mysp.primary} />
        <FieldLabel>Status</FieldLabel>
        <ChipSelect options={statuses} value={status} onChange={setStatus} labels={{ all: 'All statuses' }} color={mysp.primary} />
        <FieldLabel>Search</FieldLabel>
        <TextInput
          accessibilityLabel="Search claims"
          style={ui.input}
          placeholder="Provider, member, or claim #"
          placeholderTextColor="#9aa3b2"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
      </Card>

      <Card style={m.card}>
        {filtered.length === 0 ? (
          <Text style={m.empty}>No claims match your filters. Try broadening your search.</Text>
        ) : (
          filtered.map((c, i) => (
            <Pressable
              key={c.id}
              accessibilityRole="link"
              accessibilityLabel={`Claim ${c.id}, ${c.provider}, ${c.status}`}
              onPress={() => navigation.navigate('ClaimDetail', { id: c.id })}
              style={({ pressed }) => [i > 0 && m.listItem, pressed && { backgroundColor: mysp.surfaceTint }]}
            >
              <View style={m.between}>
                <Text style={[m.link, { flex: 1 }]}>{c.provider}</Text>
                <StatusChip status={c.status} />
              </View>
              <Text style={m.small}>
                {c.dateOfService} · {c.memberName} · {c.type}
              </Text>
              <Text style={m.body}>
                Billed {money(c.billed)} · You owe {money(claimYouOwe(c))}
              </Text>
            </Pressable>
          ))
        )}
      </Card>
    </Screen>
  );
}
