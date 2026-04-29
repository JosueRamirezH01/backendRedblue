# CI/CD Configuration - RedBlueFX

## Overview

Este proyecto está configurado con un pipeline de CI/CD que incluye verificaciones de calidad de código y health checks para asegurar que el código que se envía a producción no rompa la aplicación.

## Verificaciones del CI

El pipeline de CI ejecuta las siguientes verificaciones en orden:

### 1. Code Quality Check
- **ESLint**: Verifica que el código siga las reglas de linting configuradas
- **Prettier**: Verifica que el código esté formateado correctamente
- **TypeScript**: Verifica que no haya errores de tipos

### 2. Build Application
- Compila la aplicación TypeScript a JavaScript
- Genera los archivos de distribución en `dist/`

### 3. Health Check
- Inicia el servidor compilado
- Ejecuta un health check contra el endpoint `/redbluefx/api/health`
- Verifica que la aplicación responde correctamente

## Scripts Disponibles

### Scripts de Desarrollo
```bash
npm run dev          # Inicia el servidor en modo desarrollo
npm run build        # Compila la aplicación
npm run start        # Inicia el servidor compilado
```

### Scripts de Calidad de Código
```bash
npm run lint         # Ejecuta ESLint
npm run lint:fix     # Ejecuta ESLint y corrige errores automáticamente
npm run format       # Formatea el código con Prettier
npm run format:check # Verifica el formato sin modificar archivos
npm run type-check   # Verifica tipos de TypeScript
```

### Scripts de CI
```bash
npm run ci:lint      # Ejecuta todas las verificaciones de calidad
npm run ci:build     # Compila la aplicación para CI
npm run ci:health    # Ejecuta el health check
npm run health-check # Ejecuta solo el health check
```

### Script Pre-commit
```bash
npm run pre-commit   # Ejecuta todas las verificaciones localmente
```

## Health Check Endpoint

El endpoint de health check está disponible en:
```
GET /redbluefx/api/health
```

Responde con:
```json
{
  "status": "healthy",
  "timestamp": "2023-XX-XXTXX:XX:XX.XXXZ",
  "uptime": 123.456,
  "service": "redbluefx-api",
  "version": "1.0.0"
}
```

## Uso Local

Antes de hacer push a tu branch, puedes ejecutar las mismas verificaciones que el CI:

```bash
cd server
npm run pre-commit
```

Este comando ejecutará:
1. Instalación de dependencias
2. Verificaciones de ESLint
3. Verificaciones de formato
4. Verificaciones de tipos TypeScript
5. Compilación
6. Health check del servidor

## Configuración del CI

El CI está configurado en `.github/workflows/node.js.yml` y se ejecuta en:
- Push a la rama `main`
- Pull requests hacia `main`

### Jobs del CI:
1. **Code Quality Check**: Verifica la calidad del código
2. **Build Application**: Compila la aplicación
3. **Health Check**: Verifica que la aplicación funciona correctamente

## Troubleshooting

### Error de ESLint
```bash
npm run lint:fix  # Corrige errores automáticamente
```

### Error de Formato
```bash
npm run format    # Formatea el código
```

### Error de Health Check
- Verifica que el servidor esté iniciando correctamente
- Revisa los logs del servidor
- Asegúrate de que el puerto 3000 esté disponible

## Logs Importantes

El sistema incluye logs informativos que indican:
- Cuando se accede al endpoint de health check
- El estado de las verificaciones de CI
- Errores en cualquier paso del proceso

Estos logs te ayudarán a identificar problemas rápidamente durante el desarrollo y en producción. 