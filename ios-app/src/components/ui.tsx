import type { ReactNode, Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ScrollViewInstance,
  type ViewStyle,
} from 'react-native';
import { hub, mysp } from '../theme';

export function Screen({
  children,
  background = hub.canvas,
  scrollRef,
}: {
  children: ReactNode;
  background?: string;
  scrollRef?: Ref<ScrollViewInstance>;
}) {
  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: background }}
      contentContainerStyle={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Eyebrow({ children, color = hub.muted }: { children: ReactNode; color?: string }) {
  return <Text style={[styles.eyebrow, { color }]}>{children}</Text>;
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

type ButtonVariant = 'primary' | 'secondary' | 'light';

export function Button({
  label,
  onPress,
  variant = 'primary',
  color = hub.blue,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const filled = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        filled && { backgroundColor: color, borderColor: color },
        variant === 'secondary' && { borderColor: color, backgroundColor: 'transparent' },
        variant === 'light' && { backgroundColor: hub.paper, borderColor: hub.paper },
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color: filled ? '#fff' : variant === 'light' ? hub.navy : color }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipSelect<T extends string>({
  options,
  value,
  onChange,
  color = hub.blue,
  labels,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  color?: string;
  labels?: Partial<Record<T, string>>;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.chip, selected ? { backgroundColor: color, borderColor: color } : null]}
          >
            <Text style={[styles.chipText, selected && { color: '#fff' }]}>{labels?.[option] ?? option}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && styles.rowBold]}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.rowBold]}>{value}</Text>
    </View>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 40, gap: 16 },
  card: {
    backgroundColor: hub.paper,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: hub.line,
    padding: 18,
    gap: 8,
  },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  title: { color: hub.navy, fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  muted: { color: hub.muted, fontSize: 15, lineHeight: 21 },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  chipRow: { gap: 8, paddingVertical: 2 },
  chip: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: hub.line,
    backgroundColor: hub.paper,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: { color: hub.ink, fontSize: 14, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: mysp.divider,
    paddingVertical: 8,
  },
  rowLabel: { color: mysp.secondary, fontSize: 15, flexShrink: 1 },
  rowValue: { color: mysp.body, fontSize: 15, fontWeight: '500', textAlign: 'right', flexShrink: 1 },
  rowBold: { color: mysp.navy, fontSize: 17, fontWeight: '700' },
  fieldLabel: { color: hub.ink, fontSize: 14, fontWeight: '600', marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#c9d0dc',
    borderRadius: 10,
    backgroundColor: hub.paper,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: hub.ink,
  },
});
