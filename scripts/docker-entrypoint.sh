#!/bin/sh
set -e

echo "🚀 Starting RedBlueFX API..."

# Esperar a que la base de datos esté lista
echo "⏳ Waiting for database to be ready..."
sleep 10

# Aplicar migraciones ejecutando SQL directamente
echo "📦 Running database migrations..."
for migration in /app/src/migrations/*.sql; do
    if [ -f "$migration" ]; then
        echo "   Executing: $(basename $migration)"
        psql "$DATABASE_URL" -f "$migration" 2>&1 || {
            echo "   ⚠️  $(basename $migration) failed or already applied"
        }
    fi
done
echo "✅ Migrations completed"


# Iniciar la aplicación
echo "🎯 Starting application..."
exec "$@"
