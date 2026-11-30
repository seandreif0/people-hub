import { Linking, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Eyebrow, Muted, Screen, Title } from '../components/ui';
import { data } from '../shared/data';
import { hub } from '../theme';

const icons = [
  { icon: '✳', bg: hub.mint },
  { icon: '↗', bg: hub.lavender },
  { icon: '◎', bg: hub.peach },
];

const contact = () => Linking.openURL('mailto:people@example.com');

export default function BenefitsScreen() {
  return (
    <Screen>
      <View>
        <Eyebrow>SUPPORT FOR YOU</Eyebrow>
        <Text style={styles.heading}>Benefits that work for you.</Text>
        <Muted>A quick guide to the programs and resources available to you.</Muted>
      </View>

      {data.benefits.map((benefit, index) => {
        const { icon, bg } = icons[index % icons.length];
        return (
          <Card key={benefit.title}>
            <View style={[styles.icon, { backgroundColor: bg }]}>
              <Text style={styles.iconText}>{icon}</Text>
            </View>
            <Title style={styles.cardTitle}>{benefit.title}</Title>
            <Muted>{benefit.description}</Muted>
            <Text accessibilityRole="link" style={styles.link} onPress={contact}>
              {benefit.action} →
            </Text>
          </Card>
        );
      })}

      <Card style={styles.help}>
        <Eyebrow>HAVE A QUESTION?</Eyebrow>
        <Title>We can point you in the right direction.</Title>
        <Button label="Ask People & Culture →" onPress={contact} style={styles.helpButton} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { color: hub.navy, fontSize: 32, fontWeight: '700', letterSpacing: -1, marginVertical: 4 },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 20, color: hub.navy },
  cardTitle: { fontSize: 19 },
  link: { color: hub.blue, fontSize: 15, fontWeight: '600', marginTop: 4 },
  help: { backgroundColor: hub.lavender, borderColor: hub.lavender },
  helpButton: { alignSelf: 'flex-start', marginTop: 6 },
});
