import { apiClient } from './api';

export type CrmNotification = {
  id: number;
  type?: string | null;
  module_key?: string | null;
  title?: string | null;
  message?: string | null;
  link?: string | null;
  ref_type?: string | null;
  ref_id?: number | string | null;
  is_read?: boolean;
  read_at?: string | null;
  created_at?: string | null;
  created_at_label?: string | null;
  time?: string | null;
  meta?: string | null;
  label?: string | null;
  subtitle?: string | null;
  /** Legacy follow-up notification fields (kept optional). */
  lead_status?: string | null;
  follow_up_label?: string | null;
  assigned_to?: string | null;
  bucket?: 'due' | 'overdue' | 'today' | 'soon' | string | null;
  is_overdue?: boolean;
  is_today?: boolean;
  is_soon?: boolean;
  url?: string | null;
  can_delete?: boolean;
};

export type NotificationsData = {
  title?: string | null;
  subtitle?: string | null;
  badge_count?: number | null;
  notification_count?: number | null;
  counts?: {
    due?: number;
    overdue?: number;
    today?: number;
    soon?: number;
  } | null;
  /** Prefer `notifications`; `items` kept for backward compatibility. */
  notifications?: CrmNotification[] | null;
  items?: CrmNotification[] | null;
  notifications_by_module?: Record<string, CrmNotification[]> | null;
  list_url?: string | null;
  overdue_url?: string | null;
  today_url?: string | null;
};

export type NotificationsResponse = {
  success: boolean;
  message: string;
  data: NotificationsData;
};

export type MarkNotificationReadResponse = {
  success: boolean;
  message: string;
  is_read?: boolean;
  data?: {
    is_read?: boolean;
    badge_count?: number;
    notification_count?: number;
  };
};

export const getNotificationList = (data?: NotificationsData | null) =>
  data?.notifications ?? data?.items ?? [];

export const getNotificationBadgeCount = (data?: NotificationsData | null) => {
  if (typeof data?.badge_count === 'number') return data.badge_count;
  if (typeof data?.notification_count === 'number') return data.notification_count;
  return getNotificationList(data).filter(item => !item.is_read).length;
};

const notificationsApi = {
  getNotifications: () =>
    apiClient.get<NotificationsResponse['data']>('/notifications'),

  markAsRead: (id: number) =>
    apiClient.post<MarkNotificationReadResponse>('/notifications/read', { id }),
};

export default notificationsApi;
