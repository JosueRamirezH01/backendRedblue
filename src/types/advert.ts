import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateAdvertInput:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         title:
 *           type: string
 *           maxLength: 255
 *           description: Título del anuncio
 *         content:
 *           type: string
 *           description: Contenido del anuncio
 *         image:
 *           type: string
 *           nullable: true
 *           description: Imagen en formato base64 o null
 *         isPublic:
 *           type: boolean
 *           default: true
 *           description: Si el anuncio es público o no
 *     UpdateAdvertInput:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           maxLength: 255
 *           description: Título del anuncio
 *         content:
 *           type: string
 *           description: Contenido del anuncio
 *         image:
 *           type: string
 *           nullable: true
 *           description: Imagen en formato base64 o null
 *         isPublic:
 *           type: boolean
 *           description: Si el anuncio es público o no
 *     AdvertResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *         content:
 *           type: string
 *         image:
 *           type: string
 *           nullable: true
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

export const createAdvertSchema = z.object({
  title: z.string()
    .min(1, 'El título es requerido')
    .max(255, 'El título no puede exceder 255 caracteres'),
  content: z.string()
    .min(1, 'El contenido es requerido'),
  image: z.union([
    z.string().nullable(),
    base64ImageSchema,
    z.literal('')
  ]).optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
});

export const updateAdvertSchema = z.object({
  title: z.string()
    .min(1, 'El título es requerido')
    .max(255, 'El título no puede exceder 255 caracteres')
    .optional(),
  content: z.string()
    .min(1, 'El contenido es requerido')
    .optional(),
  image: z.union([
    z.string().nullable(),
    base64ImageSchema,
    z.literal('')
  ]).optional().nullable(),
  isFeatured: z.boolean().optional(),
});

export const advertIdSchema = z.object({
  id: z.string().uuid('ID de anuncio inválido'),
});

export type CreateAdvertInput = z.infer<typeof createAdvertSchema>;
export type UpdateAdvertInput = z.infer<typeof updateAdvertSchema>;
export type AdvertIdParams = z.infer<typeof advertIdSchema>;

export interface AdvertWithCreator {
  id: string;
  title: string;
  content: string;
  image: string | null;
  isFeatured: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  creator: {
    id: string;
    fullName: string;
    email: string;
  };
}