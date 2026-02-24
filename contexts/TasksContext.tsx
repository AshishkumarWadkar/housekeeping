import { MOCK_COMPLETIONS, MOCK_TASKS } from '@/data/mockData';
import type { Task, TaskCompletion } from '@/types';
import React, { createContext, useCallback, useContext, useState } from 'react';

type TasksContextType = {
  tasks: Task[];
  completions: TaskCompletion[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleCompletion: (taskId: string, userId: string, date: string) => void;
  getCompletion: (taskId: string, userId: string, date: string) => boolean | undefined;
  getCompletionRecord: (taskId: string, userId: string, date: string) => TaskCompletion | undefined;
};

const TasksContext = createContext<TasksContextType | null>(null);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [completions, setCompletions] = useState<TaskCompletion[]>(MOCK_COMPLETIONS);

  const addTask = useCallback((t: Omit<Task, 'id' | 'createdAt'>) => {
    const id = String(Date.now());
    setTasks((prev) => [...prev, { ...t, id, createdAt: todayStr() }]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setCompletions((prev) => prev.filter((c) => c.taskId !== id));
  }, []);

  const toggleCompletion = useCallback((taskId: string, userId: string, date: string) => {
    setCompletions((prev) => {
      const existing = prev.find(
        (c) => c.taskId === taskId && c.userId === userId && c.date === date
      );
      const nowIso = new Date().toISOString();
      if (existing) {
        const newCompleted = !existing.completed;
        return prev.map((c) =>
          c.id === existing.id
            ? { ...c, completed: newCompleted, completedAt: newCompleted ? nowIso : undefined }
            : c
        );
      }
      return [
        ...prev,
        { id: `c-${Date.now()}`, taskId, userId, date, completed: true, completedAt: nowIso },
      ];
    });
  }, []);

  const getCompletion = useCallback(
    (taskId: string, userId: string, date: string): boolean | undefined => {
      const c = completions.find(
        (x) => x.taskId === taskId && x.userId === userId && x.date === date
      );
      return c?.completed;
    },
    [completions]
  );

  const getCompletionRecord = useCallback(
    (taskId: string, userId: string, date: string): TaskCompletion | undefined => {
      return completions.find(
        (x) => x.taskId === taskId && x.userId === userId && x.date === date
      );
    },
    [completions]
  );

  const value: TasksContextType = {
    tasks,
    completions,
    addTask,
    updateTask,
    deleteTask,
    toggleCompletion,
    getCompletion,
    getCompletionRecord,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used within TasksProvider');
  return ctx;
}
