import { NotificationService } from './notification.service';
import { db } from '../config/database';
import { adverts } from '../models/schema';

const notificationService = new NotificationService();

export const AdvertService = {
  async create(data: {
    title: string;
    content: string;
    image?: string | null;
    isFeatured?: boolean;
    createdBy: string;
  }) {
    const [advert] = await db.insert(adverts).values({
      ...data,
    }).returning();

    await notificationService.sendBroadcastNotification({
      id: advert.id,
      title: advert.title,
      content: advert.content,
      image: advert.image ?? '',
      type: 'advert',
      isFeatured: advert.isFeatured ?? false,
      createdAt: advert.createdAt,
    });

    return advert;
  },
};