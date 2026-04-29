import admin from '../config/firebase-config';
import { db } from '../config/database';
import { users } from '../models/schema';
import { eq, and, isNotNull } from 'drizzle-orm';
import type { Message } from 'firebase-admin/messaging';
import type { Alert } from '../types/alert';
import type { NotificationPayload } from '../types/notification';

// Development user ID for testing
const DEV_USER_ID = '7ad267f4-7c0f-4d37-81e2-50f419ce99bd';

export class NotificationService {
  private isDevelopment = process.env.NODE_ENV === 'development';

  async updateDeviceToken(userId: string, token: string) {
    try {
      console.log(`[NotificationService] Updating device token for user: ${userId}`);
      
      // Validate token format before saving
      if (!this.isValidTokenFormat(token)) {
        console.warn(`[NotificationService] Invalid token format detected for user ${userId}: ${token.substring(0, 20)}...`);
      }
      
      await db.update(users)
        .set({ deviceToken: token })
        .where(eq(users.id, userId));
      console.log(`[NotificationService] Successfully updated device token for user: ${userId}`);
    } catch (error) {
      console.error(`[NotificationService] Error updating device token for user ${userId}:`, error);
      throw error;
    }
  }

  private isValidTokenFormat(token: string): boolean {
    // Basic validation for FCM token format
    // FCM tokens are typically 140+ characters long and alphanumeric with some special chars
    if (!token || token.length < 100) {
      return false;
    }
    
    // Check if token contains only valid characters (alphanumeric, hyphens, underscores, colons)
    const validTokenPattern = /^[a-zA-Z0-9_\-:]+$/;
    return validTokenPattern.test(token);
  }

  private async getDeviceToken(userId: string): Promise<string | null> {
    try {
      console.log(`[NotificationService] Getting device token for user: ${userId}`);
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { deviceToken: true }
      });

      const token = user?.deviceToken || null;
      console.log(`[NotificationService] Device token retrieval for user ${userId}: ${token ? 'found' : 'not found'}`);
      
      if (token && !this.isValidTokenFormat(token)) {
        console.warn(`[NotificationService] Retrieved token has invalid format for user ${userId}: ${token.substring(0, 20)}...`);
      }
      
      return token;
    } catch (error) {
      console.error(`[NotificationService] Error getting device token for user ${userId}:`, error);
      return null;
    }
  }

  private async removeInvalidToken(userId: string, token: string) {
    try {
      console.log(`[NotificationService] Removing invalid token for user: ${userId}`);
      await db.update(users)
        .set({ deviceToken: null })
        .where(
          and(
            eq(users.id, userId),
            eq(users.deviceToken, token)
          )
        );
      console.log(`[NotificationService] Successfully removed invalid token for user: ${userId}`);
    } catch (error) {
      console.error(`[NotificationService] Error removing invalid token for user ${userId}:`, error);
    }
  }

  private logFirebaseError(error: any, userId: string, context: string = 'notification') {
    if (error instanceof Error && 'code' in error) {
      const errorCode = (error as { code: string }).code;
      console.log(`[NotificationService] Firebase error code for ${context} to user ${userId}: ${errorCode}`);
      
      // Log additional details for specific error types
      switch (errorCode) {
        case 'messaging/internal-error':
          console.error(`[NotificationService] 🔥 Firebase Internal Error detected for user ${userId}:`);
          console.error(`[NotificationService] 🔥 This might be caused by:`);
          console.error(`[NotificationService] 🔥 - Invalid or corrupted FCM token`);
          console.error(`[NotificationService] 🔥 - Firebase project configuration issues`);
          console.error(`[NotificationService] 🔥 - Token from different Firebase project`);
          console.error(`[NotificationService] 🔥 - Network connectivity issues`);
          console.error(`[NotificationService] 🔥 - Firebase service temporary outage`);
          break;
        case 'messaging/invalid-registration-token':
        case 'messaging/registration-token-not-registered':
          console.log(`[NotificationService] Token invalidation detected for user ${userId} - will remove`);
          break;
        default:
          console.log(`[NotificationService] Unhandled Firebase error code: ${errorCode}`);
      }
    }
  }
// Este codigo no se utiliza actualmente
  async sendNotification(userId: string, alert: Alert) {
    try {
      console.log(`[NotificationService] Starting notification send process for user: ${userId}`);
      
      // In development, only send to specific test user
      if (this.isDevelopment && userId !== DEV_USER_ID) {
        console.log(`[NotificationService] Skipping notification in development for non-test user: ${userId}`);
        return;
      }
      
      // Validate alert data
      if (!alert || !alert.id || !alert.type) {
        console.error(`[NotificationService] Invalid alert data for user ${userId}:`, alert);
        return;
      }
      
      const token = await this.getDeviceToken(userId);
      if (!token) {
        console.log(`[NotificationService] No device token found for user: ${userId} - skipping notification`);
        return;
      }

      console.log(`[NotificationService] Preparing notification message for user: ${userId}, alert: ${alert.id}`);
      console.log(`[NotificationService] Token validation for user ${userId}: ${this.isValidTokenFormat(token) ? 'VALID' : 'INVALID'}`);
      
      const message: Message = {
        notification: {
          title: alert.title || 'New Alert',
          body: alert.content || 'You have a new alert'
        },
        data: {
          alertId: alert.id,
          type: alert.type,
          createdAt: alert.createdAt ? alert.createdAt.toISOString() : new Date().toISOString()
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'alerts'
          }
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1
            }
          }
        },
        token
      };
      
      console.log(`[NotificationService] Sending Firebase message to user: ${userId}, token: ${token.substring(0, 10)}...`);
      await admin.messaging().send(message);
      console.log(`[NotificationService] Successfully sent notification to user: ${userId} for alert: ${alert.id}`);
    } catch (error) {
      console.error(`[NotificationService] Error sending notification to user ${userId}:`, error);
      
      try {
        this.logFirebaseError(error, userId);
        
        if (error instanceof Error && 'code' in error) {
          const errorCode = (error as { code: string }).code;
          
          // Only remove tokens for specific, definitive invalid token errors
          if (errorCode === 'messaging/invalid-registration-token' ||
              errorCode === 'messaging/registration-token-not-registered') {
            console.log(`[NotificationService] Removing definitively invalid token for user: ${userId}`);
            const currentToken = await this.getDeviceToken(userId);
            if (currentToken) {
              await this.removeInvalidToken(userId, currentToken);
            }
          } else if (errorCode === 'messaging/internal-error') {
            // DO NOT remove tokens for internal errors - they might be temporary issues
            console.log(`[NotificationService] Firebase internal error for user ${userId} - keeping token (might be temporary issue)`);
          }
        }
      } catch (cleanupError) {
        console.error(`[NotificationService] Error during token cleanup for user ${userId}:`, cleanupError);
      }
    }
  }

  async sendBroadcastNotification(payload: NotificationPayload) {
    try {
      console.log(`[NotificationService] Starting broadcast notification for alert: ${payload.id}`);
      
      // In development, only get the test user
      let usersWithTokens;
      if (this.isDevelopment) {
        console.log(`[NotificationService] Development mode: Only sending broadcast to test user: ${DEV_USER_ID}`);
        const testUser = await db.query.users.findFirst({
          where: eq(users.id, DEV_USER_ID),
          columns: { 
            id: true,
            deviceToken: true
          }
        });
        usersWithTokens = testUser && testUser.deviceToken ? [{
          id: testUser.id,
          deviceToken: testUser.deviceToken
        }] : [];
      } else {
        usersWithTokens = await this.getAllUsersWithTokens();
      }
      
      console.log(`[NotificationService] Found ${usersWithTokens.length} users with valid tokens for broadcast`);
      
      if (usersWithTokens.length === 0) {
        console.log(`[NotificationService] No valid device tokens found for broadcast - skipping`);
        return;
      }
      
      // Log token validation statistics
      const validTokens = usersWithTokens.filter(user => this.isValidTokenFormat(user.deviceToken));
      const invalidTokens = usersWithTokens.filter(user => !this.isValidTokenFormat(user.deviceToken));
      
      console.log(`[NotificationService] Token validation stats - Valid: ${validTokens.length}, Invalid: ${invalidTokens.length}`);
      
      if (invalidTokens.length > 0) {
        console.warn(`[NotificationService] Found ${invalidTokens.length} users with invalid token format:`);
        invalidTokens.forEach(user => {
          console.warn(`[NotificationService] User ${user.id}: ${user.deviceToken.substring(0, 20)}...`);
        });
      }
      
      // Send to each user individually
      const sendPromises = usersWithTokens.map(async (user) => {
        try {
          console.log(`[NotificationService] Sending broadcast to user: ${user.id}, token: ${user.deviceToken.substring(0, 10)}...`);
          
          const message: Message = {
            notification: {
              title: payload.title,
              body: payload.content,
            },
            data: {
              entityId: payload.id,
              type: payload.type,
              isFeatured: payload.isFeatured ? 'true' : 'false',
              image: payload.image ?? '',
              createdAt: payload.createdAt.toISOString()
            },
            android: {
              priority: 'high',
              notification: {
                channelId: 'alerts'
              }
            },
            apns: {
              payload: {
                aps: {
                  sound: 'default',
                  badge: 1
                }
              }
            },
            token: user.deviceToken
          };
          
          await admin.messaging().send(message);
          console.log(`[NotificationService] Successfully sent broadcast notification to user: ${user.id}`);
        } catch (error) {
          console.error(`[NotificationService] Error sending broadcast notification to user ${user.id}:`, error);
          
          try {
            this.logFirebaseError(error, user.id, 'broadcast');
            
            if (error instanceof Error && 'code' in error) {
              const errorCode = (error as { code: string }).code;
              
              // Only remove tokens for specific, definitive invalid token errors
              if (errorCode === 'messaging/invalid-registration-token' ||
                  errorCode === 'messaging/registration-token-not-registered') {
                console.log(`[NotificationService] Removing definitively invalid token during broadcast for user: ${user.id}`);
                await this.removeInvalidToken(user.id, user.deviceToken);
              } else if (errorCode === 'messaging/internal-error') {
                // DO NOT remove tokens for internal errors - they might be temporary issues
                console.log(`[NotificationService] Firebase internal error in broadcast for user ${user.id} - keeping token (might be temporary issue)`);
              }
            }
          } catch (cleanupError) {
            console.error(`[NotificationService] Error during broadcast token cleanup for user ${user.id}:`, cleanupError);
          }
        }
      });
      
      // Wait for all messages to be sent
      console.log(`[NotificationService] Waiting for all ${sendPromises.length} broadcast messages to complete`);
      await Promise.all(sendPromises);
      console.log(`[NotificationService] Broadcast completed successfully for alert: ${payload.id}`);
    } catch (error) {
      console.error(`[NotificationService] Error in broadcast operation for alert ${payload.id}:`, error);
    }
  }

  private async getAllUsersWithTokens(): Promise<Array<{id: string, deviceToken: string}>> {
    try {
      console.log(`[NotificationService] Fetching all users with device tokens from database`);
      const allUsers = await db.query.users.findMany({
        columns: { 
          id: true,
          deviceToken: true
        }
      });
      
      const usersWithValidTokens = allUsers.filter(user => user.deviceToken && user.deviceToken.trim() !== '') as Array<{id: string, deviceToken: string}>;
      console.log(`[NotificationService] Found ${usersWithValidTokens.length} users with valid tokens out of ${allUsers.length} total users`);
      
      return usersWithValidTokens;
    } catch (error) {
      console.error(`[NotificationService] Error fetching users with tokens:`, error);
      return [];
    }
  }

  // Este codigo no se utiliza actualmente
  async createNotification(alert: Alert, userIds: string[]) {
    try {
      console.log(`[NotificationService] Creating notifications for alert: ${alert.id}, userIds: ${userIds.length > 0 ? userIds.join(', ') : 'all users'}`);
      
      // If no specific users provided, send to all users with device tokens
      if (!userIds.length) {
        console.log(`[NotificationService] No specific users provided, sending to all users with tokens`);
        
        // In development, only get the test user
        let allUsers;
        if (this.isDevelopment) {
          console.log(`[NotificationService] Development mode: Only sending to test user: ${DEV_USER_ID}`);
          const testUser = await db.query.users.findFirst({
            where: eq(users.id, DEV_USER_ID),
            columns: { 
              id: true,
              deviceToken: true
            }
          });
          allUsers = testUser && testUser.deviceToken ? [{
            id: testUser.id,
            deviceToken: testUser.deviceToken
          }] : [];
        } else {
          allUsers = await this.getAllUsersWithTokens();
        }
        
        if (allUsers.length === 0) {
          console.log(`[NotificationService] No users with valid device tokens found - skipping notification creation`);
          return;
        }
        
        console.log(`[NotificationService] Sending notifications to ${allUsers.length} users with tokens`);
        const notificationPromises = allUsers.map(user => 
          this.sendNotification(user.id, alert)
        );
        
        await Promise.all(notificationPromises);
      } else {
        // In development, filter out non-test users
        const filteredUserIds = this.isDevelopment 
          ? userIds.filter(id => id === DEV_USER_ID)
          : userIds;
        
        if (this.isDevelopment && filteredUserIds.length < userIds.length) {
          console.log(`[NotificationService] Development mode: Filtered out ${userIds.length - filteredUserIds.length} non-test users`);
        }
        
        // Send to specified users
        console.log(`[NotificationService] Sending notifications to ${filteredUserIds.length} specified users`);
        const notificationPromises = filteredUserIds.map(userId => 
          this.sendNotification(userId, alert)
        );
        
        await Promise.all(notificationPromises);
      }
      
      console.log(`[NotificationService] All notifications successfully processed for alert: ${alert.id}`);
    } catch (error) {
      console.error(`[NotificationService] Error creating notifications for alert ${alert.id}:`, error);
    }
  }
} 