import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

export interface AuthRequest extends Request {
  authUser?: {
    userId: string;
    email: string;
    role: 'admin' | 'user' | 'publisher';
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    console.log("🔄 [AUTHENTICATE] Auth header:", authHeader);
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('[authenticate] No autorizado');
      return res.status(401).json({ message: 'No autorizado' });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
      
    req.authUser = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido' });
  }
};

export const requireRole = (roles: ('admin' | 'user' | 'publisher')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    // Admin siempre tiene acceso
    if (req.authUser.role === 'admin') {
      return next();
    }

    // Verificar si el rol del usuario está en la lista de roles permitidos
    if (!roles.includes(req.authUser.role)) {
      return res.status(403).json({ message: 'Acceso denegado' });
    }

    next();
  };
}; 
