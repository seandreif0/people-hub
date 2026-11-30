import { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, Eyebrow, Muted, Screen, Title, styles as ui } from '../components/ui';
import { data } from '../shared/data';
import { hub } from '../theme';

export default function DirectoryScreen() {
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.directory.filter((person) =>
      `${person.name} ${person.role} ${person.department} ${person.location}`.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <Screen>
      <View>
        <Eyebrow>YOUR COLLEAGUES</Eyebrow>
        <Text style={styles.heading}>People directory</Text>
        <Muted>Find a teammate and see where they work.</Muted>
      </View>

      <Card>
        <Title>Team members</Title>
        <Muted>A few people from across the company.</Muted>
        <TextInput
          accessibilityLabel="Search by name or team"
          style={[ui.input, styles.search]}
          placeholder="⌕  Search people or teams"
          placeholderTextColor="#9aa3b2"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
        {matches.length === 0 ? (
          <Muted style={styles.empty}>No people match that search.</Muted>
        ) : (
          matches.map((person) => {
            const initials = person.name
              .split(' ')
              .map((part) => part[0])
              .join('');
            return (
              <View key={person.email} style={styles.person}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.details}>
                  <Text style={styles.name}>{person.name}</Text>
                  <Muted style={styles.small}>{person.role}</Muted>
                  <Muted style={styles.small}>
                    {person.department} · {person.location}
                  </Muted>
                  <Text
                    accessibilityRole="link"
                    style={styles.email}
                    onPress={() => Linking.openURL(`mailto:${person.email}`)}
                  >
                    {person.email}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { color: hub.navy, fontSize: 32, fontWeight: '700', letterSpacing: -1, marginVertical: 4 },
  search: { marginVertical: 6 },
  empty: { textAlign: 'center', paddingVertical: 20 },
  person: {
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: hub.line,
    paddingTop: 12,
    marginTop: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: hub.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: hub.navy, fontWeight: '700', fontSize: 15 },
  details: { flex: 1, gap: 1 },
  name: { color: hub.navy, fontSize: 17, fontWeight: '700' },
  small: { fontSize: 14 },
  email: { color: hub.blue, fontSize: 14, fontWeight: '600', marginTop: 2 },
});
