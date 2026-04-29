import express from 'express';
import dotenv from 'dotenv';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
// Configurar zona horaria de Perú (GMT-5) antes que todo
process.env.TZ = 'America/Lima';
import authRoutes from './routes/auth.routes';
import alertRoutes from './routes/alert.routes';
import advertRoutes from './routes/advert.routes';
import newsRoutes from './routes/news.routes';
import uploadRoutes from './routes/upload.routes';
import { configureSecurityMiddleware } from './middleware/security';
import compression from 'compression';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import userRoutes from './routes/user.routes';
import { createRouteHandler } from 'uploadthing/express';
import { uploadRouter } from './routes/uploadthing';
import { authenticate } from './middleware/auth';
import forexRoutes from './routes/forex.routes';
import { obtenerPreciosIniciales, iniciarWebSocket, iniciarPolling,getPrices } from './services/forex.service'; // 👈 IMPORTANTE
dotenv.config();

// Verificar que las variables de entorno críticas estén definidas
if (!process.env.UPLOADTHING_SECRET) {
  console.error('FATAL ERROR: UPLOADTHING_SECRET is not defined in the environment variables.');
  process.exit(1);
}

export const app = express();
const server = createServer(app);

// SOCKET.IO
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

const port = process.env.PORT || 3000;
const BASE_PATH = '/api';
console.log('BASE_PATH', BASE_PATH);
// Configurar seguridad
configureSecurityMiddleware(app);

// Middleware de compresión
app.use(compression());

app.use(express.json());

// Servir archivos estáticos desde el directorio 'public'
app.use(express.static('public'));

// Configurar UploadThing (sin middleware de autenticación global - se maneja internamente)
app.use(
  `${BASE_PATH}/uploadthing`,
  createRouteHandler({
    router: uploadRouter,
    config: {
      isDev: process.env.NODE_ENV === 'development',
      logLevel: 'Debug',
    },
  }),
);

// Documentación API
app.use(`${BASE_PATH}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get(`${BASE_PATH}/docs.json`, (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Rutas
app.use(`${BASE_PATH}/auth`, authRoutes);
app.use(`${BASE_PATH}/alerts`, alertRoutes);
app.use(`${BASE_PATH}/adverts`, advertRoutes);
app.use(`${BASE_PATH}/news`, newsRoutes);
app.use(`${BASE_PATH}/users`, userRoutes);
app.use(`${BASE_PATH}/upload`, uploadRoutes);
app.use(`${BASE_PATH}/forex`, forexRoutes);
// Health check endpoint
app.get(`${BASE_PATH}/health`, (_req, res) => {
  console.log('Health check endpoint accessed - API is healthy');
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'redbluefx-api',
    version: process.env.npm_package_version || '1.0.0',
  });
});

app.get(BASE_PATH, (_req, res) => {
  res.json({ message: 'API RedBlueFX funcionando correctamente' });
});

io.on('connection', (socket) => {
  console.log('📡 Cliente conectado');

  // 🔥 ENVÍO INICIAL
  socket.emit("forex", getPrices());
});

server.listen(port, async () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${port}${BASE_PATH}`);
  console.log(`📚 Documentación disponible en http://localhost:${port}${BASE_PATH}/docs`);
  console.log(`🔌 WebSocket server disponible en ws://localhost:${port}`);
  await obtenerPreciosIniciales();
  iniciarWebSocket(io);
  iniciarPolling(io);  
});
