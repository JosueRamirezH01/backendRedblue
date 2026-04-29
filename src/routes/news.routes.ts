import { Router } from 'express';
import { 
  createNews,
  getAllNews,
  getNewsByLanguage,
  getNewsById,
  getNewsByCategory,
  updateNews,
  deleteNews
} from '../controllers/news.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @openapi
 * /api/news:
 *   post:
 *     tags:
 *       - Noticias
 *     summary: Crear una nueva noticia (Solo admin)
 *     description: Crea una nueva noticia en el sistema. Solo administradores pueden crear noticias.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateNewsInput'
 *     responses:
 *       201:
 *         description: Noticia creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 news:
 *                   $ref: '#/components/schemas/NewsResponse'
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticate, createNews);

/**
 * @openapi
 * /api/news:
 *   get:
 *     tags:
 *       - Noticias
 *     summary: Obtener todas las noticias
 *     description: Obtiene todas las noticias del sistema con filtros opcionales
 *     parameters:
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [es, en]
 *         description: Filtrar por idioma
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filtrar por autor (búsqueda parcial)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Número máximo de resultados
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Número de resultados a omitir
 *     responses:
 *       200:
 *         description: Lista de noticias obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 news:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/NewsResponse'
 *                 total:
 *                   type: number
 *                 filters:
 *                   type: object
 *       400:
 *         description: Parámetros de consulta inválidos
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', getAllNews);

/**
 * @openapi
 * /api/news/language/{language}:
 *   get:
 *     tags:
 *       - Noticias
 *     summary: Obtener noticias por idioma
 *     description: Obtiene todas las noticias de un idioma específico
 *     parameters:
 *       - in: path
 *         name: language
 *         required: true
 *         schema:
 *           type: string
 *           enum: [es, en]
 *         description: Idioma de las noticias
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filtrar por autor (búsqueda parcial)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Número máximo de resultados
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Número de resultados a omitir
 *     responses:
 *       200:
 *         description: Lista de noticias por idioma obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 news:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/NewsResponse'
 *                 total:
 *                   type: number
 *                 language:
 *                   type: string
 *                 filters:
 *                   type: object
 *       400:
 *         description: Idioma inválido o parámetros incorrectos
 *       500:
 *         description: Error interno del servidor
 */
router.get('/language/:language', getNewsByLanguage);

/**
 * @openapi
 * /api/news/{id}:
 *   get:
 *     tags:
 *       - Noticias
 *     summary: Obtener una noticia por ID
 *     description: Obtiene una noticia específica por su ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la noticia
 *     responses:
 *       200:
 *         description: Noticia obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 news:
 *                   $ref: '#/components/schemas/NewsResponse'
 *       400:
 *         description: ID inválido
 *       404:
 *         description: Noticia no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', getNewsById);



/**
 * @openapi
 * /api/news/category/{category}:
 *   get:
 *     tags:
 *       - Noticias
 *     summary: Listar noticias por categoría
 *     description: Retorna todas las noticias que pertenecen a la categoría indicada
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: [forex, tech, crypto, mercados, materias]
 *         description: Categoría de la noticia
 *     responses:
 *       200:
 *         description: Noticias obtenidas correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 3
 *                 news:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/NewsResponse'
 *       400:
 *         description: Parámetro inválido
 *       404:
 *         description: No se encontraron noticias en la categoría indicada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/category/:category', getNewsByCategory);

/**
 * @openapi
 * /api/news/{id}:
 *   put:
 *     tags:
 *       - Noticias
 *     summary: Actualizar una noticia (Solo admin)
 *     description: Actualiza una noticia existente. Solo administradores pueden actualizar noticias.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la noticia
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateNewsInput'
 *     responses:
 *       200:
 *         description: Noticia actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 news:
 *                   $ref: '#/components/schemas/NewsResponse'
 *       400:
 *         description: Datos inválidos o ID inválido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado - Solo administradores
 *       404:
 *         description: Noticia no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticate, updateNews);

/**
 * @openapi
 * /api/news/{id}:
 *   delete:
 *     tags:
 *       - Noticias
 *     summary: Eliminar una noticia (Solo admin)
 *     description: Elimina una noticia del sistema. Solo administradores pueden eliminar noticias.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID de la noticia
 *     responses:
 *       200:
 *         description: Noticia eliminada exitosamente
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
 *         description: Noticia no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticate, deleteNews);

export default router;