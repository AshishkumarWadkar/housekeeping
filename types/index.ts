export type UserRole = 'admin' | 'user';

export type TaskFrequency = 'daily' | 'weekly' | 'monthly' | 'other';

export type TaskIconName =
  | 'cleaning-services'
  | 'delete-sweep'
  | 'water-drop'
  | 'spa'
  | 'recycling'
  | 'grass'
  | 'kitchen'
  | 'meeting-room'
  | 'wash'
  | 'checkroom'
  | 'local-florist'
  | 'lightbulb';

export interface Task {
  id: string;
  name: string;
  icon: TaskIconName;
  frequency: TaskFrequency;
  createdAt: string;
  /** Optional: user ID this task is assigned to (for admin-assigned tasks) */
  assignedTo?: string;
  /** Optional: time by which task should be completed (HH:mm, 24h). E.g. "14:00" = 2 PM */
  completeByTime?: string;
  /** When frequency is 'other': scheduled date (YYYY-MM-DD) */
  scheduledDate?: string;
  /** When frequency is 'other': scheduled time (HH:mm, 24h) */
  scheduledTime?: string;
}

export interface User {
  id: string;
  code: string;
  name: string;
}

export interface TaskCompletion {
  id: string;
  taskId: string;
  userId: string;
  date: string;
  completed: boolean;
  /** When the task was marked complete (ISO string). Used to detect completion after deadline. */
  completedAt?: string;
}

export interface AuthUser {
  role: UserRole;
  id: string;
  code: string;
  name: string;
}
