import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { DatePickerButton, toDateString } from '@/components/DatePickerButton';
import { ThemedView } from '@/components/themed-view';
import { TimePickerButton } from '@/components/TimePickerButton';
import { useTasks } from '@/contexts/TasksContext';
import { MOCK_USERS } from '@/data/mockData';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { TaskFrequency, TaskIconName, User } from '@/types';

const ICON_NAMES: TaskIconName[] = [
  'cleaning-services',
  'delete-sweep',
  'water-drop',
  'spa',
  'recycling',
  'grass',
  'kitchen',
  'meeting-room',
  'wash',
  'checkroom',
  'local-florist',
  'lightbulb',
];

const FREQUENCIES: TaskFrequency[] = ['daily', 'weekly', 'monthly', 'other'];

export default function TaskFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { tasks, addTask, updateTask } = useTasks();
  const existing = params.id ? tasks.find((t) => t.id === params.id) : null;

  const [name, setName] = useState('');
  const [icon, setIcon] = useState<TaskIconName>('cleaning-services');
  const [frequency, setFrequency] = useState<TaskFrequency>('daily');
  const [scheduledDate, setScheduledDate] = useState(() => toDateString(new Date()));
  const [scheduledTime, setScheduledTime] = useState<string>('09:00');
  const [assignedTo, setAssignedTo] = useState<string | undefined>(undefined);
  const [completeByTime, setCompleteByTime] = useState<string>('');

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setIcon(existing.icon);
      setFrequency(existing.frequency);
      setScheduledDate(existing.scheduledDate ?? toDateString(new Date()));
      setScheduledTime(existing.scheduledTime ?? '09:00');
      setAssignedTo(existing.assignedTo);
      setCompleteByTime(existing.completeByTime ?? '');
    }
  }, [existing?.id]);

  const tint = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter task name');
      return;
    }
    const byTime = completeByTime.trim() ? completeByTime.trim() : undefined;
    const payload = {
      name: trimmed,
      icon,
      frequency,
      assignedTo,
      completeByTime: byTime,
      ...(frequency === 'other' ? { scheduledDate, scheduledTime } : { scheduledDate: undefined, scheduledTime: undefined }),
    };
    if (existing) {
      updateTask(existing.id, payload);
    } else {
      addTask(payload);
    }
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity style={styles.backRow} onPress={() => router.back()}>
        <MaterialIcons name="arrow-back" size={24} color={tint} />
        <ThemedText type="defaultSemiBold" style={{ color: tint }}>Back to Tasks</ThemedText>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedText style={styles.label}>Task name</ThemedText>
        <TextInput
          style={[styles.input, { color: text, borderColor: iconColor }]}
          placeholder="e.g. Sweep Floor"
          placeholderTextColor={iconColor}
          value={name}
          onChangeText={setName}
        />

        <ThemedText style={styles.label}>Icon</ThemedText>
        <ThemedView style={styles.iconRow}>
          {ICON_NAMES.map((n) => (
            <TouchableOpacity
              key={n}
              onPress={() => setIcon(n)}
              style={[
                styles.iconBtn,
                icon === n && { backgroundColor: tint + '30', borderColor: tint },
              ]}
            >
              <MaterialIcons
                name={n as never}
                size={28}
                color={icon === n ? tint : iconColor}
              />
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedText style={styles.label}>Frequency</ThemedText>
        <ThemedView style={styles.freqRow}>
          {FREQUENCIES.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFrequency(f)}
              style={[
                styles.freqBtn,
                { borderColor: iconColor },
                frequency === f && { backgroundColor: tint + '25', borderColor: tint },
              ]}
            >
              <ThemedText
                type="defaultSemiBold"
                style={frequency === f ? { color: tint } : undefined}
              >
                {f}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        {frequency === 'other' && (
          <>
            <ThemedText style={styles.label}>Specify date & time</ThemedText>
            <ThemedText style={styles.hint}>When should this task be scheduled?</ThemedText>
            <DatePickerButton value={scheduledDate} onChange={setScheduledDate} />
            <ThemedText style={[styles.label, styles.labelTop]}>Time</ThemedText>
            <TimePickerButton
              value={scheduledTime}
              onChange={setScheduledTime}
              placeholder="Tap to set time"
            />
          </>
        )}

        <ThemedText style={styles.label}>Complete by time (optional)</ThemedText>
        <TimePickerButton
          value={completeByTime}
          onChange={setCompleteByTime}
          placeholder="Tap to set time"
        />

        <ThemedText style={styles.label}>Assign to user (optional)</ThemedText>
        <ThemedView style={styles.userRow}>
          <TouchableOpacity
            onPress={() => setAssignedTo(undefined)}
            style={[
              styles.userChip,
              { borderColor: iconColor },
              assignedTo === undefined && { backgroundColor: tint + '25', borderColor: tint },
            ]}
          >
            <ThemedText
              type="defaultSemiBold"
              style={assignedTo === undefined ? { color: tint } : undefined}
            >
              None
            </ThemedText>
          </TouchableOpacity>
          {MOCK_USERS.map((u: User) => (
            <TouchableOpacity
              key={u.id}
              onPress={() => setAssignedTo(u.id)}
              style={[
                styles.userChip,
                { borderColor: iconColor },
                assignedTo === u.id && { backgroundColor: tint + '25', borderColor: tint },
              ]}
            >
              <ThemedText
                type="defaultSemiBold"
                style={assignedTo === u.id ? { color: tint } : undefined}
              >
                {u.code} ({u.name})
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: tint }]}
          onPress={save}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.saveBtnText}>{existing ? 'Update' : 'Add'} Task</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16 },
  scroll: { padding: 20, paddingBottom: 40 },
  label: { marginBottom: 8, marginTop: 16 },
  hint: { marginBottom: 8, opacity: 0.85, fontSize: 14 },
  labelTop: { marginTop: 20 },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  freqRow: { flexDirection: 'row', gap: 12 },
  userRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  userChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  freqBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  saveBtn: {
    marginTop: 28,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
