import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type ScrollViewInstance, type TextInputInstance } from 'react-native';
import { Button, Card, ChipSelect, Eyebrow, FieldLabel, Muted, Screen, Title, styles as ui } from '../components/ui';
import { data } from '../shared/data';
import { loadRequests, saveRequests } from '../timeOff/storage';
import { buildTimeOffRequest, validateTimeOffRequest, type TimeOffRequest } from '../timeOff/validation';
import { hub } from '../theme';

const leaveTypeNames = data.timeOff.leaveTypes.map((t) => t.name);

type Message = { kind: 'success' | 'error'; text: string } | null;

export default function TimeOffScreen() {
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<Message>(null);
  const [requests, setRequests] = useState<TimeOffRequest[]>([]);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const noteRef = useRef<TextInputInstance>(null);

  // Multiline input grows below the keyboard; pin it near the top of the visible area instead.
  const revealNote = () => {
    const scroll = scrollRef.current;
    const content = scroll?.getInnerViewRef();
    if (!scroll || !content || !noteRef.current?.isFocused()) return;
    noteRef.current.measureLayout(content, (_x, y) => scroll.scrollTo({ y: Math.max(0, y - 48), animated: true }));
  };

  useEffect(() => {
    loadRequests().then(setRequests).catch(() => setRequests([]));
  }, []);

  const submit = async () => {
    const input = { leaveType, startDate: startDate.trim(), endDate: endDate.trim(), note };
    const error = validateTimeOffRequest(input, data.timeOff.leaveTypes);
    if (error) {
      setMessage({ kind: 'error', text: error });
      return;
    }
    const request = buildTimeOffRequest(input, requests.length);
    const next = [...requests, request];
    try {
      await saveRequests(next);
    } catch {
      setMessage({ kind: 'error', text: 'We could not save this request. Please try again.' });
      return;
    }
    setRequests(next);
    setMessage({ kind: 'success', text: `Request ${request.id} submitted for review.` });
    setLeaveType('');
    setStartDate('');
    setEndDate('');
    setNote('');
  };

  const selected = data.timeOff.leaveTypes.find((t) => t.name === leaveType);

  return (
    <Screen scrollRef={scrollRef}>
      <View>
        <Eyebrow>TIME AWAY</Eyebrow>
        <Text style={styles.heading}>Make room for life.</Text>
        <Muted>Check your available time and send a request when you’re ready.</Muted>
      </View>

      <Card>
        <Eyebrow>YOUR PTO BALANCE</Eyebrow>
        <Text style={styles.balance} accessibilityLabel={`${data.timeOff.balanceDays} days available`}>
          {data.timeOff.balanceDays} <Text style={styles.balanceUnit}>days</Text>
        </Text>
        <Muted>Available to request</Muted>
        <View style={styles.rule} />
        <Muted style={styles.small}>Your balance is refreshed as time off is approved.</Muted>
      </Card>

      <Card>
        <Eyebrow>PLAN AHEAD</Eyebrow>
        <Title>Request time off</Title>
        <Muted>Your request will be sent to your manager for review.</Muted>

        <FieldLabel>Leave type</FieldLabel>
        <ChipSelect
          options={leaveTypeNames}
          value={leaveType}
          onChange={(v) => {
            setLeaveType(v);
            setMessage(null);
          }}
        />
        {selected ? <Muted style={styles.small}>{selected.description}</Muted> : null}

        <View style={styles.dateGrid}>
          <View style={styles.dateField}>
            <FieldLabel>First day</FieldLabel>
            <TextInput
              accessibilityLabel="First day"
              style={ui.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9aa3b2"
              value={startDate}
              onChangeText={setStartDate}
              keyboardType="numbers-and-punctuation"
              autoCorrect={false}
              maxLength={10}
            />
          </View>
          <View style={styles.dateField}>
            <FieldLabel>Last day</FieldLabel>
            <TextInput
              accessibilityLabel="Last day"
              style={ui.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9aa3b2"
              value={endDate}
              onChangeText={setEndDate}
              keyboardType="numbers-and-punctuation"
              autoCorrect={false}
              maxLength={10}
            />
          </View>
        </View>

        <FieldLabel>
          Note <Text style={styles.optional}>(optional)</Text>
        </FieldLabel>
        <TextInput
          ref={noteRef}
          accessibilityLabel="Note"
          onFocus={() => setTimeout(revealNote, 350)}
          onContentSizeChange={revealNote}
          style={[ui.input, styles.note]}
          placeholder="Add a little context for your manager"
          placeholderTextColor="#9aa3b2"
          value={note}
          onChangeText={setNote}
          multiline
          maxLength={500}
        />

        <Button label="Send request →" onPress={submit} style={styles.submit} />
        {message ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.message, message.kind === 'success' ? styles.success : styles.error]}
          >
            {message.text}
          </Text>
        ) : null}
      </Card>

      {requests.length > 0 ? (
        <Card>
          <Eyebrow>SUBMITTED</Eyebrow>
          <Title>Your requests</Title>
          {[...requests].reverse().map((r) => (
            <View key={r.id} style={styles.request}>
              <View style={styles.requestHeader}>
                <Text style={styles.requestTitle}>
                  {r.leaveType} · {r.id}
                </Text>
                <Text style={styles.requestStatus}>{r.status}</Text>
              </View>
              <Muted style={styles.small}>
                {r.startDate} – {r.endDate}
              </Muted>
              {r.note ? <Muted style={styles.small}>{r.note}</Muted> : null}
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { color: hub.navy, fontSize: 32, fontWeight: '700', letterSpacing: -1, marginVertical: 4 },
  balance: { color: hub.navy, fontSize: 48, fontWeight: '700', letterSpacing: -1.5 },
  balanceUnit: { fontSize: 20, fontWeight: '600', color: hub.muted },
  rule: { height: 1, backgroundColor: hub.line, marginVertical: 6 },
  small: { fontSize: 14 },
  dateGrid: { flexDirection: 'row', gap: 12 },
  dateField: { flex: 1 },
  optional: { color: hub.muted, fontWeight: '400' },
  note: { minHeight: 80, textAlignVertical: 'top' },
  submit: { marginTop: 10 },
  message: { borderRadius: 10, padding: 12, fontSize: 15, fontWeight: '600', overflow: 'hidden' },
  success: { backgroundColor: hub.successBg, color: hub.success },
  error: { backgroundColor: hub.errorBg, color: hub.error },
  request: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: hub.line, paddingTop: 10, gap: 2 },
  requestHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  requestTitle: { color: hub.navy, fontSize: 16, fontWeight: '600', flexShrink: 1 },
  requestStatus: { color: hub.blue, fontSize: 14, fontWeight: '600' },
});
