import { StyleSheet } from 'react-native';
import { mysp } from '../../theme';

export const m = StyleSheet.create({
  heading: { color: mysp.navy, fontSize: 30, fontWeight: '700', fontFamily: 'Georgia', letterSpacing: -0.5 },
  sectionTitle: { color: mysp.navy, fontSize: 21, fontWeight: '700', fontFamily: 'Georgia' },
  secondary: { color: mysp.secondary, fontSize: 15, lineHeight: 21 },
  small: { color: mysp.secondary, fontSize: 13 },
  body: { color: mysp.body, fontSize: 15 },
  strong: { color: mysp.body, fontSize: 16, fontWeight: '600' },
  link: { color: mysp.primary, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline' },
  card: { borderColor: mysp.divider, borderRadius: 18 },
  listItem: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mysp.divider,
    paddingTop: 12,
    marginTop: 4,
    gap: 4,
  },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  empty: { color: mysp.secondary, textAlign: 'center', paddingVertical: 24, fontSize: 15 },
});
