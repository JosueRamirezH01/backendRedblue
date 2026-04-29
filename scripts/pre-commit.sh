#!/bin/bash

# Pre-commit script to run the same checks as CI
# Run this before pushing to ensure your code will pass CI

echo "🔍 Running pre-commit checks..."

# Change to server directory
cd "$(dirname "$0")/.."

echo "📦 Installing dependencies..."
npm ci

echo "🧹 Running ESLint..."
if ! npm run lint; then
    echo "❌ ESLint failed"
    exit 1
fi

echo "💅 Checking code formatting..."
if ! npm run format:check; then
    echo "❌ Code formatting check failed"
    echo "💡 Run 'npm run format' to fix formatting issues"
    exit 1
fi

echo "🔍 Running TypeScript type check..."
if ! npm run type-check; then
    echo "❌ TypeScript type check failed"
    exit 1
fi

echo "🏗️  Building application..."
if ! npm run build; then
    echo "❌ Build failed"
    exit 1
fi

echo "🚀 Starting server for health check..."
npm start &
SERVER_PID=$!

# Wait for server to start
echo "⏳ Waiting for server to start..."
sleep 15

echo "🩺 Running health check..."
if npm run health-check; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi

# Kill server
echo "🛑 Stopping server..."
kill $SERVER_PID 2>/dev/null

echo "🎉 All checks passed! Your code is ready for production." 