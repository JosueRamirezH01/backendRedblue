import { Router } from 'express';
import { 
  createAdvert,
  getAdverts,
  getPublicAdverts,
  getFeaturedAdverts,
  getAdvertById,
  updateAdvert,
  deleteAdvert,
  getFeaturedAdvertsHome
} from '../controllers/advert.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /api/adverts:
 *   post:
 *     tags:
 *       - Anuncios
 *     summary: Crear un nuevo anuncio (Solo admin)
 *     description: Crea un nuevo anuncio en el sistema. Solo administradores pueden crear anuncios.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAdvertInput'
 *     responses:
 *       201:
 *         description: Anuncio creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 advert:
 *                   $ref: '#/components/schemas/AdvertResponse'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticate, createAdvert);

/**
 * @openapi
 * /api/adverts:
 *   get:
 *     tags:
 *       - Anuncios
 *     summary: Obtener todos los anuncios (Solo admin)
 *     description: Obtiene todos los anuncios del sistema, incluyendo públicos y privados. Solo administradores pueden acceder.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de anuncios obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 adverts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AdvertResponse'
 *                 total:
 *                   type: number
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticate, getAdverts);

/**
 * @openapi
 * /api/adverts/public:
 *   get:
 *     tags:
 *       - Anuncios
 *     summary: Obtener anuncios públicos
 *     description: Obtiene todos los anuncios marcados como públicos. No requiere autenticación.
 *     responses:
 *       200:
 *         description: Lista de anuncios públicos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 adverts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AdvertResponse'
 *                 total:
 *                   type: number
 *       500:
 *         description: Error interno del servidor
 */

router.get('/public', getPublicAdverts);

/**
 * @openapi
 * /api/adverts/{id}:
 *   get:
 *     tags:
 *       - Anuncios
 *     summary: Obtener un anuncio por ID
 *     description: Obtiene un anuncio específico por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del anuncio
 *     responses:
 *       200:
 *         description: Anuncio obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 advert:
 *                   $ref: '#/components/schemas/AdvertResponse'
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Anuncio no encontrado
 *       500:
 *         description: Error interno del servidor
 */

router.get('/featured', getFeaturedAdverts);
/**
 * @openapi
 * /api/adverts/{id}:
 *   get:
 *     tags:
 *       - Anuncios
 *     summary: Obtener un anuncio por ID
 *     description: Obtiene un anuncio específico por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del anuncio
 *     responses:
 *       200:
 *         description: Anuncio obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 advert:
 *                   $ref: '#/components/schemas/AdvertResponse'
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Anuncio no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/featured/home', getFeaturedAdvertsHome);
/**
 * @openapi
 * /api/adverts/{id}:
 *   get:
 *     tags:
 *       - Anuncios
 *     summary: Obtener un anuncio por ID
 *     description: Obtiene un anuncio específico por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del anuncio
 *     responses:
 *       200:
 *         description: Anuncio obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 advert:
 *                   $ref: '#/components/schemas/AdvertResponse'
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Anuncio no encontrado
 *       500:
 *         description: Error interno del servidor
 */

router.get('/:id', getAdvertById);

/**
 * @openapi
 * /api/adverts/{id}:
 *   put:
 *     tags:
 *       - Anuncios
 *     summary: Actualizar un anuncio (Solo admin)
 *     description: Actualiza un anuncio existente. Solo administradores pueden actualizar anuncios.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del anuncio
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateAdvertInput'
 *     responses:
 *       200:
 *         description: Anuncio actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 advert:
 *                   $ref: '#/components/schemas/AdvertResponse'
 *       400:
 *         description: Datos inválidos o ID inválido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       404:
 *         description: Anuncio no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticate, updateAdvert);

/**
 * @openapi
 * /api/adverts/{id}:
 *   delete:
 *     tags:
 *       - Anuncios
 *     summary: Eliminar un anuncio (Solo admin)
 *     description: Elimina un anuncio del sistema. Solo administradores pueden eliminar anuncios.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del anuncio
 *     responses:
 *       200:
 *         description: Anuncio eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       404:
 *         description: Anuncio no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticate, deleteAdvert);

export default router;