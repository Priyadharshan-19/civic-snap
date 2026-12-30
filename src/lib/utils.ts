import type { IssueStatus, Severity } from '@/types';

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export function getDaysIgnored(createdAt: string, status?: IssueStatus): number {
  if (status === 'fixed') return 0;
  const created = new Date(createdAt).getTime();
  const now = Date.now();
  const diff = Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));
  return diff;
}

export function formatRelativeDate(dateString: string): string {
  const days = getDaysIgnored(dateString);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export function getStatusLabel(status: IssueStatus): string {
  switch (status) {
    case 'reported':
      return 'Reported';
    case 'escalated':
      return 'Escalated';
    case 'in_progress':
      return 'In Progress';
    case 'fixed':
      return 'Fixed';
  }
}

export function getPinColor(severity: Severity, status: IssueStatus): string {
  if (status === 'fixed') return '#10B981'; // Emerald Green
  return severity === 'urgent' ? '#EF4444' : '#F59E0B'; // Red / Amber
}

export function getOrCreateVoterId(): string {
  if (typeof window === 'undefined') return 'server';
  const key = 'civic_snap_voter_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `voter_${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem(key, id);
  }
  return id;
}