import type { Request, Response } from 'express';
import { db } from '../config/database';
import { news, users } from '../models/schema';
import { createNewsSchema, updateNewsSchema, newsIdSchema, newsQuerySchema } from '../types/news';
import { eq, desc, and, ilike } from 'drizzle-orm';
import type { AuthRequest } from '../middleware/auth';

export const createNews = async (req: AuthRequest, res: Response) => {
  try {
    console.log('🔄 [CREATE-NEWS] Starting news creation');
    
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden crear noticias.' });
    }
    
    const validatedData = createNewsSchema.parse(req.body);
    console.log(' [CREATE-NEWS] Data validated:', { title: validatedData.title, author: validatedData.author });
    
    const [newNews] = await db.insert(news).values({
      author: validatedData.author,
      title: validatedData.title,
      publishedAt: validatedData.publishedAt,
      content: validatedData.content,
      newsUrl: validatedData.newsUrl || null,
      image: validatedData.image || null,
      language: validatedData.language ?? 'es',
      category: validatedData.category,
      createdBy: userId,
    }).returning();
    
    console.log(' [CREATE-NEWS] News created:', { id: newNews.id, title: newNews.title });
    
    res.status(201).json({
      message: 'Noticia creada exitosamente',
      news: newNews,
    });
  } catch (error) {
    console.error('❌ [CREATE-NEWS] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const getAllNews = async (req: Request, res: Response) => {
  try {
    console.log('🔄 [GET-ALL-NEWS] Fetching all news');
    
    const query = newsQuerySchema.parse(req.query);
    
    // Calcular fecha límite ( X días atrás desde ahora)
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    let whereConditions: any[] = [];
    
    if (query.language) {
      whereConditions.push(eq(news.language, query.language));
    }
    
    if (query.author) {
      whereConditions.push(ilike(news.author, `%${query.author}%`));
    }
    
    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;
    
    const newsList = await db
      .select({
        id: news.id,
        author: news.author,
        title: news.title,
        category: news.category,
        publishedAt: news.publishedAt,
        content: news.content,
        newsUrl: news.newsUrl,
        image: news.image,
        language: news.language,
        createdBy: news.createdBy,
        createdAt: news.createdAt,
        updatedAt: news.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(news)
      .leftJoin(users, eq(news.createdBy, users.id))
      .where(whereClause)
      .orderBy(desc(news.publishedAt))
      .limit(query.limit || 50)
      .offset(query.offset || 0);
    
    // Filtrar noticias de los últimos 2 días y eliminar duplicados por título
    const seenTitles = new Set<string>();
    const filteredNews = newsList.filter(item => {
      const publishedDate = new Date(item.publishedAt);
      const isRecent = publishedDate >= twoDaysAgo;
      const isDuplicate = seenTitles.has(item.title);
      
      if (isRecent && !isDuplicate) {
        seenTitles.add(item.title);
        return true;
      }
      return false;
    });
    
    console.log('✅ [GET-ALL-NEWS] Found news:', filteredNews.length, '(filtered from', newsList.length, ')');
    
    res.json({
      news: filteredNews,
      total: filteredNews.length,
      filters: {
        language: query.language,
        author: query.author,
        limit: query.limit || 50,
        offset: query.offset || 0,
        maxDaysOld: 2,
      }
    });
  } catch (error) {
    console.error('❌ [GET-ALL-NEWS] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const getNewsByLanguage = async (req: Request, res: Response) => {
  try {
    const { language } = req.params;
    console.log('🔄 [GET-NEWS-BY-LANGUAGE] Fetching news for language:', language);
    
    if (!['es', 'en'].includes(language)) {
      return res.status(400).json({ message: 'Idioma inválido. Use "es" o "en"' });
    }
    
    const query = newsQuerySchema.parse(req.query);
    
    let whereConditions: any[] = [eq(news.language, language as 'es' | 'en')];
    
    if (query.author) {
      whereConditions.push(ilike(news.author, `%${query.author}%`));
    }
    
    const newsList = await db
      .select({
        id: news.id,
        author: news.author,
        title: news.title,
        publishedAt: news.publishedAt,
        content: news.content,
        newsUrl: news.newsUrl,
        image: news.image,
        language: news.language,
        createdBy: news.createdBy,
        createdAt: news.createdAt,
        updatedAt: news.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(news)
      .leftJoin(users, eq(news.createdBy, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(news.publishedAt))
      .limit(query.limit || 50)
      .offset(query.offset || 0);
    
    console.log('✅ [GET-NEWS-BY-LANGUAGE] Found news:', newsList.length);
    
    res.json({
      news: newsList,
      total: newsList.length,
      language: language,
      filters: {
        author: query.author,
        limit: query.limit || 50,
        offset: query.offset || 0,
      }
    });
  } catch (error) {
    console.error('❌ [GET-NEWS-BY-LANGUAGE] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const getNewsById = async (req: Request, res: Response) => {
  try {
    const { id } = newsIdSchema.parse(req.params);
    console.log('🔄 [GET-NEWS-BY-ID] Fetching news:', id);
    
    const newsItem = await db
      .select({
        id: news.id,
        author: news.author,
        title: news.title,
        publishedAt: news.publishedAt,
        content: news.content,
        newsUrl: news.newsUrl,
        image: news.image,
        language: news.language,
        createdBy: news.createdBy,
        createdAt: news.createdAt,
        updatedAt: news.updatedAt,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(news)
      .leftJoin(users, eq(news.createdBy, users.id))
      .where(eq(news.id, id))
      .limit(1);
    
    if (!newsItem.length) {
      console.log('❌ [GET-NEWS-BY-ID] News not found:', id);
      return res.status(404).json({ message: 'Noticia no encontrada' });
    }
    
    console.log('✅ [GET-NEWS-BY-ID] News found:', newsItem[0].title);
    
    res.json({
      news: newsItem[0],
    });
  } catch (error) {
    console.error('❌ [GET-NEWS-BY-ID] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

import { z } from "zod";

const NewsCategorySchema = z.enum( ['forex', 'tech', 'crypto', 'mercados', 'materias']);

export const getNewsByCategory = async (req: Request, res: Response) => {
  try {
    const parsed = NewsCategorySchema.safeParse(req.params.category);
    console.log("🔄 [GET-NEWS-BY-CATEGORY] Fetching news for category:", req.params.category);

    if (!parsed.success) {
      return res.status(400).json({ message: "Categoría inválida" });
    }

    const category = parsed.data;

    console.log("🔎 [GET-NEWS-BY-CATEGORY] Category:", category);

    // Calcular fecha límite (2 días atrás desde ahora)
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    const newsList = await db
      .select({
        id: news.id,
        author: news.author,
        title: news.title,
        publishedAt: news.publishedAt,
        content: news.content,
        newsUrl: news.newsUrl,
        image: news.image,
        language: news.language,
        createdBy: news.createdBy,
        createdAt: news.createdAt,
        updatedAt: news.updatedAt,
        category: news.category,
        creator: {
          id: users.id,
          fullName: users.fullName,
          email: users.email,
        },
      })
      .from(news)
      .leftJoin(users, eq(news.createdBy, users.id))
      .where(eq(news.category, category))
      .orderBy(desc(news.publishedAt));

    // Filtrar noticias de los últimos 2 días y eliminar duplicados por título
    const seenTitles = new Set<string>();
    const filteredNews = newsList.filter(item => {
      const publishedDate = new Date(item.publishedAt);
      const isRecent = publishedDate >= twoDaysAgo;
      const isDuplicate = seenTitles.has(item.title);
      
      if (isRecent && !isDuplicate) {
        seenTitles.add(item.title);
        return true;
      }
      return false;
    });

    console.log('✅ [GET-NEWS-BY-CATEGORY] Found news:', filteredNews.length, '(filtered from', newsList.length, ')');

    return res.json({
      total: filteredNews.length,
      news: filteredNews,
    });

  } catch (error) {
    console.error("❌ [GET-NEWS-BY-CATEGORY] Error:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

export const updateNews = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = newsIdSchema.parse(req.params);
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    console.log('🔄 [UPDATE-NEWS] Starting news update:', id);
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden actualizar noticias.' });
    }
    
    const validatedData = updateNewsSchema.parse(req.body);
    
    // Verificar que la noticia existe
    const existingNews = await db.query.news.findFirst({
      where: eq(news.id, id),
    });
    
    if (!existingNews) {
      console.log('❌ [UPDATE-NEWS] News not found:', id);
      return res.status(404).json({ message: 'Noticia no encontrada' });
    }
    
    // Preparar datos para actualizar (solo campos que se enviaron)
    const updateData: any = {
      updatedAt: new Date(),
    };
    
    if (validatedData.author !== undefined) updateData.author = validatedData.author;
    if (validatedData.title !== undefined) updateData.title = validatedData.title;
    if (validatedData.publishedAt !== undefined) updateData.publishedAt = validatedData.publishedAt;
    if (validatedData.content !== undefined) updateData.content = validatedData.content;
    if (validatedData.newsUrl !== undefined) updateData.newsUrl = validatedData.newsUrl;
    if (validatedData.image !== undefined) updateData.image = validatedData.image;
    if (validatedData.category !== undefined) updateData.category = validatedData.category;
    
    const [updatedNews] = await db
      .update(news)
      .set(updateData)
      .where(eq(news.id, id))
      .returning();
    
    console.log('✅ [UPDATE-NEWS] News updated:', updatedNews.title);
    
    res.json({
      message: 'Noticia actualizada exitosamente',
      news: updatedNews,
    });
  } catch (error) {
    console.error('❌ [UPDATE-NEWS] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};

export const deleteNews = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = newsIdSchema.parse(req.params);
    const userId = req.authUser?.userId;
    const userRole = req.authUser?.role;
    
    console.log('🔄 [DELETE-NEWS] Starting news deletion:', id);
    
    if (!userId) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado. Solo administradores pueden eliminar noticias.' });
    }
    
    // Verificar que la noticia existe
    const existingNews = await db.query.news.findFirst({
      where: eq(news.id, id),
    });
    
    if (!existingNews) {
      console.log('❌ [DELETE-NEWS] News not found:', id);
      return res.status(404).json({ message: 'Noticia no encontrada' });
    }
    
    await db.delete(news).where(eq(news.id, id));
    
    console.log('✅ [DELETE-NEWS] News deleted:', existingNews.title);
    
    res.json({
      message: 'Noticia eliminada exitosamente',
    });
  } catch (error) {
    console.error('❌ [DELETE-NEWS] Error:', error);
    if (error instanceof Error) {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
};