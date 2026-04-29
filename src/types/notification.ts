export type NotificationType = 'alert' | 'advert' | 'news';

export interface NotificationPayload {
  id: string;
  title: string;
  content: string;
  type: NotificationType;
  createdAt: Date;
  isFeatured?: boolean;
  image?:string;
  imageUrl?: string;
}