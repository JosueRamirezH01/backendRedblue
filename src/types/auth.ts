import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     RegisterInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - fullName
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email del usuario
 *         password:
 *           type: string
 *           minLength: 6
 *           description: Contraseña del usuario
 *         fullName:
 *           type: string
 *           minLength: 3
 *           description: Nombre completo del usuario
 *     LoginInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email del usuario
 *         password:
 *           type: string
 *           description: Contraseña del usuario
 *         rememberMe:
 *           type: boolean
 *           description: Mantener sesión activa por más tiempo
 *           default: false
 *     AuthResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Mensaje de respuesta
 *         token:
 *           type: string
 *           description: JWT access token
 *         refreshToken:
 *           type: string
 *           description: Refresh token para renovar sesión
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             email:
 *               type: string
 *               format: email
 *             fullName:
 *               type: string
 *             role:
 *               type: string
 *               enum: [admin, user, publisher]
 *     UpdateDeviceTokenInput:
 *       type: object
 *       required:
 *         - deviceToken
 *       properties:
 *         deviceToken:
 *           type: string
 *           description: Token del dispositivo para notificaciones push
 *     ChangePasswordInput:
 *       type: object
 *       required:
 *         - currentPassword
 *         - newPassword
 *       properties:
 *         currentPassword:
 *           type: string
 *           description: Contraseña actual del usuario
 *         newPassword:
 *           type: string
 *           minLength: 6
 *           description: Nueva contraseña del usuario
 */

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  fullName: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
  rememberMe: z.boolean().optional().default(false),
});

export const updateDeviceTokenSchema = z.object({
  deviceToken: z.string().min(1, 'El device token es requerido'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'La contraseña actual es requerida'),
  newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateDeviceTokenInput = z.infer<typeof updateDeviceTokenSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user' | 'publisher';
}