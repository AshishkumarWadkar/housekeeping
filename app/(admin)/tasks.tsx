import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

import { DatePickerButton, formatDisplayDateTime, toDateString } from '@/components/DatePickerButton';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTasks } from '@/contexts/TasksContext';
import { MOCK_USERS } from '@/data/mockData';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Task } from '@/types';
import { getDeadlineStatus } from '@/utils/deadline';

export default function AdminTasksScreen() {
  const { tasks, completions, deleteTask } = useTasks();
  const [deleteModal, setDeleteModal] = useState<Task | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => toDateString(new Date()));
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const completionsForDate = useMemo(
    () => completions.filter((c) => c.date === selectedDate && c.completed),
    [completions, selectedDate]
  );

  const getTaskStatus = (taskId: string) => {
    const byUser = completionsForDate.filter((c) => c.taskId === taskId);
    const completedBy = byUser.map((c) => MOCK_USERS.find((u) => u.id === c.userId)?.name ?? c.userId);
    const completed = completedBy.length > 0;
    const latestCompletedAt = byUser
      .map((c) => c.completedAt)
      .filter(Boolean)
      .sort()
      .pop();
    return { completed, completedBy, completedAt: latestCompletedAt };
  };

  const handleDelete = (task: Task) => {
    setDeleteModal(task);
  };

  const confirmDelete = () => {
    if (deleteModal) {
      deleteTask(deleteModal.id);
      setDeleteModal(null);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.dateRow}>
        <ThemedText style={styles.dateLabel}>View completions for</ThemedText>
        <DatePickerButton value={selectedDate} onChange={setSelectedDate} />
      </View>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: tint }]}
        onPress={() => router.push('/(admin)/task-form')}
        activeOpacity={0.9}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
        <ThemedText style={styles.fabText}>Add Task</ThemedText>
      </TouchableOpacity>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const { completed, completedBy, completedAt } = getTaskStatus(item.id);
          const deadlineStatus = getDeadlineStatus(
            selectedDate,
            item.completeByTime,
            completed,
            completedAt
          );
          const isDanger = deadlineStatus === 'danger';
          const isWarning = deadlineStatus === 'warning';

          return (
            <ThemedView
              style={[
                styles.card,
                completed && !isDanger && !isWarning && styles.cardCompleted,
                isDanger && styles.cardDanger,
                isWarning && styles.cardWarning,
              ]}
            >
              <MaterialIcons
                name={item.icon as never}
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
                <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
                {item.completeByTime && (
                  <ThemedText
                    style={[
                      styles.byTimeText,
                      (isDanger || isWarning) && styles.byTimeOverdue,
                    ]}
                  >
                    By {item.completeByTime}
                    {(isDanger || isWarning) && ' • Overdue'}
                  </ThemedText>
                )}
                <View style={styles.badgeRow}>
                  <ThemedText style={[styles.badge, { backgroundColor: tint + '22' }]}>
                    {item.frequency === 'other' && item.scheduledDate && item.scheduledTime
                      ? formatDisplayDateTime(item.scheduledDate, item.scheduledTime)
                      : item.frequency}
                  </ThemedText>
                  <ThemedView
                    style={[
                      styles.statusBadge,
                      completed ? styles.statusDone : styles.statusPending,
                      isDanger && styles.statusDanger,
                      isWarning && styles.statusWarning,
                    ]}
                  >
                    <MaterialIcons
                      name={completed ? 'check-circle' : 'radio-button-unchecked'}
                      size={14}
                      color={
                        isDanger ? '#c62828'
                        : isWarning ? '#ed6c02'
                        : completed ? '#2e7d32'
                        : icon
                      }
                    />
                    <ThemedText
                      style={[
                        styles.statusText,
                        completed ? styles.statusTextDone : undefined,
                        isDanger && styles.statusTextDanger,
                        isWarning && styles.statusTextWarning,
                      ]}
                    >
                      {completed ? 'Done' : 'Pending'}
                    </ThemedText>
                  </ThemedView>
                </View>
                {completed && completedBy.length > 0 && (
                  <ThemedText style={styles.byText}>
                    By: {completedBy.join(', ')}
                  </ThemedText>
                )}
              </View>
              <TouchableOpacity
                onPress={() => router.push({ pathname: '/(admin)/task-form', params: { id: item.id } })}
                style={styles.iconBtn}
              >
                <MaterialIcons name="edit" size={22} color={icon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item)} style={styles.iconBtn}>
                <MaterialIcons name="delete-outline" size={22} color="#c62828" />
              </TouchableOpacity>
            </ThemedView>
          );
        }}
      />

      <Modal visible={!!deleteModal} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setDeleteModal(null)}>
          <ThemedView style={styles.modalBox}>
            <Pressable onPress={(e) => e.stopPropagation()}>
            <ThemedText type="subtitle">Delete task?</ThemedText>
            <ThemedText style={styles.modalMsg}>
              "{deleteModal?.name}" will be removed. This cannot be undone.
            </ThemedText>
            <ThemedView style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => setDeleteModal(null)}>
                <ThemedText type="defaultSemiBold">Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnDanger]}
                onPress={confirmDelete}
              >
                <ThemedText style={styles.modalBtnDangerText}>Delete</ThemedText>
              </TouchableOpacity>
            </ThemedView>
            </Pressable>
          </ThemedView>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  dateRow: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  dateLabel: { fontSize: 13, opacity: 0.9, marginBottom: 8 },
  list: { padding: 16, paddingBottom: 100 },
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
  cardCompleted: {
    borderLeftWidth: 4,
    borderLeftColor: '#2e7d32',
  },
  cardDanger: {
    borderLeftWidth: 4,
    borderLeftColor: '#c62828',
    backgroundColor: 'rgba(198,40,40,0.08)',
  },
  cardWarning: {
    borderLeftWidth: 4,
    borderLeftColor: '#ed6c02',
    backgroundColor: 'rgba(237,108,2,0.08)',
  },
  cardIcon: { marginRight: 14 },
  cardBody: { flex: 1 },
  byTimeText: { fontSize: 12, opacity: 0.8, marginTop: 2 },
  byTimeOverdue: { color: '#c62828', fontWeight: '600' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  badge: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusDone: { backgroundColor: 'rgba(46,125,50,0.15)' },
  statusPending: { backgroundColor: 'rgba(0,0,0,0.06)' },
  statusDanger: { backgroundColor: 'rgba(198,40,40,0.15)' },
  statusWarning: { backgroundColor: 'rgba(237,108,2,0.15)' },
  statusText: { fontSize: 12, fontWeight: '600' },
  statusTextDone: { color: '#2e7d32' },
  statusTextDanger: { color: '#c62828' },
  statusTextWarning: { color: '#ed6c02' },
  byText: { fontSize: 12, marginTop: 4, opacity: 0.8 },
  iconBtn: { padding: 8 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  fabText: { color: '#fff', marginLeft: 8, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    padding: 24,
    borderRadius: 16,
    minWidth: 280,
  },
  modalMsg: { marginTop: 8, marginBottom: 20, opacity: 0.9 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16 },
  modalBtn: { padding: 8 },
  modalBtnDanger: {},
  modalBtnDangerText: { color: '#c62828', fontWeight: '600' },
});
