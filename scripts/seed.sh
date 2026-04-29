#!/bin/bash

# Cargar variables de entorno
export $(cat .env | xargs)

# Ejecutar migraciones
echo "🔄 Ejecutando migraciones..."
npm run db:push

# Ejecutar el seed
echo "🌱 Insertando datos de prueba..."
npm run db:seed 