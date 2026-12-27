import { getStore } from '../db/store.ts';
import { AppError } from '../middlewares/error.middleware.ts';

export class NotificationService {
  async listForUser(userId: number) {
    const store = getStore();
    const notifications = await store.listNotificationsByRecipient(userId);
    return notifications.map((n) => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
    }));
  }

  async markRead(notificationId: number, userId: number) {
    const store = getStore();
    const existing = await store.findNotificationById(notificationId);
    if (!existing) {
      throw new AppError(404, 'Notification not found.');
    }
    if (existing.recipientId !== userId) {
      throw new AppError(403, 'You can only update your own notifications.');
    }
    const updated = await store.markNotificationRead(notificationId, userId);
    return updated;
  }
}

export const notificationService = new NotificationService();
