import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/contexts/TasksContext';
import { formatDisplayDateTime } from '@/components/DatePickerButton';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { TaskIconName } from '@/types';
import { getDeadlineStatus } from '@/utils/deadline';

const today = new Date().toISOString().slice(0, 10);

const DANGER_BG = { light: '#ffebee', dark: '#3d1f22' };
const WARNING_BG = { light: '#fff8e1', dark: '#3d3520' };

export default function UserTasksScreen() {
  const { user } = useAuth();
  const { tasks, toggleCompletion, getCompletion, getCompletionRecord } = useTasks();
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');
  const cardBg = useThemeColor({ light: '#ffffff', dark: '#1c1e1f' }, 'background');
  const bannerBg = useThemeColor({ light: '#f2f6f8', dark: '#1c1e1f' }, 'background');
  const completedBg = useThemeColor({ light: '#e8f5e9', dark: '#12301b' }, 'background');
  const dangerBg = useThemeColor(DANGER_BG, 'background');
  const warningBg = useThemeColor(WARNING_BG, 'background');

  const userId = user?.id ?? 'u1';

  const handleToggle = (taskId: string) => {
    toggleCompletion(taskId, userId, today);
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={[styles.banner, { backgroundColor: bannerBg }]}>
        <MaterialIcons name="touch-app" size={28} color={tint} />
        <ThemedText style={styles.bannerText}>Tap to mark done • Tap again to undo</ThemedText>
      </ThemedView>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const completed = getCompletion(item.id, userId, today);
          const record = getCompletionRecord(item.id, userId, today);
          const deadlineStatus = getDeadlineStatus(
            today,
            item.completeByTime,
            completed ?? false,
            record?.completedAt
          );
          const isDanger = deadlineStatus === 'danger';
          const isWarning = deadlineStatus === 'warning';

          let cardColor = cardBg;
          if (isDanger) cardColor = dangerBg;
          else if (isWarning) cardColor = warningBg;
          else if (completed) cardColor = completedBg;

          return (
            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: cardColor },
                isDanger && styles.cardDanger,
                isWarning && styles.cardWarning,
              ]}
              onPress={() => handleToggle(item.id)}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={(item.icon as TaskIconName) as never}
                size={32}
                color={
                  isDanger ? '#c62828'
                  : isWarning ? '#ed6c02'
                  : completed ? '#2e7d32'
                  : tint
                }
                style={styles.cardIcon}
              />
              <View style={styles.cardBody}>
                <ThemedText
                  type="defaultSemiBold"
                  style={[styles.taskName, completed && styles.taskNameDone]}
                >
                  {item.name}
                </ThemedText>
                {item.completeByTime && (
                  <ThemedText style={[styles.timeLabel, (isDanger || isWarning) && styles.timeLabelOverdue]}>
                    By {item.completeByTime}
                    {(isDanger || isWarning) && ' • Overdue'}
                  </ThemedText>
                )}
                <ThemedText style={[styles.badge, completed ? { backgroundColor: 'rgba(46,125,50,0.25)' } : { backgroundColor: tint + '22' }]}>
                  {item.frequency === 'other' && item.scheduledDate && item.scheduledTime
                    ? formatDisplayDateTime(item.scheduledDate, item.scheduledTime)
                    : item.frequency}
                </ThemedText>
              </View>
              <MaterialIcons
                name={completed ? 'check-circle' : 'add-circle-outline'}
                size={32}
                color={
                  isDanger ? '#c62828'
                  : isWarning ? '#ed6c02'
                  : completed ? '#2e7d32'
                  : icon
                }
              />
            </TouchableOpacity>
          );
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 10,
    gap: 10,
  },
  bannerText: { flex: 1, fontSize: 14, opacity: 0.9 },
  list: { padding: 16, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardDanger: { borderLeftWidth: 4, borderLeftColor: '#c62828' },
  cardWarning: { borderLeftWidth: 4, borderLeftColor: '#ed6c02' },
  cardIcon: { marginRight: 14 },
  cardBody: { flex: 1 },
  taskName: { fontSize: 16 },
  taskNameDone: { textDecorationLine: 'line-through', opacity: 0.85 },
  timeLabel: { fontSize: 12, opacity: 0.8, marginTop: 2 },
  timeLabelOverdue: { color: '#c62828', fontWeight: '600' },
  badge: {
    fontSize: 12,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
});
