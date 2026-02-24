/**
 * Given a date (YYYY-MM-DD), a time (HH:mm), and optional completion info,
 * returns 'danger' | 'warning' | null.
 * - danger: deadline passed, task not completed
 * - warning: deadline passed, task completed (completed late)
 * - null: no deadline, or deadline not yet passed, or completed on time
 */
export function getDeadlineStatus(
  date: string,
  completeByTime: string | undefined,
  completed: boolean,
  completedAt?: string
): 'danger' | 'warning' | null {
  if (!completeByTime || !date) return null;

  const [hours, minutes] = completeByTime.split(':').map(Number);
  const deadline = new Date(date);
  deadline.setHours(hours ?? 0, minutes ?? 0, 0, 0);

  const now = new Date();
  if (now < deadline) return null;

  if (!completed) return 'danger';
  if (!completedAt) return 'warning';
  const completedDate = new Date(completedAt);
  return completedDate > deadline ? 'warning' : null;
}
