import type { Task, TaskCompletion, User } from '@/types';

export const MOCK_TASKS: Task[] = [
  { id: '1', name: 'Sweep Floor', icon: 'cleaning-services', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '2', name: 'Empty Bins', icon: 'delete-sweep', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '3', name: 'Mop Area', icon: 'water-drop', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '4', name: 'Clean Washroom', icon: 'spa', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '5', name: 'Dust Desks', icon: 'recycling', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '6', name: 'Water Plants', icon: 'local-florist', frequency: 'weekly', createdAt: '2025-01-01' },
  { id: '7', name: 'Clean Kitchen', icon: 'kitchen', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '8', name: 'Meeting Room Setup', icon: 'meeting-room', frequency: 'daily', createdAt: '2025-01-01' },
  { id: '9', name: 'Wipe Windows', icon: 'wash', frequency: 'weekly', createdAt: '2025-01-01' },
  { id: '10', name: 'Deep Clean', icon: 'checkroom', frequency: 'monthly', createdAt: '2025-01-01' },
];

export const MOCK_USERS: User[] = [
  { id: 'u1', code: 'HK001', name: 'Ramesh' },
  { id: 'u2', code: 'HK002', name: 'Suresh' },
  { id: 'u3', code: 'HK003', name: 'Priya' },
];

const today = new Date().toISOString().slice(0, 10);

export const MOCK_COMPLETIONS: TaskCompletion[] = [
  { id: 'c1', taskId: '1', userId: 'u1', date: today, completed: true },
  { id: 'c2', taskId: '2', userId: 'u1', date: today, completed: false },
  { id: 'c3', taskId: '3', userId: 'u1', date: today, completed: true },
  { id: 'c4', taskId: '4', userId: 'u1', date: today, completed: false },
  { id: 'c5', taskId: '5', userId: 'u1', date: today, completed: true },
  { id: 'c6', taskId: '6', userId: 'u1', date: today, completed: false },
  { id: 'c7', taskId: '7', userId: 'u1', date: today, completed: true },
  { id: 'c8', taskId: '8', userId: 'u1', date: today, completed: false },
  { id: 'c9', taskId: '9', userId: 'u1', date: today, completed: false },
  { id: 'c10', taskId: '10', userId: 'u1', date: today, completed: false },
];
