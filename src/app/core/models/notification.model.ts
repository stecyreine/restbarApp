/**
 * Notification type
 */
export type NotificationType =
  | 'new_order'
  | 'order_ready'
  | 'order_cancelled'
  | 'payment_received'
  | 'low_stock'
  | 'table_request'
  | 'system';

/**
 * Notification priority
 */
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

/**
 * Notification entity
 */
export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  recipientId?: string;
  recipientRole?: string;
  createdAt: Date;
}

/**
 * Notification preferences
 */
export interface NotificationPreferences {
  newOrders: boolean;
  orderReady: boolean;
  payments: boolean;
  lowStock: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

/**
 * Mark notification as read request
 */
export interface MarkAsReadRequest {
  notificationIds: string[];
}

/**
 * Real-time notification event
 */
export interface NotificationEvent {
  type: 'notification' | 'order_update' | 'table_update';
  payload: Notification | Record<string, unknown>;
  timestamp: Date;
}
