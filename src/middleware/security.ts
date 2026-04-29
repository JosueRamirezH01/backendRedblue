import rateLimit from 'express-rate-limit';
import cors from 'cors';
import helmet from 'helmet';
import { Express } from 'express';

// Configuración de Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 100, // Límite de solicitudes por ventana
  message: 'Demasiadas solicitudes desde esta IP, por favor intente nuevamente después de 15 minutos',
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// Configuración de CORS
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 600, // 10 minutos
};

// Configuración específica para rutas de autenticación
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  limit: 5, // Límite de intentos
  message: 'Demasiados intentos de autenticación, por favor intente nuevamente después de 1 hora',
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

export const configureSecurityMiddleware = (app: Express) => {
  // Helmet para headers de seguridad
  app.use(helmet());

  // CORS
  app.use(cors(corsOptions));

  // Headers de seguridad adicionales
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });
}; 