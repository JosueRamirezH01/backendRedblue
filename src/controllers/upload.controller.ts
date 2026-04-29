import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/auth';

export class UploadController {
  
  // Endpoint para obtener información sobre los endpoints de upload disponibles
  async getUploadInfo(req: AuthRequest, res: Response) {
    try {
      const userId = req.authUser?.userId;
      
      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado' });
      }

      const uploadEndpoints = {
        profilePicture: {
          endpoint: '/api/uploadthing/profilePicture',
          maxFileSize: '4MB',
          maxFileCount: 1,
          description: 'Sube y actualiza automáticamente la foto de perfil del usuario',
          acceptedTypes: ['image/*']
        },
        imageUpload: {
          endpoint: '/api/uploadthing/imageUpload',
          maxFileSize: '2MB',
          maxFileCount: 1,
          description: 'Sube una imagen general y retorna la URL pública',
          acceptedTypes: ['image/*']
        }
      };

      res.json({
        message: 'Información de endpoints de upload',
        userId,
        endpoints: uploadEndpoints,
        usage: {
          method: 'POST',
          contentType: 'multipart/form-data',
          headers: {
            'Authorization': 'Bearer <tu_token>'
          },
          formField: 'files'
        }
      });
    } catch (error) {
      console.error('Error al obtener información de upload:', error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
}