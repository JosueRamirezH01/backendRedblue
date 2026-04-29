import { Router } from 'express';
import { AlertController } from '../controllers/alert.controller';
import { requireRole, authenticate } from '../middleware/auth';

const router = Router();
const alertController = new AlertController();

/**
 * @openapi
 * components:
 *   schemas:
 *     Alert:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *         content:
 *           type: string
 *         pair:
 *           type: string
 *           description: Par de divisas (ej. EUR/USD)
 *         entry:
 *           type: string
 *           description: Precio de entrada
 *         stopLoss:
 *           type: string
 *           description: Precio de stop loss
 *         analysis:
 *           type: string
 *           description: Análisis técnico
 *         image:
 *           type: string
 *           description: Imagen en formato base64
 *         takeProfits:
 *           type: array
 *           items:
 *             type: string
 *           description: Lista de precios de take profit
 *         type:
 *           type: string
 *           enum: [info, buy, sell]
 *         imageUrl:
 *           type: string
 *           format: uri
 *         status:
 *           type: string
 *           enum: [active, archived]
 *         isPublic:
 *           type: boolean
 *         createdBy:
 *           type: string
 *           format: uuid
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateAlertInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *         - type
 *       properties:
 *         title:
 *           type: string
 *           minLength: 3
 *         content:
 *           type: string
 *           minLength: 10
 *         pair:
 *           type: string
 *         entry:
 *           type: string
 *         stopLoss:
 *           type: string
 *         analysis:
 *           type: string
 *         image:
 *           type: string
 *         takeProfits:
 *           type: array
 *           items:
 *             type: string
 *         type:
 *           type: string
 *           enum: [info, buy, sell]
 *         imageUrl:
 *           type: string
 *           format: uri
 *         isPublic:
 *           type: boolean
 *           default: false
 */

/**
 * @openapi
 * /api/alerts:
 *   get:
 *     tags:
 *       - Alertas
 *     summary: Obtener lista de alertas
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [info, buy, sell, all]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, archived]
 *       - in: query
 *         name: isPublic
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Lista de alertas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Alert'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 */
router.get('/', alertController.getAlerts);

/**
 * @openapi
 * /api/alerts/{id}:
 *   get:
 *     tags:
 *       - Alertas
 *     summary: Obtener una alerta por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Alerta encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Alert'
 *       404:
 *         description: Alerta no encontrada
 */
router.get('/:id', alertController.getAlert);

/**
 * @openapi
 * /api/alerts:
 *   post:
 *     tags:
 *       - Alertas
 *     summary: Crear nueva alerta
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAlertInput'
 *     responses:
 *       201:
 *         description: Alerta creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 alert:
 *                   $ref: '#/components/schemas/Alert'
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.post('/', [authenticate, requireRole(['admin', 'publisher'])], alertController.createAlert);

/**
 * @openapi
 * /api/alerts/{id}:
 *   put:
 *     tags:
 *       - Alertas
 *     summary: Actualizar alerta
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAlertInput'
 *     responses:
 *       200:
 *         description: Alerta actualizada exitosamente
 *       404:
 *         description: Alerta no encontrada
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Permisos insuficientes
 */
router.put(
  '/:id',
  [authenticate, requireRole(['admin', 'publisher'])],
  alertController.updateAlert,
);

/**
 * @openapi
 * /api/alerts/{id}/status:
 *   patch:
 *     tags:
 *       - Alertas
 *     summary: Actualizar estado de alerta
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, archived]
 *     responses:
 *       200:
 *         description: Estado actualizado exitosamente
 *       404:
 *         description: Alerta no encontrada
 *       401:
 *         description: No autorizado
 */
router.patch(
  '/:id/status',
  [authenticate, requireRole(['admin', 'publisher'])],
  alertController.updateAlertStatus,
);

/**
 * @openapi
 * /api/alerts/{id}:
 *   delete:
 *     tags:
 *       - Alertas
 *     summary: Eliminar alerta
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Alerta eliminada exitosamente
 *       404:
 *         description: Alerta no encontrada
 *       401:
 *         description: No autorizado
 */
router.delete(
  '/:id',
  [authenticate, requireRole(['admin', 'publisher'])],
  alertController.deleteAlert,
);

export default router;
