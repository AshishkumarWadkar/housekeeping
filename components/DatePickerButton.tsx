import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';

export function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function parseDateString(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function formatDisplayDate(s: string): string {
  const d = parseDateString(s);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Format date (YYYY-MM-DD) and time (HH:mm) for display, e.g. "Mon, 15 Feb 2026 at 14:00" */
export function formatDisplayDateTime(dateStr: string, timeStr: string): string {
  const d = parseDateString(dateStr);
  const datePart = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const [h, m] = timeStr.split(':').map(Number);
  const hour = Number.isFinite(h) && h >= 0 && h <= 23 ? h : 0;
  const min = Number.isFinite(m) && m >= 0 && m <= 59 ? m : 0;
  const timePart = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  return `${datePart} at ${timePart}`;
}

function addDays(d: Date, delta: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + delta);
  return out;
}

type DatePickerButtonProps = {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
};

export function DatePickerButton({ value, onChange }: DatePickerButtonProps) {
  const [showPicker, setShowPicker] = useState(false);
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const current = parseDateString(value);
  const todayStr = toDateString(new Date());

  const goPrev = () => {
    onChange(toDateString(addDays(current, -1)));
  };
  const goNext = () => {
    onChange(toDateString(addDays(current, 1)));
  };

  const isToday = value === todayStr;

  return (
    <>
      <ThemedView style={[styles.row, { borderColor: icon }]}>
        <TouchableOpacity
          onPress={goPrev}
          style={styles.arrowBtn}
          hitSlop={8}
        >
          <MaterialIcons name="chevron-left" size={28} color={tint} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dateChip}
          onPress={() => setShowPicker(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="calendar-today" size={20} color={tint} />
          <ThemedText type="defaultSemiBold" style={styles.dateText}>
            {formatDisplayDate(value)}
          </ThemedText>
          {isToday && (
            <ThemedText style={[styles.todayBadge, { color: tint }]}>Today</ThemedText>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={goNext}
          style={styles.arrowBtn}
          hitSlop={8}
        >
          <MaterialIcons name="chevron-right" size={28} color={tint} />
        </TouchableOpacity>
      </ThemedView>

      <Modal visible={showPicker} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowPicker(false)}>
          <ThemedView style={styles.modalContent}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <ThemedText type="subtitle" style={styles.modalTitle}>
                Select date
              </ThemedText>
              <View style={styles.quickRow}>
                <TouchableOpacity
                  style={[styles.quickBtn, { borderColor: tint }]}
                  onPress={() => {
                    onChange(todayStr);
                    setShowPicker(false);
                  }}
                >
                  <ThemedText style={{ color: tint }}>Today</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quickBtn, { borderColor: icon }]}
                  onPress={() => {
                    onChange(toDateString(addDays(new Date(), -1)));
                    setShowPicker(false);
                  }}
                >
                  <ThemedText>Yesterday</ThemedText>
                </TouchableOpacity>
              </View>
              <View style={styles.monthGrid}>
                {[-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((offset) => {
                  const d = addDays(new Date(), offset);
                  const ds = toDateString(d);
                  const selected = ds === value;
                  return (
                    <TouchableOpacity
                      key={ds}
                      style={[
                        styles.dayChip,
                        { borderColor: icon },
                        selected && { backgroundColor: tint + '25', borderColor: tint },
                      ]}
                      onPress={() => {
                        onChange(ds);
                        setShowPicker(false);
                      }}
                    >
                      <ThemedText
                        type="defaultSemiBold"
                        style={selected ? { color: tint } : undefined}
                      >
                        {offset === 0 ? 'Today' : offset === -1 ? 'Yesterday' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TouchableOpacity
                style={[styles.doneBtn, { backgroundColor: tint }]}
                onPress={() => setShowPicker(false)}
              >
                <ThemedText style={styles.doneBtnText}>Done</ThemedText>
              </TouchableOpacity>
            </Pressable>
          </ThemedView>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 4,
  },
  arrowBtn: { padding: 8 },
  dateChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dateText: { fontSize: 15 },
  todayBadge: { fontSize: 11, marginLeft: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: { marginBottom: 16 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  quickBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
    maxHeight: 280,
  },
  dayChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    minWidth: '30%',
  },
  doneBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
