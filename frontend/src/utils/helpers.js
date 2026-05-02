import { format, formatDistanceToNow, isPast, isToday, addDays } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'done') return false;
  return isPast(new Date(dueDate));
};

export const isDueSoon = (dueDate, status) => {
  if (!dueDate || status === 'done') return false;
  const due = new Date(dueDate);
  return !isPast(due) && due <= addDays(new Date(), 3);
};

export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: '#22c55e', bg: '#dcfce7' },
  medium: { label: 'Medium', color: '#f59e0b', bg: '#fef3c7' },
  high: { label: 'High', color: '#f97316', bg: '#ffedd5' },
  critical: { label: 'Critical', color: '#ef4444', bg: '#fee2e2' },
};

export const STATUS_CONFIG = {
  todo: { label: 'To Do', color: '#64748b', bg: '#f1f5f9' },
  'in-progress': { label: 'In Progress', color: '#3b82f6', bg: '#dbeafe' },
  'in-review': { label: 'In Review', color: '#a855f7', bg: '#f3e8ff' },
  done: { label: 'Done', color: '#22c55e', bg: '#dcfce7' },
};

export const PROJECT_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4',
];

export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

export const getApiError = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong';
