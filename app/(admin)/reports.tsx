import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { DatePickerButton, toDateString } from '@/components/DatePickerButton';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTasks } from '@/contexts/TasksContext';
import { MOCK_USERS } from '@/data/mockData';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { Task } from '@/types';
import { getDeadlineStatus } from '@/utils/deadline';

type TaskStatus = 'danger' | 'warning' | 'ok' | 'neutral';

function getTaskStatusForReport(
  task: Task,
  date: string,
  completionsForDate: { taskId: string; userId: string; completed: boolean; completedAt?: string }[],
  filterUserId: string | null
): TaskStatus {
  const deadline = task.completeByTime;
  const [hours, minutes] = (deadline ?? '0:0').split(':').map(Number);
  const deadlineDate = new Date(date);
  deadlineDate.setHours(hours ?? 0, minutes ?? 0, 0, 0);
  const now = new Date();
  const deadlinePassed = !!deadline && now >= deadlineDate;

  const relevant = filterUserId
    ? completionsForDate.filter((c) => c.taskId === task.id && c.userId === filterUserId)
    : completionsForDate.filter((c) => c.taskId === task.id);

  const completedRecords = relevant.filter((c) => c.completed);
  const completed = completedRecords.length > 0;
  const latestCompletedAt = completedRecords
    .map((c) => c.completedAt)
    .filter(Boolean)
    .sort()
    .pop();

  if (filterUserId) {
    const single = completedRecords[0];
    const status = getDeadlineStatus(
      date,
      task.completeByTime,
      completed,
      single?.completedAt
    );
    if (status === 'danger') return 'danger';
    if (status === 'warning') return 'warning';
    if (completed) return 'ok';
    return 'neutral';
  }

  if (!deadlinePassed) {
    return completed ? 'ok' : 'neutral';
  }
  if (!completed) return 'danger';
  if (!latestCompletedAt) return 'warning';
  const completedDate = new Date(latestCompletedAt);
  return completedDate > deadlineDate ? 'warning' : 'ok';
}

const STATUS_COLORS = {
  danger: { border: '#c62828', bg: 'rgba(198,40,40,0.12)', icon: '#c62828' },
  warning: { border: '#ed6c02', bg: 'rgba(237,108,2,0.12)', icon: '#ed6c02' },
  ok: { border: '#2e7d32', bg: 'rgba(46,125,50,0.12)', icon: '#2e7d32' },
  neutral: { border: 'transparent', bg: 'transparent', icon: undefined as string | undefined },
};

export default function AdminReportsScreen() {
  const { tasks, completions } = useTasks();
  const [reportDate, setReportDate] = useState(() => toDateString(new Date()));
  const [filterUserId, setFilterUserId] = useState<string | null>(null);
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');

  const completionsForDate = useMemo(
    () => completions.filter((c) => c.date === reportDate),
    [completions, reportDate]
  );
  const dateCompletionsRaw = completionsForDate.filter((c) => c.completed);
  const dateCompletions = filterUserId
    ? dateCompletionsRaw.filter((c) => c.userId === filterUserId)
    : dateCompletionsRaw;

  const totalTasks = tasks.length;
  const uniqueTasksCompleted = new Set(dateCompletions.map((c) => c.taskId)).size;
  const completionRate =
    totalTasks > 0 ? Math.min(100, Math.round((uniqueTasksCompleted / totalTasks) * 100)) : 0;

  const byFrequency = {
    daily: tasks.filter((t) => t.frequency === 'daily').length,
    weekly: tasks.filter((t) => t.frequency === 'weekly').length,
    monthly: tasks.filter((t) => t.frequency === 'monthly').length,
    other: tasks.filter((t) => t.frequency === 'other').length,
  };

  const getTaskName = (taskId: string) => tasks.find((t) => t.id === taskId)?.name ?? '—';

  const byUser = (filterUserId ? MOCK_USERS.filter((u) => u.id === filterUserId) : MOCK_USERS).map(
    (u) => {
      const userCompletions = dateCompletionsRaw.filter((c) => c.userId === u.id);
      const completedTaskIds = [...new Set(userCompletions.map((c) => c.taskId))];
      const count = completedTaskIds.length;
      const rate = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
      return {
        userId: u.id,
        name: u.name,
        code: u.code,
        completed: count,
        rate,
        completedTaskIds,
      };
    }
  );

  const colorCodedTasks = useMemo(() => {
    return tasks.map((task) => ({
      task,
      status: getTaskStatusForReport(
        task,
        reportDate,
        completionsForDate.map((c) => ({
          taskId: c.taskId,
          userId: c.userId,
          completed: c.completed,
          completedAt: c.completedAt,
        })),
        filterUserId
      ),
    }));
  }, [tasks, reportDate, completionsForDate, filterUserId]);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.filters}>
        <ThemedText style={styles.filterLabel}>Filter by date</ThemedText>
        <DatePickerButton value={reportDate} onChange={setReportDate} />
        <ThemedText style={[styles.filterLabel, { marginTop: 16 }]}>Filter by user</ThemedText>
        <View style={styles.userFilterRow}>
          <TouchableOpacity
            style={[
              styles.userChip,
              { borderColor: icon },
              filterUserId === null && { backgroundColor: tint + '25', borderColor: tint },
            ]}
            onPress={() => setFilterUserId(null)}
          >
            <ThemedText
              type="defaultSemiBold"
              style={filterUserId === null ? { color: tint } : undefined}
            >
              All users
            </ThemedText>
          </TouchableOpacity>
          {MOCK_USERS.map((u) => (
            <TouchableOpacity
              key={u.id}
              style={[
                styles.userChip,
                { borderColor: icon },
                filterUserId === u.id && { backgroundColor: tint + '25', borderColor: tint },
              ]}
              onPress={() => setFilterUserId(u.id)}
            >
              <ThemedText
                type="defaultSemiBold"
                style={filterUserId === u.id ? { color: tint } : undefined}
              >
                {u.code}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedView style={[styles.consolidatedCard, { borderLeftColor: tint }]}>
          <ThemedView style={styles.cardHeader}>
            <MaterialIcons name="assessment" size={28} color={tint} />
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Consolidated Report
            </ThemedText>
          </ThemedView>
          {filterUserId && (
            <ThemedText style={styles.filterCaption}>
              Showing data for {MOCK_USERS.find((u) => u.id === filterUserId)?.name} (
              {MOCK_USERS.find((u) => u.id === filterUserId)?.code})
            </ThemedText>
          )}

          <ThemedView style={[styles.section, styles.sectionBorder]}>
            <ThemedText style={styles.label}>Completion for selected date</ThemedText>
            <ThemedView style={styles.metricRow}>
              <ThemedText style={[styles.bigNumber, { color: tint }]}>
                {uniqueTasksCompleted} / {totalTasks}
              </ThemedText>
              <ThemedView style={[styles.badge, { backgroundColor: tint + '22' }]}>
                <ThemedText type="defaultSemiBold" style={{ color: tint }}>
                  {completionRate}%
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>

          <ThemedView style={[styles.section, styles.sectionBorder]}>
            <ThemedText style={styles.label}>Tasks by frequency</ThemedText>
            <ThemedView style={styles.freqRow}>
              <ThemedView style={[styles.freqItem, { backgroundColor: tint + '18' }]}>
                <MaterialIcons name="event-repeat" size={22} color={tint} />
                <ThemedText style={[styles.freqNum, { color: tint }]}>{byFrequency.daily}</ThemedText>
                <ThemedText style={styles.freqLabel}>Daily</ThemedText>
              </ThemedView>
              <ThemedView style={[styles.freqItem, { backgroundColor: tint + '18' }]}>
                <MaterialIcons name="date-range" size={22} color={tint} />
                <ThemedText style={[styles.freqNum, { color: tint }]}>{byFrequency.weekly}</ThemedText>
                <ThemedText style={styles.freqLabel}>Weekly</ThemedText>
              </ThemedView>
              <ThemedView style={[styles.freqItem, { backgroundColor: tint + '18' }]}>
                <MaterialIcons name="calendar-month" size={22} color={tint} />
                <ThemedText style={[styles.freqNum, { color: tint }]}>{byFrequency.monthly}</ThemedText>
                <ThemedText style={styles.freqLabel}>Monthly</ThemedText>
              </ThemedView>
              <ThemedView style={[styles.freqItem, { backgroundColor: tint + '18' }]}>
                <MaterialIcons name="event" size={22} color={tint} />
                <ThemedText style={[styles.freqNum, { color: tint }]}>{byFrequency.other}</ThemedText>
                <ThemedText style={styles.freqLabel}>Other</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>

          <ThemedView style={[styles.section, styles.sectionBorder]}>
            <ThemedText style={styles.label}>All tasks (color coded)</ThemedText>
            <ThemedText style={styles.legendRow}>
              <ThemedText style={[styles.legendDot, { color: '#2e7d32' }]}>●</ThemedText> On time
              {'  '}
              <ThemedText style={[styles.legendDot, { color: '#ed6c02' }]}>●</ThemedText> Late
              {'  '}
              <ThemedText style={[styles.legendDot, { color: '#c62828' }]}>●</ThemedText> Not done
            </ThemedText>
            <View style={styles.taskStatusList}>
              {colorCodedTasks.map(({ task, status }) => {
                const colors = STATUS_COLORS[status];
                return (
                  <ThemedView
                    key={task.id}
                    style={[
                      styles.taskStatusRow,
                      { borderLeftColor: colors.border, backgroundColor: colors.bg },
                    ]}
                  >
                    {colors.icon ? (
                      <MaterialIcons
                        name={
                          status === 'ok' ? 'check-circle' : status === 'warning' ? 'warning' : 'cancel'
                        }
                        size={20}
                        color={colors.icon}
                        style={styles.taskStatusIcon}
                      />
                    ) : null}
                    <ThemedText type="defaultSemiBold" style={styles.taskStatusName} numberOfLines={1}>
                      {task.name}
                    </ThemedText>
                    {task.completeByTime ? (
                      <ThemedText style={styles.taskStatusTime}>By {task.completeByTime}</ThemedText>
                    ) : null}
                    <ThemedText
                      style={[
                        styles.taskStatusBadge,
                        status === 'danger' && styles.taskStatusBadgeDanger,
                        status === 'warning' && styles.taskStatusBadgeWarning,
                        status === 'ok' && styles.taskStatusBadgeOk,
                      ]}
                    >
                      {status === 'danger' ? 'Not done' : status === 'warning' ? 'Late' : status === 'ok' ? 'Done' : '—'}
                    </ThemedText>
                  </ThemedView>
                );
              })}
            </View>
          </ThemedView>

          <ThemedView style={styles.section}>
            <ThemedText style={styles.label}>
              {filterUserId ? 'User summary' : 'Tasks per user'}
            </ThemedText>
            {byUser.map(({ userId, name, code, completed, rate, completedTaskIds }) => (
              <ThemedView key={userId} style={[styles.userBlock, { borderLeftColor: tint }]}>
                <ThemedView style={styles.userRow}>
                  <ThemedText type="defaultSemiBold">{name} ({code})</ThemedText>
                  <ThemedText style={[styles.userCount, { color: tint }]}>
                    {completed} / {totalTasks} ({rate}%)
                  </ThemedText>
                </ThemedView>
                {completedTaskIds.length > 0 ? (
                  <View style={styles.taskList}>
                    {completedTaskIds.map((taskId) => (
                      <ThemedView key={taskId} style={styles.taskChip}>
                        <MaterialIcons name="check-circle" size={14} color="#2e7d32" />
                        <ThemedText style={styles.taskNameText}>{getTaskName(taskId)}</ThemedText>
                      </ThemedView>
                    ))}
                  </View>
                ) : (
                  <ThemedText style={styles.noTasks}>No tasks completed this date</ThemedText>
                )}
              </ThemedView>
            ))}
          </ThemedView>

          <ThemedText style={styles.footer}>Based on current in-app data</ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  filterLabel: { fontSize: 13, opacity: 0.9, marginBottom: 8 },
  userFilterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  userChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  scroll: { padding: 16, paddingBottom: 40 },
  consolidatedCard: {
    borderRadius: 16,
    borderLeftWidth: 4,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  cardTitle: { flex: 1 },
  filterCaption: { fontSize: 12, opacity: 0.8, marginBottom: 8 },
  section: { paddingVertical: 14 },
  sectionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  label: {
    fontSize: 13,
    opacity: 0.85,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10, fontSize: 12 },
  legendDot: { marginRight: 2 },
  taskStatusList: { gap: 8 },
  taskStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
  },
  taskStatusIcon: { marginRight: 10 },
  taskStatusName: { flex: 1 },
  taskStatusTime: { fontSize: 12, opacity: 0.8, marginRight: 8 },
  taskStatusBadge: { fontSize: 11, fontWeight: '600' },
  taskStatusBadgeDanger: { color: '#c62828' },
  taskStatusBadgeWarning: { color: '#ed6c02' },
  taskStatusBadgeOk: { color: '#2e7d32' },
  metricRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bigNumber: { fontSize: 28, fontWeight: '700' },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  freqRow: { flexDirection: 'row', gap: 10 },
  freqItem: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  freqNum: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  freqLabel: { fontSize: 11, marginTop: 2, opacity: 0.9 },
  userBlock: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    marginBottom: 16,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  userCount: { fontSize: 14 },
  taskList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  taskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(46,125,50,0.12)',
  },
  taskNameText: { fontSize: 12 },
  noTasks: { fontSize: 12, opacity: 0.6, marginTop: 4 },
  footer: { marginTop: 16, fontSize: 12, opacity: 0.6 },
});
