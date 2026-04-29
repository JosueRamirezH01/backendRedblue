import { db } from '../config/database';
import { refreshTokens } from '../models/schema';
import { eq, and, lt } from 'drizzle-orm';
import { generateSecureToken, getRefreshTokenExpiration } from '../utils/refresh-jwt';

export interface RefreshTokenData {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  isRevoked: boolean;
  deviceInfo?: string;
}

export class RefreshTokenService {
  async createRefreshToken(
    userId: string, 
    rememberMe: boolean = false, 
    deviceInfo?: string
  ): Promise<string> {
    // Limpiar tokens expirados del usuario
    await this.cleanExpiredTokens(userId);
    
    // Limitar número de tokens activos por usuario (máximo 5 dispositivos)
    await this.limitActiveTokens(userId, 5);
    
    const token = generateSecureToken();
    const expiresAt = getRefreshTokenExpiration(rememberMe);
    
    await db.insert(refreshTokens).values({
      userId,
      token,
      expiresAt,
      deviceInfo,
    });
    
    return token;
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenData | null> {
    const [refreshToken] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.token, token),
          eq(refreshTokens.isRevoked, false)
        )
      )
      .limit(1);

    if (!refreshToken) {
      return null;
    }

    // Verificar si no ha expirado
    if (new Date() > refreshToken.expiresAt) {
      // Token expirado, marcarlo como revocado
      await this.revokeToken(token);
      return null;
    }

    return {
      id: refreshToken.id,
      userId: refreshToken.userId,
      token: refreshToken.token,
      expiresAt: refreshToken.expiresAt,
      isRevoked: refreshToken.isRevoked,
      deviceInfo: refreshToken.deviceInfo || undefined,
    };
  }

  async revokeToken(token: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(eq(refreshTokens.token, token));
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(eq(refreshTokens.userId, userId));
  }

  async rotateRefreshToken(
    oldToken: string, 
    userId: string, 
    rememberMe: boolean = false,
    deviceInfo?: string
  ): Promise<string> {
    // Revocar el token anterior
    await this.revokeToken(oldToken);
    
    // Crear un nuevo token
    return await this.createRefreshToken(userId, rememberMe, deviceInfo);
  }

  private async cleanExpiredTokens(userId: string): Promise<void> {
    await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(
        and(
          eq(refreshTokens.userId, userId),
          lt(refreshTokens.expiresAt, new Date())
        )
      );
  }

  private async limitActiveTokens(userId: string, maxTokens: number): Promise<void> {
    const activeTokens = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.isRevoked, false)
        )
      )
      .orderBy(refreshTokens.createdAt);

    if (activeTokens.length >= maxTokens) {
      // Revocar los tokens más antiguos
      const tokensToRevoke = activeTokens.slice(0, activeTokens.length - maxTokens + 1);
      
      for (const token of tokensToRevoke) {
        await this.revokeToken(token.token);
      }
    }
  }

  async getActiveTokenCount(userId: string): Promise<number> {
    const result = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.isRevoked, false)
        )
      );
    
    return result.length;
  }
}