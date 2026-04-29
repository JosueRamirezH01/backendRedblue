import type { Request, Response } from 'express';
import { db } from '../config/database';
import { adverts, users } from '../models/schema';
import { createAdvertSchema, updateAdvertSchema, advertIdSchema } from '../types/advert';
import { eq, desc } from 'drizzle-orm';
import type { AuthRequest } from '../middleware/auth';
import { AdvertService } from '../services/advert.service';

export const createAdvert = async (req: AuthRequest, res: Response) => {
  try {
    console.log('🔄 [CREATE-ADVERT] Starting advert creation');
    
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden crear anuncios.' });
    }
    
    const validatedData = createAdvertSchema.parse(req.body);
    console.log('✅ [CREATE-ADVERT] Data validated:', { title: validatedData.title });
    
    const advert = await AdvertService.create({
      ...validatedData,
      createdBy: userId,
    });
    console.log('✅ [CREATE-ADVERT] Advert created:', { id: advert.id, title: advert.title });
    
    res.status(201).json({
      message: 'Anuncio creado exitosamente',
      advert: advert,
    });
  } catch (error) {
    console.error('❌ [CREATE-ADVERT] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const getAdverts = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [GET-ADVERTS] Fetching adverts');
    
    const advertsList = await db
      .select({
        id: adverts.id,
        title: adverts.title,
        content: adverts.content,
        image: adverts.image,
        isPublic: adverts.isFeatured,
        createdBy: adverts.createdBy,
        createdAt: adverts.createdAt,
        updatedAt: adverts.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(adverts)
      .leftJoin(users, eq(adverts.createdBy, users.id))
      .orderBy(desc(adverts.createdAt));
    
    console.log('✅ [GET-ADVERTS] Found adverts:', advertsList.length);
    
    res.json({
      adverts: advertsList,
      total: advertsList.length,
    });
  } catch (error) {
    console.error('❌ [GET-ADVERTS] Error:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getPublicAdverts = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [GET-PUBLIC-ADVERTS] Fetching public adverts');
    
    const publicAdvertsList = await db
      .select({
        id: adverts.id,
        title: adverts.title,
        content: adverts.content,
        image: adverts.image,
        isFeatured: adverts.isFeatured,
        createdBy: adverts.createdBy,
        createdAt: adverts.createdAt,
        updatedAt: adverts.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(adverts)
      .leftJoin(users, eq(adverts.createdBy, users.id))
      .where(eq(adverts.isFeatured, false))
      .orderBy(desc(adverts.createdAt));
    
    console.log('✅ [GET-PUBLIC-ADVERTS] Found public adverts:', publicAdvertsList.length);
    
    res.json({
      adverts: publicAdvertsList,
      total: publicAdvertsList.length,
    });
  } catch (error) {
    console.error('❌ [GET-PUBLIC-ADVERTS] Error:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getFeaturedAdverts = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [GET-PUBLIC-ADVERTS] Fetching public adverts');
    
    const publicAdvertsList = await db
      .select({
        id: adverts.id,
        title: adverts.title,
        content: adverts.content,
        image: adverts.image,
        isFeatured: adverts.isFeatured,
        createdBy: adverts.createdBy,
        createdAt: adverts.createdAt,
        updatedAt: adverts.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(adverts)
      .leftJoin(users, eq(adverts.createdBy, users.id))
      .where(eq(adverts.isFeatured, true))
      .orderBy(desc(adverts.createdAt));
    
    console.log('✅ [GET-PUBLIC-ADVERTS] Found public adverts:', publicAdvertsList.length);
    
    res.json({
      adverts: publicAdvertsList,
      total: publicAdvertsList.length,
    });
  } catch (error) {
    console.error('❌ [GET-PUBLIC-ADVERTS] Error:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getFeaturedAdvertsHome = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [GET-PUBLIC-ADVERTS] Fetching public adverts');

    const publicAdvertsList = await db
      .select({
        id: adverts.id,
        title: adverts.title,
        content: adverts.content,
        image: adverts.image,
        isFeatured: adverts.isFeatured,
        createdBy: adverts.createdBy,
        createdAt: adverts.createdAt,
        updatedAt: adverts.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(adverts)
      .leftJoin(users, eq(adverts.createdBy, users.id))
      .where(eq(adverts.isFeatured, true))
      .orderBy(desc(adverts.createdAt)) // primero los más recientes
      .limit(3); // 🔥 solo los últimos 3

    console.log('✅ [GET-PUBLIC-ADVERTS] Found public adverts:', publicAdvertsList.length);

    res.json({
      adverts: publicAdvertsList,
      total: publicAdvertsList.length,
    });

  } catch (error) {
    console.error('❌ [GET-PUBLIC-ADVERTS] Error:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
export const getAdvertById = async (req: Request, res: Response) => {
  try {
    const { id } = advertIdSchema.parse(req.params);
    console.log('🔄 [GET-ADVERT-BY-ID] Fetching advert:', id);
    
    const advert = await db
      .select({
        id: adverts.id,
        title: adverts.title,
        content: adverts.content,
        image: adverts.image,
        isFeatured: adverts.isFeatured,
        createdBy: adverts.createdBy,
        createdAt: adverts.createdAt,
        updatedAt: adverts.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(adverts)
      .leftJoin(users, eq(adverts.createdBy, users.id))
      .where(eq(adverts.id, id))
      .limit(1);
    
    if (!advert.length) {
      console.log('❌ [GET-ADVERT-BY-ID] Advert not found:', id);
      return res.status(404).json({ message: 'Anuncio no encontrado' });
    }
    
    console.log('✅ [GET-ADVERT-BY-ID] Advert found:', advert[0].title);
    
    res.json({
      advert: advert[0],
    });
  } catch (error) {
    console.error('❌ [GET-ADVERT-BY-ID] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const updateAdvert = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = advertIdSchema.parse(req.params);
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    console.log('🔄 [UPDATE-ADVERT] Starting advert update:', id);
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden actualizar anuncios.' });
    }
    
    const validatedData = updateAdvertSchema.parse(req.body);
    
    // Verificar que el anuncio existe
    const existingAdvert = await db.query.adverts.findFirst({
      where: eq(adverts.id, id),
    });
    
    if (!existingAdvert) {
      console.log('❌ [UPDATE-ADVERT] Advert not found:', id);
      return res.status(404).json({ message: 'Anuncio no encontrado' });
    }
    
    // Preparar datos para actualizar (solo campos que se enviaron)
    const updateData: any = {
      updatedAt: new Date(),
    };
    
    if (validatedData.title !== undefined) updateData.title = validatedData.title;
    if (validatedData.content !== undefined) updateData.content = validatedData.content;
    if (validatedData.image !== undefined) updateData.image = validatedData.image;
    if (validatedData.isFeatured !== undefined) updateData.isFeatured = validatedData.isFeatured;
    
    const [updatedAdvert] = await db
      .update(adverts)
      .set(updateData)
      .where(eq(adverts.id, id))
      .returning();
    
    console.log('✅ [UPDATE-ADVERT] Advert updated:', updatedAdvert.title);
    
    res.json({
      message: 'Anuncio actualizado exitosamente',
      advert: updatedAdvert,
    });
  } catch (error) {
    console.error('❌ [UPDATE-ADVERT] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const deleteAdvert = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = advertIdSchema.parse(req.params);
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    console.log('🔄 [DELETE-ADVERT] Starting advert deletion:', id);
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden eliminar anuncios.' });
    }
    
    // Verificar que el anuncio existe
    const existingAdvert = await db.query.adverts.findFirst({
      where: eq(adverts.id, id),
    });
    
    if (!existingAdvert) {
      console.log('❌ [DELETE-ADVERT] Advert not found:', id);
      return res.status(404).json({ message: 'Anuncio no encontrado' });
    }
    
    await db.delete(adverts).where(eq(adverts.id, id));
    
    console.log('✅ [DELETE-ADVERT] Advert deleted:', existingAdvert.title);
    
    res.json({
      message: 'Anuncio eliminado exitosamente',
    });
  } catch (error) {
    console.error('❌ [DELETE-ADVERT] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};