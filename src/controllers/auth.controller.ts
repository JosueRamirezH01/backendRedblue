import type { Request, Response } from 'express';
import { db } from '../config/database';
import {
  users,
  passwordResetTokens,
  emailVerificationTokens,
  pendingRegistrations,
} from '../models/schema';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { generateAccessToken, verifyRefreshToken } from '../utils/refresh-jwt';
import { RefreshTokenService } from '../services/refresh-token.service';
import { loginSchema, registerSchema, updateDeviceTokenSchema, changePasswordSchema } from '../types/auth';
import { eq, and, lt } from 'drizzle-orm';
import type { AuthRequest } from '../middleware/auth';
import { NotificationService } from '../services/notification.service';
import { emailService } from '../services/email.service';
import { randomBytes } from 'crypto';
import bcrypt from 'bcrypt';

const notificationService = new NotificationService();
const refreshTokenService = new RefreshTokenService();

export const register = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [REGISTER] Starting registration process');
    console.log('🔄 [REGISTER] Request body:', req.body);

    const validatedData = registerSchema.parse(req.body);
    console.log('✅ [REGISTER] Data validated:', {
      email: validatedData.email,
      fullName: validatedData.fullName,
    });

    // Verificar si el email ya existe en usuarios activos
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, validatedData.email),
    });
    console.log(
      '🔍 [REGISTER] Existing user check:',
      existingUser ? 'User exists' : 'User does not exist',
    );

    if (existingUser) {
      console.log('❌ [REGISTER] Email already registered');
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Verificar si ya hay un registro pendiente para este email
    const existingPendingRegistration = await db.query.pendingRegistrations.findFirst({
      where: eq(pendingRegistrations.email, validatedData.email),
    });

    if (existingPendingRegistration) {
      console.log('🔄 [REGISTER] Existing pending registration found, deleting old one');
      // Eliminar el registro pendiente anterior
      await db
        .delete(pendingRegistrations)
        .where(eq(pendingRegistrations.id, existingPendingRegistration.id));
    }

    // Generar código de verificación de email
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hora
    console.log('🔄 [REGISTER] Generated verification code:', verificationCode);

    // Guardar registro pendiente (NO crear usuario aún)
    console.log('🔄 [REGISTER] Creating pending registration...');
    const [pendingRegistration] = await db
      .insert(pendingRegistrations)
      .values({
        email: validatedData.email,
        passwordHash: await hashPassword(validatedData.password),
        fullName: validatedData.fullName,
        verificationToken: verificationCode,
        expiresAt,
      })
      .returning();
    console.log('✅ [REGISTER] Pending registration created:', {
      id: pendingRegistration.id,
      email: pendingRegistration.email,
    });

    // Enviar email de verificación
    console.log('🔄 [REGISTER] Sending verification email...');
    const emailSent = await emailService.sendEmailVerificationCode(
      pendingRegistration.email,
      verificationCode,
    );
    console.log('📧 [REGISTER] Email sent result:', emailSent);

    if (!emailSent) {
      console.log('❌ [REGISTER] Failed to send email, deleting pending registration...');
      // Si no se pudo enviar el email, eliminar el registro pendiente
      await db
        .delete(pendingRegistrations)
        .where(eq(pendingRegistrations.id, pendingRegistration.id));
      return res.status(500).json({ message: 'Error al enviar el correo de verificación' });
    }

    const response = {
      message: 'Usuario registrado exitosamente',
      requiresEmailVerification: true,
      pendingRegistrationId: pendingRegistration.id,
    };

    console.log('✅ [REGISTER] Registration successful, sending response:', response);
    res.status(201).json(response);
  } catch (error) {
    console.log('❌ [REGISTER] Registration failed with error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    console.log('🔐 [LOGIN] Request received:', { email: req.body.email });
    const validatedData = loginSchema.parse(req.body);

    // Buscar usuario
    console.log('🔍 [LOGIN] Searching user:', validatedData.email);
    const user = await db.query.users.findFirst({
      where: eq(users.email, validatedData.email),
    });

    if (!user) {
      console.log('❌ [LOGIN] User not found:', validatedData.email);
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    console.log('✅ [LOGIN] User found:', {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });

    if (!user.isActive) {
      console.log('❌ [LOGIN] User is not active:', user.email);
      return res.status(403).json({
        message:
          'Tu cuenta está pendiente de activación. Por favor contacta al administrador para que active tu cuenta y puedas acceder al sistema.',
      });
    }

    // Verificar contraseña
    console.log('🔑 [LOGIN] Verifying password...');
    const isValidPassword = await verifyPassword(validatedData.password, user.passwordHash);
    if (!isValidPassword) {
      console.log('❌ [LOGIN] Invalid password for:', user.email);
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    console.log('✅ [LOGIN] Password verified');

    // Actualizar último login
    await db.update(users).set({ lastLogin: new Date() }).where(eq(users.id, user.id));

    // Generar access token (1 hora)
    console.log('🎫 [LOGIN] Generating tokens...');
    const token = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Generar refresh token
    const deviceInfo = req.headers['user-agent'] || 'Unknown Device';
    const refreshToken = await refreshTokenService.createRefreshToken(
      user.id,
      validatedData.rememberMe,
      deviceInfo,
    );

    const result = {
      message: 'Login exitoso',
      token,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
        profilePictureUrl: user.profilePictureUrl,
      },
    };

    console.log('✅ [LOGIN] Login successful for:', user.email);
    res.json(result);
  } catch (error) {
    console.error('❌ [LOGIN] Error during login:', error);
    if (error instanceof Error) {
      console.error('❌ [LOGIN] Error message:', error.message);
      console.error('❌ [LOGIN] Error stack:', error.stack);
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const updateDeviceToken = async (req: AuthRequest, res: Response) => {
  try {
    const { deviceToken } = req.body;
    const userId = req.authUser?.userId;
    console.log('🔄 [UPDATE-DEVICE-TOKEN] User ID:', userId);

    if (!userId) {
      console.log('❌ [UPDATE-DEVICE-TOKEN] User ID not found');
      return res.status(401).json({ message: 'No autorizado' });
    }

    if (!deviceToken) {
      console.log('❌ [UPDATE-DEVICE-TOKEN] Device token not found');
      return res.status(400).json({ message: 'Token de dispositivo requerido' });
    }

    await notificationService.updateDeviceToken(userId, deviceToken);

    res.json({ message: 'Token de dispositivo actualizado' });
  } catch (error) {
    console.error('Error al actualizar token:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    console.log('🔄 [DELETE-ACCOUNT] User ID:', userId);
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    console.log('🔄 [DELETE-ACCOUNT] Deleting account for user:', userId);

    await db.delete(users).where(eq(users.id, userId));

    return res.status(200).json({ message: 'Cuenta eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar la cuenta:', error);
    return res.status(500).json({ message: 'Error al eliminar la cuenta' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    const { id: targetUserId } = req.params;

    console.log('🔄 [DELETE-USER] Admin ID:', userId, 'Role:', userRole);
    console.log('🔄 [DELETE-USER] Target User ID:', targetUserId);

    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    // Verificar que sea admin
    if (userRole !== 'admin') {
      console.log('❌ [DELETE-USER] Access denied - user is not admin');
      return res
        .status(403)
        .json({ message: 'Acceso denegado. Solo administradores pueden eliminar usuarios.' });
    }

    // Verificar que no se esté intentando eliminar a sí mismo
    if (userId === targetUserId) {
      console.log('❌ [DELETE-USER] Admin trying to delete themselves');
      return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta desde aquí.' });
    }

    // Verificar que el usuario objetivo existe
    const targetUser = await db.query.users.findFirst({
      where: eq(users.id, targetUserId),
    });

    if (!targetUser) {
      console.log('❌ [DELETE-USER] Target user not found');
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    console.log('🔄 [DELETE-USER] Deleting user:', targetUser.fullName, targetUser.email);

    // Eliminar el usuario
    await db.delete(users).where(eq(users.id, targetUserId));

    console.log('✅ [DELETE-USER] User deleted successfully');
    return res.status(200).json({
      message: `Usuario ${targetUser.fullName} eliminado exitosamente`,
    });
  } catch (error) {
    console.error('❌ [DELETE-USER] Error al eliminar usuario:', error);
    return res.status(500).json({ message: 'Error al eliminar el usuario' });
  }
};

export const getProfileInfo = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
        profilePictureUrl: user.profilePictureUrl,
      },
    });
  } catch (error) {
    console.error('Error al obtener información de perfil:', error);
    return res.status(500).json({ message: 'Error al obtener información de perfil' });
  }
};

export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    // Validación básica
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email es requerido',
      });
    }

    // Validación de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido',
      });
    }

    // Find user by email
    console.log('🔄 [REQUEST-PASSWORD-RESET] Starting password reset request');
    console.log('🔄 [REQUEST-PASSWORD-RESET] Email:', email);
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      console.log('❌ [REQUEST-PASSWORD-RESET] User not found');
      return res.status(400).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    // Generate a 6-digit reset code
    console.log('🔄 [REQUEST-PASSWORD-RESET] Generating reset code');
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

    // Save token to database
    await db.insert(passwordResetTokens).values({
      userId: user.id,
      token: resetCode,
      expiresAt,
    });

    // Send reset email
    const emailSent = await emailService.sendPasswordResetEmail(email, resetCode);
    console.log('🔄 [REQUEST-PASSWORD-RESET] Email sent:', emailSent);
    if (!emailSent) {
      console.log('❌ [REQUEST-PASSWORD-RESET] Failed to send email');
      return res.status(500).json({
        success: false,
        message: 'Error al enviar el correo',
      });
    }

    console.log('✅ [REQUEST-PASSWORD-RESET] Password reset request successful');
    return res.json({
      success: true,
      message: 'Código de recuperación enviado al correo',
    });
  } catch (error) {
    console.error('Error in requestPasswordReset handler:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    // Validación básica
    if (!token || typeof token !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Código es requerido',
      });
    }

    if (!newPassword || typeof newPassword !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Nueva contraseña es requerida',
      });
    }

    // Validación de formato
    if (token.length !== 6 || !/^\d{6}$/.test(token)) {
      return res.status(400).json({
        success: false,
        message: 'El código debe tener 6 dígitos',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres',
      });
    }

    // Find valid token
    console.log('🔄 [RESET-PASSWORD] Starting password reset');
    console.log('🔄 [RESET-PASSWORD] Token:', token);
    const resetToken = await db.query.passwordResetTokens.findFirst({
      where: and(eq(passwordResetTokens.token, token), eq(passwordResetTokens.used, false)),
    });

    if (!resetToken) {
      console.log('❌ [RESET-PASSWORD] Reset token not found');
      return res.status(400).json({
        success: false,
        message: 'Código inválido o expirado',
      });
    }

    if (new Date() > resetToken.expiresAt) {
      console.log('❌ [RESET-PASSWORD] Reset token expired');
      return res.status(400).json({
        success: false,
        message: 'Código expirado',
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log('🔄 [RESET-PASSWORD] Password hashed');

    // Update password
    await db
      .update(users)
      .set({ passwordHash: hashedPassword })
      .where(eq(users.id, resetToken.userId));
    console.log('✅ [RESET-PASSWORD] Password updated');

    // Mark token as used
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.id, resetToken.id));
    console.log('✅ [RESET-PASSWORD] Token marked as used');

    return res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente',
    });
  } catch (error) {
    console.error('Error in resetPassword handler:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { email, token } = req.body;

    // Validación básica
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email es requerido',
      });
    }

    if (!token || typeof token !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Código es requerido',
      });
    }

    // Validación de formato
    if (token.length !== 6 || !/^\d{6}$/.test(token)) {
      return res.status(400).json({
        success: false,
        message: 'El código debe tener 6 dígitos',
      });
    }

    console.log('🔄 [VERIFY-EMAIL] Starting email verification');
    console.log('🔄 [VERIFY-EMAIL] Email:', email, 'Token:', token);

    // Buscar registro pendiente por email y token
    const pendingRegistration = await db.query.pendingRegistrations.findFirst({
      where: and(
        eq(pendingRegistrations.email, email),
        eq(pendingRegistrations.verificationToken, token),
      ),
    });

    if (!pendingRegistration) {
      console.log('❌ [VERIFY-EMAIL] Pending registration not found');
      return res.status(400).json({
        success: false,
        message: 'Token de verificación inválido',
      });
    }

    if (new Date() > pendingRegistration.expiresAt) {
      console.log('❌ [VERIFY-EMAIL] Token expired');
      // Eliminar registro pendiente expirado
      await db
        .delete(pendingRegistrations)
        .where(eq(pendingRegistrations.id, pendingRegistration.id));
      return res.status(400).json({
        success: false,
        message: 'Token de verificación expirado',
      });
    }

    console.log('✅ [VERIFY-EMAIL] Valid pending registration found');

    // Verificar que no exista ya un usuario con este email (por si acaso)
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      console.log('❌ [VERIFY-EMAIL] User already exists');
      // Limpiar registro pendiente
      await db
        .delete(pendingRegistrations)
        .where(eq(pendingRegistrations.id, pendingRegistration.id));
      return res.status(400).json({
        success: false,
        message: 'El usuario ya existe',
      });
    }

    // CREAR EL USUARIO REAL AHORA
    console.log('🔄 [VERIFY-EMAIL] Creating actual user account...');
    const [newUser] = await db
      .insert(users)
      .values({
        email: pendingRegistration.email,
        passwordHash: pendingRegistration.passwordHash,
        fullName: pendingRegistration.fullName,
        role: 'user',
        isActive: false, // Usuario inactivo hasta que admin lo active
      })
      .returning();

    console.log('✅ [VERIFY-EMAIL] User account created:', {
      id: newUser.id,
      email: newUser.email,
    });

    // Eliminar registro pendiente
    await db
      .delete(pendingRegistrations)
      .where(eq(pendingRegistrations.id, pendingRegistration.id));
    console.log('✅ [VERIFY-EMAIL] Pending registration cleaned up');

    return res.json({
      success: true,
      message: 'Email verificado exitosamente. Tu cuenta ha sido creada.',
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        isActive: newUser.isActive,
      },
    });
  } catch (error) {
    console.error('Error in verifyEmail handler:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
};

export const resendEmailVerification = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    // Validación básica
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email es requerido',
      });
    }

    // Validación de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido',
      });
    }

    console.log('🔄 [RESEND-VERIFICATION] Starting resend verification');
    console.log('🔄 [RESEND-VERIFICATION] Email:', email);

    // Buscar registro pendiente por email
    const pendingRegistration = await db.query.pendingRegistrations.findFirst({
      where: eq(pendingRegistrations.email, email),
    });

    if (!pendingRegistration) {
      console.log('❌ [RESEND-VERIFICATION] Pending registration not found');
      return res.status(400).json({
        success: false,
        message: 'No se encontró un registro pendiente para este email',
      });
    }

    // Verificar si el token anterior ha expirado
    if (new Date() > pendingRegistration.expiresAt) {
      console.log('🔄 [RESEND-VERIFICATION] Previous token expired, will generate new one');
    }

    // Generar nuevo código de verificación
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hora
    console.log('🔄 [RESEND-VERIFICATION] Generated new verification code:', verificationCode);

    // Actualizar el registro pendiente con el nuevo token
    await db
      .update(pendingRegistrations)
      .set({
        verificationToken: verificationCode,
        expiresAt: expiresAt,
      })
      .where(eq(pendingRegistrations.id, pendingRegistration.id));

    console.log('✅ [RESEND-VERIFICATION] Updated pending registration with new token');

    // Enviar nuevo email de verificación
    const emailSent = await emailService.sendEmailVerificationCode(email, verificationCode);

    if (!emailSent) {
      console.log('❌ [RESEND-VERIFICATION] Failed to send email');
      return res.status(500).json({
        success: false,
        message: 'Error al enviar el correo de verificación',
      });
    }

    console.log('✅ [RESEND-VERIFICATION] Verification email resent successfully');
    return res.json({
      success: true,
      message: 'Código de verificación reenviado al correo',
    });
  } catch (error) {
    console.error('Error in resendEmailVerification handler:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
};

// Función de limpieza para registros pendientes expirados
export const cleanupExpiredPendingRegistrations = async () => {
  try {
    console.log('🧹 [CLEANUP] Starting cleanup of expired pending registrations');

    const result = await db
      .delete(pendingRegistrations)
      .where(lt(pendingRegistrations.expiresAt, new Date()));

    console.log('🧹 [CLEANUP] Cleanup completed');
  } catch (error) {
    console.error('❌ [CLEANUP] Error during cleanup:', error);
  }
};

// Ejecutar limpieza cada hora
setInterval(cleanupExpiredPendingRegistrations, 60 * 60 * 1000);

// Endpoint para renovar access token usando refresh token
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ message: 'Refresh token es requerido' });
    }

    // Verificar el refresh token
    const refreshTokenData = await refreshTokenService.verifyRefreshToken(token);
    if (!refreshTokenData) {
      return res.status(401).json({ message: 'Refresh token inválido o expirado' });
    }

    // Buscar el usuario
    const user = await db.query.users.findFirst({
      where: eq(users.id, refreshTokenData.userId),
    });

    if (!user || !user.isActive) {
      await refreshTokenService.revokeToken(token);
      return res.status(401).json({ message: 'Usuario no válido' });
    }

    // Generar nuevo access token
    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Rotar el refresh token por seguridad
    const deviceInfo = req.headers['user-agent'] || 'Unknown Device';
    const newRefreshToken = await refreshTokenService.rotateRefreshToken(
      token,
      user.id,
      true, // Asumir rememberMe true para refresh
      deviceInfo,
    );

    res.json({
      message: 'Token renovado exitosamente',
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Error refreshing token:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Endpoint para logout (revocar refresh token)
export const logout = async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken: token } = req.body;
    const userId = req.user?.id;

    if (token) {
      await refreshTokenService.revokeToken(token);
    }

    if (userId) {
      // Opcional: revocar todos los tokens del usuario
      // await refreshTokenService.revokeAllUserTokens(userId);
    }

    res.json({ message: 'Logout exitoso' });
  } catch (error) {
    console.error('Error during logout:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Endpoint para revocar todos los tokens de un usuario (útil para cambio de contraseña)
export const revokeAllTokens = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    await refreshTokenService.revokeAllUserTokens(userId);

    res.json({ message: 'Todos los tokens han sido revocados' });
  } catch (error) {
    console.error('Error revoking all tokens:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Endpoint para cambiar contraseña con contraseña actual
export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    console.log('🔐 [CHANGE-PASSWORD] Request received');
    const userId = req.authUser?.userId;

    if (!userId) {
      console.log('❌ [CHANGE-PASSWORD] User not authenticated');
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    // Validar datos de entrada
    const validationResult = changePasswordSchema.safeParse(req.body);
    if (!validationResult.success) {
      console.log('❌ [CHANGE-PASSWORD] Validation failed:', validationResult.error.errors);
      return res.status(400).json({ 
        message: 'Datos inválidos', 
        errors: validationResult.error.errors 
      });
    }

    const { currentPassword, newPassword } = validationResult.data;

    // Buscar usuario
    console.log('🔍 [CHANGE-PASSWORD] Searching user:', userId);
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      console.log('❌ [CHANGE-PASSWORD] User not found:', userId);
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    if (!user.isActive) {
      console.log('❌ [CHANGE-PASSWORD] User is not active:', user.email);
      return res.status(403).json({ message: 'Tu cuenta está inactiva' });
    }

    // Verificar contraseña actual
    console.log('🔑 [CHANGE-PASSWORD] Verifying current password...');
    const isValidCurrentPassword = await verifyPassword(currentPassword, user.passwordHash);
    if (!isValidCurrentPassword) {
      console.log('❌ [CHANGE-PASSWORD] Invalid current password for:', user.email);
      return res.status(400).json({ message: 'La contraseña actual es incorrecta' });
    }

    console.log('✅ [CHANGE-PASSWORD] Current password verified');

    // Verificar que la nueva contraseña sea diferente
    const isSamePassword = await verifyPassword(newPassword, user.passwordHash);
    if (isSamePassword) {
      console.log('❌ [CHANGE-PASSWORD] New password is the same as current');
      return res.status(400).json({ message: 'La nueva contraseña debe ser diferente a la actual' });
    }

    // Hash de la nueva contraseña
    console.log('🔄 [CHANGE-PASSWORD] Hashing new password...');
    const newPasswordHash = await hashPassword(newPassword);

    // Actualizar contraseña en la base de datos
    await db
      .update(users)
      .set({ 
        passwordHash: newPasswordHash,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));

    console.log('✅ [CHANGE-PASSWORD] Password updated successfully for user:', user.email);

    // Opcional: Revocar todos los refresh tokens existentes por seguridad
    // Esto forzará al usuario a hacer login nuevamente en todos sus dispositivos
    await refreshTokenService.revokeAllUserTokens(userId);
    console.log('🔄 [CHANGE-PASSWORD] All refresh tokens revoked for security');

    return res.json({
      success: true,
      message: 'Contraseña cambiada exitosamente. Por seguridad, deberás iniciar sesión nuevamente en todos tus dispositivos.'
    });
  } catch (error) {
    console.error('❌ [CHANGE-PASSWORD] Error changing password:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};
