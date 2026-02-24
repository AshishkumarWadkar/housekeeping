import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Parse "HH:mm" (24h) to { hour12, minute, ampm } or default 9 AM */
function parseTime(s: string): { hour24: number; minute: number } {
  if (!s || !s.trim()) return { hour24: 9, minute: 0 };
  const [h, m] = s.split(':').map(Number);
  return {
    hour24: Number.isFinite(h) && h >= 0 && h <= 23 ? h : 9,
    minute: Number.isFinite(m) && m >= 0 && m <= 59 ? m : 0,
  };
}

function toHour12(hour24: number): number {
  return hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
}

function toHour24(hour12: number, ampm: 'AM' | 'PM'): number {
  if (ampm === 'AM') return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

type TimePickerButtonProps = {
  value: string; // HH:mm or ''
  onChange: (time: string) => void;
  placeholder?: string;
};

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export function TimePickerButton({
  value,
  onChange,
  placeholder = 'Tap to set time',
}: TimePickerButtonProps) {
  const [showPicker, setShowPicker] = useState(false);
  const parsed = parseTime(value);
  const [hour12, setHour12] = useState(toHour12(parsed.hour24));
  const [minute, setMinute] = useState(parsed.minute);
  const [ampm, setAmpm] = useState<'AM' | 'PM'>(parsed.hour24 >= 12 ? 'PM' : 'AM');
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const openPicker = () => {
    const { hour24, minute: m } = parseTime(value);
    setHour12(toHour12(hour24));
    setMinute(m);
    setAmpm(hour24 >= 12 ? 'PM' : 'AM');
    setShowPicker(true);
  };

  const confirm = () => {
    const hour24 = toHour24(hour12, ampm);
    onChange(`${pad(hour24)}:${pad(minute)}`);
    setShowPicker(false);
  };

  const clear = () => {
    onChange('');
    setShowPicker(false);
  };

  const displayValue = value.trim()
    ? `${pad(parsed.hour24)}:${pad(parsed.minute)}`
    : placeholder;

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, { borderColor: icon }]}
        onPress={openPicker}
        activeOpacity={0.8}
      >
        <MaterialIcons name="schedule" size={22} color={value ? tint : icon} />
        <ThemedText
          type="defaultSemiBold"
          style={[styles.triggerText, value ? { color: tint } : { color: icon }]}
        >
          {displayValue}
        </ThemedText>
        {value ? (
          <TouchableOpacity
            hitSlop={8}
            onPress={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            style={styles.clearBtn}
          >
            <MaterialIcons name="close" size={20} color={icon} />
          </TouchableOpacity>
        ) : null}
      </TouchableOpacity>

      <Modal visible={showPicker} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowPicker(false)}>
          <ThemedView style={styles.modalContent}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <ThemedText type="subtitle" style={styles.modalTitle}>
                Complete by time
              </ThemedText>
              <ThemedView style={styles.pickerRow}>
                <View style={styles.column}>
                  <ThemedText style={styles.columnLabel}>Hour</ThemedText>
                  <ScrollView
                    style={styles.scroll}
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled
                  >
                    {HOURS_12.map((h) => (
                      <TouchableOpacity
                        key={h}
                        style={[
                          styles.option,
                          { borderColor: icon },
                          hour12 === h && { backgroundColor: tint + '25', borderColor: tint },
                        ]}
                        onPress={() => setHour12(h)}
                      >
                        <ThemedText
                          type="defaultSemiBold"
                          style={hour12 === h ? { color: tint } : undefined}
                        >
                          {h}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <View style={styles.column}>
                  <ThemedText style={styles.columnLabel}>Min</ThemedText>
                  <ScrollView
                    style={styles.scroll}
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled
                  >
                    {MINUTES.map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[
                          styles.option,
                          { borderColor: icon },
                          minute === m && { backgroundColor: tint + '25', borderColor: tint },
                        ]}
                        onPress={() => setMinute(m)}
                      >
                        <ThemedText
                          type="defaultSemiBold"
                          style={minute === m ? { color: tint } : undefined}
                        >
                          {pad(m)}
                        </ThemedText>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                <View style={styles.column}>
                  <ThemedText style={styles.columnLabel}>AM/PM</ThemedText>
                  <TouchableOpacity
                    style={[
                      styles.option,
                      { borderColor: icon },
                      ampm === 'AM' && { backgroundColor: tint + '25', borderColor: tint },
                    ]}
                    onPress={() => setAmpm('AM')}
                  >
                    <ThemedText
                      type="defaultSemiBold"
                      style={ampm === 'AM' ? { color: tint } : undefined}
                    >
                      AM
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.option,
                      { borderColor: icon },
                      ampm === 'PM' && { backgroundColor: tint + '25', borderColor: tint },
                    ]}
                    onPress={() => setAmpm('PM')}
                  >
                    <ThemedText
                      type="defaultSemiBold"
                      style={ampm === 'PM' ? { color: tint } : undefined}
                    >
                      PM
                    </ThemedText>
                  </TouchableOpacity>
                </View>
              </ThemedView>
              <View style={styles.modalActions}>
                <TouchableOpacity style={[styles.modalBtn, { borderColor: icon }]} onPress={clear}>
                  <ThemedText>Clear</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.primaryBtn, { backgroundColor: tint }]}
                  onPress={confirm}
                >
                  <ThemedText style={styles.primaryBtnText}>Done</ThemedText>
                </TouchableOpacity>
              </View>
            </Pressable>
          </ThemedView>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  triggerText: { fontSize: 16 },
  clearBtn: { marginLeft: 'auto', padding: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: { marginBottom: 16 },
  pickerRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  column: { flex: 1 },
  columnLabel: { fontSize: 12, opacity: 0.8, marginBottom: 6 },
  scroll: { maxHeight: 200 },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    marginBottom: 6,
  },
  modalActions: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  primaryBtn: {},
  primaryBtnText: { color: '#fff', fontWeight: '600' },
});
