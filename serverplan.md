# Plan de Desarrollo Backend - Sistema de Alertas de Trading

## 1. Esquemas de Base de Datos

### Usuario (users)
- id: UUID (primary key)
- email: string (unique)
- password_hash: string
- full_name: string
- role: enum ('admin', 'user')
- device_token: string (nullable)
- created_at: timestamp
- updated_at: timestamp
- last_login: timestamp
- is_active: boolean

### Suscripción (subscriptions)
- id: UUID (primary key)
- user_id: UUID (foreign key -> users.id)
- plan_type: enum ('free', 'basic', 'premium')
- start_date: timestamp
- end_date: timestamp
- is_active: boolean
- created_at: timestamp
- updated_at: timestamp

### Alerta (alerts)
- id: UUID (primary key)
- title: string
- content: text (markdown)
- type: enum ('info', 'buy', 'sell')
- image_url: string (nullable)
- created_by: UUID (foreign key -> users.id)
- created_at: timestamp
- updated_at: timestamp
- is_public: boolean
- status: enum ('active', 'archived')

## 2. Plan de Implementación

### ✅ Fase 1: Configuración Inicial
1. ✅ Configurar proyecto Node.js con TypeScript
   - Inicializado package.json
   - Instaladas dependencias principales
   - Configurado tsconfig.json
2. ✅ Configurar Docker y docker-compose (pendiente para la siguiente fase)
3. ✅ Configurar ESLint y Prettier
   - Configurado .eslintrc.json
   - Configurado .prettierrc
4. ✅ Configurar sistema de logs (básico por ahora)
5. ✅ Estructura inicial del proyecto creada
   - Creados directorios principales
   - Configurado .env
   - Configurado .gitignore
   - Creado index.ts básico

### Fase 2: Base de Datos (✅ Completada)
1. ✅ Crear archivo docker-compose.yml para PostgreSQL
   - Configurado PostgreSQL 16 con Alpine
   - Configurado volumen para persistencia
   - Configurado healthcheck
2. ✅ Crear migraciones iniciales usando Drizzle
   - Configurado drizzle.config.ts
   - Creados esquemas de tablas
   - Generadas migraciones iniciales
3. ✅ Configurar conexión a la base de datos
   - Creado archivo de configuración
   - Implementada conexión con Drizzle
4. ✅ Implementar modelos base
   - Creados modelos para Users
   - Creados modelos para Subscriptions
   - Creados modelos para Alerts
5. ✅ Crear scripts de seed para datos de prueba
   - Implementada utilidad para hash de contraseñas
   - Creados datos de prueba para usuarios
   - Creados datos de prueba para suscripciones
   - Creados datos de prueba para alertas
   - Implementado script de automatización

### Fase 3: Autenticación y Autorización (✅ Completada)
1. ✅ Implementar registro de usuarios
   - Validación de datos con Zod
   - Hash de contraseñas con bcrypt
   - Verificación de email único
2. ✅ Implementar login con JWT
   - Validación de credenciales
   - Generación de token JWT
   - Actualización de último login
3. ✅ Configurar middleware de autenticación
   - Verificación de token JWT
   - Extracción de payload
   - Inyección de datos de usuario
4. ✅ Implementar sistema de roles y permisos
   - Middleware de verificación de roles
   - Soporte para roles admin y user
5. ✅ Configurar rutas protegidas
   - Rutas de autenticación implementadas
   - Middleware de protección configurado

### Fase 4: Sistema de Alertas (En Progreso)
1. Implementar CRUD de alertas
2. Configurar almacenamiento de imágenes
3. Implementar parser de Markdown
4. Implementar sistema de filtros para alertas
5. Configurar paginación de resultados

### Fase 5: Sistema de Notificaciones en Tiempo Real (✅ Completada)
1. ✅ Configurar WebSocket server
   - Implementado servidor WebSocket
   - Configurada integración con HTTP server
   - Manejo de conexiones
2. ✅ Implementar sistema de suscripción a alertas
   - Suscripción a canales
   - Manejo de desconexiones
   - Autenticación de clientes
3. ✅ Implementar envío de notificaciones en tiempo real
   - Notificaciones de nuevas alertas
   - Notificaciones de actualizaciones
   - Notificaciones de eliminación
4. ✅ Configurar manejo de conexiones persistentes
   - Manejo de reconexiones
   - Estado de conexiones
   - Limpieza de conexiones cerradas
5. ✅ Implementar sistema de reconexión automática
   - Identificación de clientes
   - Manejo de sesiones
   - Recuperación de estado
6. ✅ Implementar sistema de device tokens
   - Agregado campo device_token a usuarios
   - Creado endpoint de actualización
   - Documentado en Swagger

### Fase 6: Optimización y Seguridad (✅ Completada)
1. ✅ Implementar rate limiting
   - Rate limiting global
   - Rate limiting específico para autenticación
   - Configuración de límites y ventanas de tiempo
2. ✅ Configurar CORS
   - Configuración de orígenes permitidos
   - Headers permitidos
   - Métodos permitidos
   - Credenciales y cache
3. ✅ Implementar validación de datos
   - Validación con Zod (ya implementado)
   - Sanitización de inputs
   - Validación de tipos
4. ✅ Configurar compresión de respuestas
   - Compresión gzip
   - Headers de compresión
5. ✅ Implementar headers de seguridad
   - Helmet configurado
   - Headers personalizados
   - Protección XSS y CSRF

### Fase 7: Dockerización (✅ Completada)
1. ✅ Crear Dockerfile para la aplicación
   - Configurado node:20-alpine como imagen base
   - Configurada compilación TypeScript
   - Optimizado para producción
2. ✅ Crear docker-compose.yml
   - Configurado servicio de API
   - Configurado servicio de base de datos
   - Configurados volúmenes y networking
3. ✅ Configurar volúmenes para persistencia
   - Volumen para datos de PostgreSQL
   - Volumen para código fuente
4. ✅ Configurar variables de entorno
   - Variables de entorno para producción
   - Secretos y configuraciones sensibles
5. ✅ Crear scripts de inicialización
   - Healthcheck para base de datos
   - Reinicio automático de servicios

### Fase 8: Documentación de API (En Progreso)
1. ✅ Configurar Swagger/OpenAPI
   - Instaladas dependencias
   - Configurado swagger.ts
   - Integrado en index.ts
2. ✅ Documentar endpoints de autenticación
   - Documentados tipos de autenticación
   - Documentadas rutas de registro
   - Documentadas rutas de login
3. Documentar endpoints de alertas
4. Documentar endpoints de usuarios
5. Crear colección de Postman
6. Crear README con instrucciones de instalación y uso

## 3. Estructura de Directorios

```