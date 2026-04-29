#!/bin/sh
# Script para ejecutar migraciones SQL directamente
# Usar si drizzle-kit push:pg falla

echo "📦 Running SQL migrations directly..."

# Instalar psql si no está disponible
if ! command -v psql &> /dev/null; then
    echo "Installing postgresql-client..."
    apk add --no-cache postgresql-client
fi

# Ejecutar cada migración en orden
for migration in /app/src/migrations/*.sql; do
    if [ -f "$migration" ]; then
        echo "   Executing: $(basename $migration)"
        psql "$DATABASE_URL" -f "$migration" 2>&1 || {
            echo "   ⚠️  $(basename $migration) failed or already applied"
        }
    fi
done

echo "✅ SQL migrations completed!"
