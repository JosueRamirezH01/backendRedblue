import { createUploadthing, type FileRouter } from "uploadthing/express";
import { db } from '../config/database';
import { users } from '../models/schema';
import { eq } from 'drizzle-orm';
import type { AuthRequest } from '../middleware/auth';
import { UploadThingError } from "uploadthing/server";
import { UserService } from '../services/user.service';
import { verifyToken } from '../utils/jwt';

const f = createUploadthing();

// FileRouter para la aplicación
export const uploadRouter = {
  // Ruta para subir imágenes de perfil
  profilePicture: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      console.log("📸 Logging: Starting UploadThing authentication middleware for profile picture upload");
      
      try {
        // Procesar manualmente el token de autenticación (igual que en auth.ts)
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
          console.error("🚫 Logging: No authorization header found or invalid format");
          throw new UploadThingError("No estás autorizado para subir archivos");
        }

        const token = authHeader.split(' ')[1];
        const payload = verifyToken(token);
        
        console.log("✅ Logging: Token verified successfully for user:", payload.userId);
        
        // Crear authReq con el payload procesado
        const authReq = req as AuthRequest;
        authReq.authUser = payload;
      
        // Verificar si el usuario está activo
        const user = await db.query.users.findFirst({
          where: eq(users.id, authReq.authUser.userId),
        });

        if (!user || !user.isActive) {
          console.error("🚫 Logging: User validation failed - inactive or not found:", authReq.authUser.userId);
          throw new UploadThingError("Tu cuenta está inactiva o ha sido eliminada");
        }

        console.log("✅ Logging: User authenticated and validated for profile picture upload:", user.id);
        
        // Pasar el ID del usuario y metadata al controlador onUploadComplete
        return { 
          userId: user.id,
          email: user.email,
          uploadedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error("❌ Logging: Authentication error in UploadThing middleware:", error);
        throw new UploadThingError("Error de autenticación");
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("📸 Logging: Profile picture upload completed for user:", metadata.userId);
      console.log("📸 Logging: Uploaded file details:", {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileUrl: file.url
      });
      
      try {
        const userService = new UserService();
        
        console.log("🔄 Logging: Updating user profile picture via UserService");
        
        // Actualizar la URL del perfil usando el UserService
        await userService.updateUser(metadata.userId, {
          profilePictureUrl: file.url
        });
        
        console.log("✅ Logging: Profile picture updated successfully via UserService for user:", metadata.userId);
        
        return { 
          message: "Foto de perfil actualizada correctamente", 
          profilePictureUrl: file.url 
        };
      } catch (error) {
        console.error("❌ Logging: Error updating profile picture via UserService:", error);
        throw new UploadThingError("Error al actualizar la foto de perfil");
      }
    }),

  // Ruta para subir imágenes generales (máximo 2MB)
  imageUpload: f({
    image: {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      console.log("📸 Logging: Starting UploadThing authentication middleware for image upload");
      
      try {
        // Procesar manualmente el token de autenticación
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
          console.error("🚫 Logging: No authorization header found or invalid format");
          throw new UploadThingError("No estás autorizado para subir archivos");
        }

        const token = authHeader.split(' ')[1];
        const payload = verifyToken(token);
        
        console.log("✅ Logging: Token verified successfully for user:", payload.userId);
        
        // Crear authReq con el payload procesado
        const authReq = req as AuthRequest;
        authReq.authUser = payload;
      
        // Verificar si el usuario está activo
        const user = await db.query.users.findFirst({
          where: eq(users.id, authReq.authUser.userId),
        });

        if (!user || !user.isActive) {
          console.error("🚫 Logging: User validation failed - inactive or not found:", authReq.authUser.userId);
          throw new UploadThingError("Tu cuenta está inactiva o ha sido eliminada");
        }

        console.log("✅ Logging: User authenticated and validated for image upload:", user.id);
        
        // Pasar metadata del usuario
        return { 
          userId: user.id,
          email: user.email,
          uploadedAt: new Date().toISOString()
        };
      } catch (error) {
        console.error("❌ Logging: Authentication error in UploadThing middleware:", error);
        throw new UploadThingError("Error de autenticación");
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("📸 Logging: Image upload completed for user:", metadata.userId);
      console.log("📸 Logging: Uploaded file details:", {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        fileUrl: file.url
      });
      
      try {
        console.log("✅ Logging: Image uploaded successfully for user:", metadata.userId);
        
        return { 
          message: "Imagen subida correctamente", 
          imageUrl: file.url,
          fileName: file.name,
          fileSize: file.size
        };
      } catch (error) {
        console.error("❌ Logging: Error processing image upload:", error);
        throw new UploadThingError("Error al procesar la imagen");
      }
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter; 