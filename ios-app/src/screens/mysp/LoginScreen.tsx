import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { Button, Card, FieldLabel, Screen, styles as ui } from '../../components/ui';
import { mysp } from '../../theme';
import { m } from './styles';

const tiles = [
  { title: 'Track claims', text: 'See status and details in real time.' },
  { title: 'Find care', text: 'Search in-network doctors and dentists.' },
  { title: 'Manage Rx', text: 'Refill prescriptions and check costs.' },
  { title: 'View ID cards', text: 'Digital cards for the whole family.' },
];

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('testmember');
  const [password, setPassword] = useState('demo');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = () => {
    if (!login(username, password)) setError('Please enter both a username and password.');
  };

  return (
    <Screen background={mysp.white}>
      <View style={styles.hero}>
        <Text style={styles.logo}>myS&P</Text>
        <Text style={m.heading}>Welcome to myS&P</Text>
        <Text style={m.secondary}>
          Your demo member portal for managing coverage, claims, prescriptions, and care — all in one place.
        </Text>
      </View>

      <Card style={m.card}>
        <Text style={m.sectionTitle}>Log in to your account</Text>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <FieldLabel>Username</FieldLabel>
        <TextInput
          accessibilityLabel="Username"
          style={ui.input}
          value={username}
          onChangeText={(v) => {
            setUsername(v);
            setError(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
        />
        <FieldLabel>Password</FieldLabel>
        <TextInput
          accessibilityLabel="Password"
          style={ui.input}
          value={password}
          onChangeText={(v) => {
            setPassword(v);
            setError(null);
          }}
          secureTextEntry
          textContentType="password"
          onSubmitEditing={onSubmit}
        />
        <View style={styles.actions}>
          <Button label="Log in" color={mysp.primary} onPress={onSubmit} />
          <Button
            label="Register"
            variant="secondary"
            color={mysp.primary}
            onPress={() => Alert.alert('Register', 'Registration is not available in this demo.')}
          />
        </View>
        <Text
          style={m.link}
          onPress={() => Alert.alert('Forgot username or password?', 'Any username and password work in this demo.')}
        >
          Forgot username or password?
        </Text>
      </Card>

      <Text style={m.sectionTitle}>With myS&P, you&apos;re in control:</Text>
      <View style={styles.tiles}>
        {tiles.map((t) => (
          <View key={t.title} style={styles.tile}>
            <View style={styles.tileIcon} />
            <Text style={m.strong}>{t.title}</Text>
            <Text style={m.small}>{t.text}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: mysp.surfaceTint, borderRadius: 18, padding: 20, gap: 10 },
  logo: { color: mysp.primary, fontSize: 26, fontWeight: '800' },
  error: {
    borderWidth: 1,
    borderColor: mysp.error,
    backgroundColor: mysp.errorBg,
    color: mysp.error,
    borderRadius: 8,
    padding: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47%', alignItems: 'center', gap: 4, paddingVertical: 8 },
  tileIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: mysp.surfaceTint,
    borderWidth: 6,
    borderColor: mysp.primaryTint,
    marginBottom: 4,
  },
});
