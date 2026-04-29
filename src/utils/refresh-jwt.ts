import jwt from 'jsonwebtoken';
import crypto from 'crypto';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-12345';
const JWT_REFRESH_EXPIRES_IN = '30d'; // 30 días para refresh token
const JWT_ACCESS_EXPIRES_IN = '72h'; // 1 hora para access token (más seguro)

export const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', { 
    expiresIn: JWT_ACCESS_EXPIRES_IN 
  });
};

export const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { 
    expiresIn: JWT_REFRESH_EXPIRES_IN 
  });
};

export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_REFRESH_SECRET) as JWTPayload;
};

export const generateSecureToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const getRefreshTokenExpiration = (rememberMe: boolean = false): Date => {
  const days = rememberMe ? 30 : 7; // 30 días si "recordar sesión", 7 días normal
  return new Date(Date.now() + (days * 24 * 60 * 60 * 1000));
};