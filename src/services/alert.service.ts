import { db } from '../config/database';
import { alerts } from '../models/schema';
import { eq, and, desc, count } from 'drizzle-orm';
import type { CreateAlertInput, UpdateAlertInput, AlertFilters, Alert } from '../types/alert';
import { NotificationService } from './notification.service';

const notificationService = new NotificationService();

export const AlertService = {
  async create(data: CreateAlertInput & { createdBy: string }) {
    const [alert] = await db.insert(alerts).values({
      ...data,
      status: 'active',
    }).returning();

    if (alert.title && alert.content) {
      const notificationAlert: Alert = {
        id: alert.id,
        createdAt: alert.createdAt,
        updatedAt: alert.updatedAt,
        title: alert.title,
        content: alert.content,
        type: alert.type,
        status: alert.status,
        isPublic: alert.isPublic,
        createdBy: alert.createdBy,
        pair: alert.pair ?? undefined,
        entry: alert.entry ?? undefined,
        stopLoss: alert.stopLoss ?? undefined,
        analysis: alert.analysis ?? undefined,
        image: alert.image ?? undefined,
        takeProfits: alert.takeProfits ?? undefined,
        imageUrl: alert.imageUrl ?? undefined,
      };
      await notificationService.sendBroadcastNotification({
        id: alert.id,
        title: alert.title ?? 'Nueva alerta',
        content: alert.content ?? '',
        type: 'alert',
        createdAt: alert.createdAt,
      });
    }
    return alert;
  },

  async update(id: string, userId: string, data: UpdateAlertInput) {
    const [alert] = await db.update(alerts)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(alerts.id, id),
          eq(alerts.createdBy, userId)
        )
      )
      .returning();

    return alert;
  },

  async delete(id: string, userId: string) {
    const [alert] = await db.delete(alerts)
      .where(
        and(
          eq(alerts.id, id),
          eq(alerts.createdBy, userId)
        )
      )
      .returning();

    return alert;
  },

  async updateStatus(id: string, userId: string, status: 'active' | 'archived') {
    const [alert] = await db.update(alerts)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(alerts.id, id),
          eq(alerts.createdBy, userId)
        )
      )
      .returning();

    return alert;
  },

  async findById(id: string) {
    return db.query.alerts.findFirst({
      where: eq(alerts.id, id),
    });
  },

  async findAll(filters: AlertFilters, userId?: string) {
    const { page, limit, ...rest } = filters;
    const offset = (page - 1) * limit;
    const where = [];
    
    if (rest.type !== undefined && rest.type !== null && rest.type !== 'all') {
      where.push(eq(alerts.type, rest.type));
    }
    
    if (rest.status) where.push(eq(alerts.status, rest.status));
    if (rest.isPublic !== undefined) where.push(eq(alerts.isPublic, rest.isPublic));
    
    if (!rest.isPublic && userId) {
      where.push(eq(alerts.createdBy, userId));
    }

    const [alertsList, total] = await Promise.all([
      db.query.alerts.findMany({
        where: and(...where),
        orderBy: desc(alerts.createdAt),
        offset,
        limit,
      }),
      db.select({ count: count() }).from(alerts).where(and(...where)),
    ]);

    return {
      data: alertsList,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(Number(total) / limit),
      },
    };
  },
}; 