FROM node:20-alpine

WORKDIR /app

# Instalar herramientas necesarias
RUN apk add --no-cache netcat-openbsd postgresql-client

# Instalar dependencias (incluir devDependencies para drizzle-kit y ts-node)
COPY package*.json ./
RUN npm ci --include=dev

# Copiar código fuerte
COPY . .

# Compilar TypeScript
RUN npm run build

# Copiar y dar permisos al script de inicialización
# COPY scripts/docker-entrypoint.sh /usr/local/bin/
# RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Exponer puerto
EXPOSE 3000

# Usar el script de inicialización como entrypoint
ENTRYPOINT ["docker-entrypoint.sh"]

# Comando para iniciar la aplicación
CMD ["npm", "run", "dev"]