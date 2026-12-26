import type { UserRole } from '@/types/app';
import type { AppNotification, NotificationType } from '@/types/models';

export function buildNotification(params: {
  userId: string;
  roleScope: UserRole | 'all';
  title: string;
  message: string;
  type: NotificationType;
  relatedId?: string;
  isSimulated: boolean;
}): AppNotification {
  return {
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId: params.userId,
    roleScope: params.roleScope,
    title: params.title,
    message: params.message,
    type: params.type,
    read: false,
    timestamp: new Date().toISOString(),
    relatedId: params.relatedId,
    isSimulated: params.isSimulated,
  };
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
