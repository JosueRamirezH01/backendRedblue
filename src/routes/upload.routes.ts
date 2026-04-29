import { Router } from 'express';
import { UploadController } from '../controllers/upload.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const uploadController = new UploadController();

/**
 * @swagger
 * /api/upload/info:
 *   get:
 *     summary: Obtener información sobre endpoints de upload
 *     description: Retorna información sobre los endpoints disponibles para subir archivos
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información de endpoints obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 userId:
 *                   type: string
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     profilePicture:
 *                       type: object
 *                       properties:
 *                         endpoint:
 *                           type: string
 *                         maxFileSize:
 *                           type: string
 *                         maxFileCount:
 *                           type: number
 *                         description:
 *                           type: string
 *                         acceptedTypes:
 *                           type: array
 *                           items:
 *                             type: string
 *                     imageUpload:
 *                       type: object
 *                       properties:
 *                         endpoint:
 *                           type: string
 *                         maxFileSize:
 *                           type: string
 *                         maxFileCount:
 *                           type: number
 *                         description:
 *                           type: string
 *                         acceptedTypes:
 *                           type: array
 *                           items:
 *                             type: string
 *                 usage:
 *                   type: object
 *                   properties:
 *                     method:
 *                       type: string
 *                     contentType:
 *                       type: string
 *                     headers:
 *                       type: object
 *                     formField:
 *                       type: string
 *       401:
 *         description: Usuario no autenticado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/info', authenticate, uploadController.getUploadInfo.bind(uploadController));

export default router;