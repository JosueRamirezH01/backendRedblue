import { z } from 'zod';

export const createAlertSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  type: z.enum(['info', 'buy', 'sell']),
  imageUrl: z.string().url().optional(),
  isPublic: z.boolean().default(false),
  // Nuevos campos
  pair: z.string().optional(),
  entry: z.string().optional(),
  stopLoss: z.string().optional(),
  analysis: z.string().optional(),
  parOne: z.string().optional(),
  parTwo: z.string().optional(),
  image: z.string().optional(), // Base64 image
  takeProfits: z.array(z.string()).optional(),
});

export const updateAlertSchema = createAlertSchema.partial().extend({
  status: z.enum(['active', 'archived']).optional(),
});

export const alertFiltersSchema = z.object({
  type: z.enum(['info', 'buy', 'sell', 'all']).optional(),
  status: z.enum(['active', 'archived']).optional(),
  isPublic: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

export const alertSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  type: z.string(),
  status: z.enum(['active', 'archived']),
  createdAt: z.date(),
  // Nuevos campos
  pair: z.string().optional(),
  entry: z.string().optional(),
  stopLoss: z.string().optional(),
  analysis: z.string().optional(),
  image: z.string().optional(),
  parOne: z.string().optional(),
  parTwo: z.string().optional(),
  takeProfits: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
  isPublic: z.boolean().optional(),
  createdBy: z.string().optional(),
  updatedAt: z.date().optional(),
});

export type Alert = z.infer<typeof alertSchema>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type UpdateAlertInput = z.infer<typeof updateAlertSchema>;
export type AlertFilters = z.infer<typeof alertFiltersSchema>; 
