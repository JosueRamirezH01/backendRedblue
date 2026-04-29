import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateNewsInput:
 *       type: object
 *       required:
 *         - author
 *         - title
 *         - publishedAt
 *         - content
 *       properties:
 *         author:
 *           type: string
 *           maxLength: 255
 *           description: Autor de la noticia
 *         title:
 *           type: string
 *           maxLength: 255
 *           description: Título de la noticia
 *         publishedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de publicación
 *         content:
 *           type: string
 *           description: Contenido de la noticia
 *         newsUrl:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *           description: URL de la noticia original
 *         image:
 *           type: string
 *           nullable: true
 *           description: Imagen en formato base64 o null
 *         language:
 *           type: string
 *           enum: [es, en]
 *           default: es
 *           description: Idioma de la noticia
 *     UpdateNewsInput:
 *       type: object
 *       properties:
 *         author:
 *           type: string
 *           maxLength: 255
 *           description: Autor de la noticia
 *         title:
 *           type: string
 *           maxLength: 255
 *           description: Título de la noticia
 *         publishedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora de publicación
 *         content:
 *           type: string
 *           description: Contenido de la noticia
 *         newsUrl:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *           description: URL de la noticia original
 *         image:
 *           type: string
 *           nullable: true
 *           description: Imagen en formato base64 o null
 *         language:
 *           type: string
 *           enum: [es, en]
 *           description: Idioma de la noticia
 *     NewsResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         author:
 *           type: string
 *         title:
 *           type: string
 *         publishedAt:
 *           type: string
 *           format: date-time
 *         content:
 *           type: string
 *         newsUrl:
 *           type: string
 *           nullable: true
 *         image:
 *           type: string
 *           nullable: true
 *         language:
 *           type: string
 *           enum: [es, en]
 *         createdBy:
 *           type: string
 *           format: uuid
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         creator:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               format: uuid
 *             fullName:
 *               type: string
 *             email:
 *               type: string
 *               format: email
 */

// Base64 image validation - optional but if provided must be valid base64
const base64ImageSchema = z.string().refine(
  (value) => {
    if (!value) return true; // Allow empty string
    // Check if it's a valid base64 string (basic validation)
    const base64Regex = /^data:image\/(jpeg|jpg|png|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
    return base64Regex.test(value);
  },
  {
    message: 'La imagen debe ser un string base64 válido con formato data:image/[tipo];base64,[datos]'
  }
);

// URL validation
const urlSchema = z.string().url('La URL debe ser válida').optional().nullable();

export const createNewsSchema = z.object({
  author: z.string()
    .min(1, 'El autor es requerido')
    .max(255, 'El autor no puede exceder 255 caracteres'),
  title: z.string()
    .min(1, 'El título es requerido')
    .max(255, 'El título no puede exceder 255 caracteres'),
  publishedAt: z.string()
    .datetime('La fecha debe ser un datetime válido en formato ISO')
    .transform((str) => new Date(str)),
  content: z.string()
    .optional(),
  newsUrl: z.union([
    z.string().url('La URL debe ser válida'),
    z.string().nullable(),
    z.literal('')
  ]).optional().nullable(),
  image: z.union([
    z.string().nullable(),
    base64ImageSchema,
    z.literal('')
  ]).optional().nullable(),
  language: z.enum(['es', 'en']).optional().default('es'),
  category: z.enum(['forex', 'tech', 'crypto', 'mercados', 'materias']),
});

export const updateNewsSchema = z.object({
  author: z.string()
    .min(1, 'El autor es requerido')
    .max(255, 'El autor no puede exceder 255 caracteres')
    .optional(),
  title: z.string()
    .min(1, 'El título es requerido')
    .max(255, 'El título no puede exceder 255 caracteres')
    .optional(),
  publishedAt: z.string()
    .datetime('La fecha debe ser un datetime válido en formato ISO')
    .transform((str) => new Date(str))
    .optional(),
  content: z.string()
    .min(1, 'El contenido es requerido')
    .optional(),
  newsUrl: z.union([
    z.string().url('La URL debe ser válida'),
    z.string().nullable(),
    z.literal('')
  ]).optional().nullable(),
  image: z.union([
    z.string().nullable(),
    base64ImageSchema,
    z.literal('')
  ]).optional().nullable(),
  language: z.enum(['es', 'en']).optional(),
  category: z.enum(['forex', 'tech', 'crypto', 'mercados', 'materias']),

});

export const newsIdSchema = z.object({
  id: z.string().uuid('ID de noticia inválido'),
});

export const newsQuerySchema = z.object({
  language: z.enum(['es', 'en']).optional(),
  author: z.string().optional(),
  limit: z.string().transform((val) => parseInt(val, 10)).optional(),
  offset: z.string().transform((val) => parseInt(val, 10)).optional(),
});

export type CreateNewsInput = z.infer<typeof createNewsSchema>;
export type UpdateNewsInput = z.infer<typeof updateNewsSchema>;
export type NewsIdParams = z.infer<typeof newsIdSchema>;
export type NewsQueryParams = z.infer<typeof newsQuerySchema>;

export interface NewsWithCreator {
  id: string;
  author: string;
  title: string;
  publishedAt: Date;
  content: string;
  newsUrl: string | null;
  image: string | null;
  language: 'es' | 'en';
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  creator: {
    id: string;
    fullName: string;
    email: string;
  };
}
