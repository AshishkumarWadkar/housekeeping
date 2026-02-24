import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FlatList, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTasks } from '@/contexts/TasksContext';
import { MOCK_USERS } from '@/data/mockData';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function AdminHistoryScreen() {
  const { completions, tasks } = useTasks();
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const getTaskName = (taskId: string) => tasks.find((t) => t.id === taskId)?.name ?? '—';
  const getUserName = (userId: string) => MOCK_USERS.find((u) => u.id === userId)?.name ?? userId;

  const sorted = [...completions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <ThemedView style={styles.empty}>
            <MaterialIcons name="history" size={48} color={icon} />
            <ThemedText style={styles.emptyText}>No task history yet</ThemedText>
          </ThemedView>
        }
        renderItem={({ item }) => (
          <ThemedView style={styles.card}>
            <MaterialIcons
              name={item.completed ? 'check-circle' : 'radio-button-unchecked'}
              size={24}
              color={item.completed ? '#2e7d32' : icon}
            />
            <ThemedView style={styles.cardBody}>
              <ThemedText type="defaultSemiBold">{getTaskName(item.taskId)}</ThemedText>
              <ThemedText style={styles.meta}>
                {getUserName(item.userId)} • {item.date}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardBody: { flex: 1, marginLeft: 12 },
  meta: { marginTop: 2, fontSize: 13, opacity: 0.8 },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { marginTop: 12, opacity: 0.7 },
});
