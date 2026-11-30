import { useNavigation } from '@react-navigation/native';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Eyebrow, Muted, Screen, Title } from '../components/ui';
import { data } from '../shared/data';
import { hub } from '../theme';

const shortcuts = [
  { tab: 'TimeOff', title: 'Time Off', description: 'Check your balance and request time away.', icon: '↗', bg: hub.lavender },
  { tab: 'Benefits', title: 'Benefits', description: 'Explore the programs available to you.', icon: '✳', bg: hub.mint },
  { tab: 'Directory', title: 'Directory', description: 'Find a colleague or browse a team.', icon: '◎', bg: hub.peach },
] as const;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const firstName = data.employee.name.split(' ')[0];
  const weekday = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  return (
    <Screen>
      <View style={styles.welcome}>
        <Eyebrow color="#c7d0ea">
          {weekday} · {data.employee.department.toUpperCase()}
        </Eyebrow>
        <Text style={styles.welcomeTitle}>
          {greeting()}, {firstName}.
        </Text>
        <Text style={styles.welcomeLede}>Your work, your benefits, and your people — all in one place.</Text>
        <Button
          label="Plan time away →"
          variant="light"
          style={styles.welcomeButton}
          onPress={() => navigation.navigate('TimeOff', { screen: 'TimeOffMain' })}
        />
      </View>

      <View>
        <Eyebrow>YOUR SHORTCUTS</Eyebrow>
        <Title>Where would you like to go?</Title>
      </View>
      {shortcuts.map((s) => (
        <Pressable
          key={s.tab}
          accessibilityRole="button"
          accessibilityLabel={s.title}
          onPress={() => navigation.navigate(s.tab, { screen: `${s.tab}Main` } as never)}
          style={({ pressed }) => [pressed && { opacity: 0.85 }]}
        >
          <Card style={styles.shortcut}>
            <View style={[styles.icon, { backgroundColor: s.bg }]}>
              <Text style={styles.iconText}>{s.icon}</Text>
            </View>
            <View style={styles.shortcutCopy}>
              <Text style={styles.shortcutTitle}>{s.title}</Text>
              <Muted>{s.description}</Muted>
            </View>
            <Text style={styles.arrow}>→</Text>
          </Card>
        </Pressable>
      ))}

      <Card>
        <Eyebrow>HERE TO HELP</Eyebrow>
        <Title>Need a hand?</Title>
        <Muted>People & Culture is here to help with questions about your work and wellbeing.</Muted>
        <Text style={styles.link} onPress={() => Linking.openURL('mailto:people@example.com')}>
          Contact the team ↗
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcome: { backgroundColor: hub.navy, borderRadius: 18, padding: 22, gap: 8 },
  welcomeTitle: { color: '#fff', fontSize: 32, fontWeight: '700', letterSpacing: -1 },
  welcomeLede: { color: '#d5dbea', fontSize: 16, lineHeight: 22 },
  welcomeButton: { alignSelf: 'flex-start', marginTop: 8 },
  shortcut: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20, color: hub.navy },
  shortcutCopy: { flex: 1, gap: 2 },
  shortcutTitle: { color: hub.navy, fontSize: 18, fontWeight: '700' },
  arrow: { color: hub.blue, fontSize: 20 },
  link: { color: hub.blue, fontSize: 15, fontWeight: '600', marginTop: 4 },
});
