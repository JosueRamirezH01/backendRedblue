import { Router } from 'express';
import { 
  login, 
  register, 
  updateDeviceToken, 
  deleteAccount, 
  deleteUser,
  getProfileInfo,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
  resendEmailVerification,
  refreshToken,
  logout,
  revokeAllTokens,
  changePassword
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Registrar un nuevo usuario
 *     description: Crea una nueva cuenta de usuario en el sistema
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Datos inválidos o email ya registrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/register', register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Iniciar sesión
 *     description: Autentica un usuario y devuelve un token JWT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Credenciales inválidas
 *       500:
 *         description: Error interno del servidor
 */
router.post('/login', login);

/**
 * @openapi
 * /api/auth/device-token:
 *   put:
 *     tags:
 *       - Autenticación
 *     summary: Actualizar device token
 *     description: Actualiza el token del dispositivo para notificaciones push
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDeviceTokenInput'
 *     responses:
 *       200:
 *         description: Device token actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       format: email
 *                     fullName:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [admin, user]
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/device-token', authenticate, updateDeviceToken);

/**
 * @openapi
 * /api/auth/delete-account:
 *   delete:
 *     tags:
 *       - Autenticación
 *     summary: Eliminar cuenta
 *     description: Elimina permanentemente la cuenta del usuario
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cuenta eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/delete-account', authenticate, deleteAccount);

/**
 * @openapi
 * /api/auth/users/{id}:
 *   delete:
 *     tags:
 *       - Autenticación
 *     summary: Eliminar usuario (Solo admin)
 *     description: Permite a un administrador eliminar cualquier usuario específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del usuario a eliminar
 *     responses:
 *       200:
 *         description: Usuario eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: No puedes eliminar tu propia cuenta
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/users/:id', authenticate, deleteUser);

/**
 * @openapi
 * /api/auth/profile:
 *   get:
 *     tags:
 *       - Autenticación
 *     summary: Obtener información de perfil
 *     description: Obtiene la información del perfil del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información de perfil obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       format: email
 *                     fullName:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [admin, user]
 *                     isActive:
 *                       type: boolean
 *                     profilePictureUrl:
 *                       type: string
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/profile', authenticate, getProfileInfo);

/**
 * @openapi
 * /api/auth/request-reset:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Solicitar recuperación de contraseña
 *     description: Envía un código de 6 dígitos al email para recuperar la contraseña
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *             required:
 *               - email
 *     responses:
 *       200:
 *         description: Código de recuperación enviado exitosamente
 *       400:
 *         description: Email inválido o usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/request-reset', requestPasswordReset);

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Restablecer contraseña
 *     description: Restablece la contraseña usando el código de 6 dígitos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *             required:
 *               - token
 *               - newPassword
 *     responses:
 *       200:
 *         description: Contraseña actualizada exitosamente
 *       400:
 *         description: Código inválido o contraseña muy corta
 *       500:
 *         description: Error interno del servidor
 */
router.post('/reset-password', resetPassword);

/**
 * @openapi
 * /api/auth/verify-email:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Verificar correo electrónico
 *     description: Verifica el correo electrónico usando el código de 6 dígitos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               token:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *             required:
 *               - email
 *               - token
 *     responses:
 *       200:
 *         description: Email verificado exitosamente
 *       400:
 *         description: Código inválido o usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/verify-email', verifyEmail);

/**
 * @openapi
 * /api/auth/resend-verification:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Reenviar código de verificación
 *     description: Reenvía el código de verificación de email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *             required:
 *               - email
 *     responses:
 *       200:
 *         description: Código de verificación reenviado exitosamente
 *       400:
 *         description: Email inválido o usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/resend-verification', resendEmailVerification);

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Renovar access token
 *     description: Renueva el access token usando un refresh token válido
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token válido
 *             required:
 *               - refreshToken
 *     responses:
 *       200:
 *         description: Token renovado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                   description: Nuevo access token
 *                 refreshToken:
 *                   type: string
 *                   description: Nuevo refresh token
 *       400:
 *         description: Refresh token requerido
 *       401:
 *         description: Refresh token inválido o expirado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/refresh', refreshToken);

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cerrar sesión
 *     description: Cierra la sesión del usuario y revoca el refresh token
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token a revocar
 *     responses:
 *       200:
 *         description: Logout exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       500:
 *         description: Error interno del servidor
 */
router.post('/logout', authenticate, logout);

/**
 * @openapi
 * /api/auth/revoke-all:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Revocar todos los tokens
 *     description: Revoca todos los refresh tokens del usuario (útil para cambio de contraseña)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Todos los tokens han sido revocados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/revoke-all', authenticate, revokeAllTokens);

/**
 * @openapi
 * /api/auth/change-password:
 *   post:
 *     tags:
 *       - Autenticación
 *     summary: Cambiar contraseña
 *     description: Permite al usuario cambiar su contraseña proporcionando la contraseña actual
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordInput'
 *     responses:
 *       200:
 *         description: Contraseña cambiada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Datos inválidos o contraseña actual incorrecta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Usuario no autenticado
 *       403:
 *         description: Cuenta inactiva
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/change-password', authenticate, changePassword);

export default router; 