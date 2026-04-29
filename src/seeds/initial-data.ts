import { db } from '../config/database';
import { users, subscriptions, alerts, adverts, news } from '../models/schema';
import { hashPassword } from '../utils/password';
import { eq } from 'drizzle-orm';

async function seed() {
  try {
    console.log('🌱 Starting database seed...');

    // Verificar si ya existe el usuario admin
    const existingAdmin = await db.query.users.findFirst({
      where: eq(users.email, 'admin@redbluefx.com')
    });

    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists, skipping seed...');
      process.exit(0);
    }

    // Crear usuario administrador
    console.log('👤 Creating admin user...');
    const adminUser = await db.insert(users).values({
      email: 'admin@redbluefx.com',
      passwordHash: await hashPassword('Deployment2026!'),
      fullName: 'Administrador',
      role: 'admin',
      isActive: true,
    }).returning();

    // Crear usuario de prueba
    console.log('👤 Creating test user...');
    const testUser = await db.insert(users).values({
      email: 'test@redbluefx.com',
      passwordHash: await hashPassword('test123'),
      fullName: 'Usuario de Prueba',
      role: 'user',
      isActive: true,
    }).returning();

    // Crear usuario publisher de prueba
    console.log('👤 Creating publisher user...');
    const publisherUser = await db.insert(users).values({
      email: 'publisher@redbluefx.com',
      passwordHash: await hashPassword('publisher123'),
      fullName: 'Publisher de Prueba',
      role: 'publisher',
      isActive: true,
    }).returning();

    console.log('👤 Creating publisher user 2...');
    const publisherUser2 = await db.insert(users).values({
      email: 'publisher2@redbluefx.com',
      passwordHash: await hashPassword('publisher123'),
      fullName: 'Publisher de Prueba 2',
      role: 'publisher',
      isActive: true,
    }).returning();

    // Crear suscripciones
    await db.insert(subscriptions).values([
      {
        userId: adminUser[0].id,
        planType: 'premium',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
        isActive: true,
      },
      {
        userId: testUser[0].id,
        planType: 'basic',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
        isActive: true,
      },
    ]);

    // Crear algunas alertas de prueba
    await db.insert(alerts).values([
      {
        title: 'Oportunidad de compra BTC/USD',
        content: '# Análisis BTC/USD\n\nSe observa una zona de soporte fuerte en $45,000. Considerar entrada larga.',
        pair: 'BTC/USD',
        entry: '45000',
        stopLoss: '43500',
        analysis: 'Zona de soporte histórica con confluencia de medias móviles. RSI en sobreventa.',
        takeProfits: ['47000', '49000', '52000'],
        type: 'buy',
        createdBy: adminUser[0].id,
        isPublic: true,
        status: 'active',
      },
      {
        title: 'Alerta de venta EUR/USD',
        content: '# Análisis EUR/USD\n\nRompimiento de soporte en 1.0850. Considerar entrada corta.',
        pair: 'EUR/USD',
        entry: '1.0850',
        stopLoss: '1.0920',
        analysis: 'Rompimiento confirmado de soporte con volumen. Divergencia bajista en MACD.',
        takeProfits: ['1.0780', '1.0720', '1.0650'],
        type: 'sell',
        createdBy: adminUser[0].id,
        isPublic: true,
        status: 'active',
      },
      {
        title: 'Actualización de mercado',
        content: '# Resumen diario\n\nLos mercados muestran volatilidad debido a noticias macroeconómicas.',
        analysis: 'Mercados en consolidación esperando datos de inflación. Volatilidad esperada.',
        type: 'info',
        createdBy: testUser[0].id,
        isPublic: false,
        status: 'active',
      },
      {
        title: 'Setup GBP/JPY - Compra',
        content: '# Análisis GBP/JPY\n\nPatrón de reversión alcista confirmado en H4.',
        pair: 'GBP/JPY',
        entry: '185.50',
        stopLoss: '184.20',
        analysis: 'Doble suelo formado con divergencia alcista en RSI. Rompimiento de línea de tendencia bajista.',
        takeProfits: ['187.00', '188.50', '190.00'],
        type: 'buy',
        createdBy: publisherUser[0].id,
        isPublic: true,
        status: 'active',
      },
    ]);

    // Crear algunos anuncios de prueba
    console.log('📢 Creating sample adverts...');
    await db.insert(adverts).values([
      {
        title: 'Nueva sesión trading en vivo',
        content: 'Hoy a las 8.30pm tendremos análisis del mercado en vivo. Únete para aprender estrategias avanzadas de trading y análisis técnico.',
        image: null,
        isFeatured: true,
        createdBy: adminUser[0].id,
      },
      {
        title: 'Actualización de la plataforma',
        content: 'Hemos implementado nuevas funcionalidades en la plataforma. Ahora puedes recibir notificaciones push en tiempo real y acceder a análisis más detallados.',
        image: null,
        isFeatured: true,
        createdBy: adminUser[0].id,
      },
      {
        title: 'Webinar: Gestión de riesgo en Forex',
        content: 'El próximo viernes realizaremos un webinar exclusivo sobre gestión de riesgo en el mercado Forex. Aprende a proteger tu capital y maximizar ganancias.',
        image: null,
        isFeatured: true,
        createdBy: adminUser[0].id,
      },
      {
        title: 'Mantenimiento programado',
        content: 'El sistema estará en mantenimiento el domingo de 2:00 AM a 4:00 AM. Durante este tiempo no habrá acceso a la plataforma.',
        image: null,
        isFeatured: false,
        createdBy: adminUser[0].id,
      },
    ]);

    // Crear algunas noticias de prueba
    console.log('📰 Creating sample news...');
    await db.insert(news).values([
      {
        author: 'Sergio Avila',
        title: 'Bitcoin alcanza nuevo máximo histórico',
        publishedAt: new Date('2024-11-24T14:47:00Z'),
        content: 'Bitcoin ha alcanzado un nuevo máximo histórico de $98,000, impulsado por la creciente adopción institucional y las expectativas de aprobación de ETFs de Bitcoin al contado.',
        newsUrl: 'https://example.com/bitcoin-ath',
        image: null,
        language: 'es',
        createdBy: adminUser[0].id,
        category: 'crypto',
      },
      {
        author: 'Maria Rodriguez',
        title: 'Fed mantiene tasas de interés sin cambios',
        publishedAt: new Date('2024-11-23T10:30:00Z'),
        content: 'La Reserva Federal de Estados Unidos decidió mantener las tasas de interés en el rango actual de 5.25%-5.50%, citando la necesidad de evaluar más datos económicos.',
        newsUrl: 'https://example.com/fed-rates',
        image: null,
        language: 'es',
        createdBy: adminUser[0].id,
        category: 'mercados',
      },
      {
        author: 'John Smith',
        title: 'EUR/USD reaches key resistance level',
        publishedAt: new Date('2024-11-22T16:15:00Z'),
        content: 'The EUR/USD pair has reached a critical resistance level at 1.0950, with traders watching closely for a potential breakout or reversal.',
        newsUrl: 'https://example.com/eurusd-resistance',
        image: null,
        language: 'en',
        createdBy: adminUser[0].id,
        category: 'forex',
      },
      {
        author: 'Carlos Mendez',
        title: 'Análisis semanal del mercado Forex',
        publishedAt: new Date('2024-11-21T09:00:00Z'),
        content: 'Esta semana el mercado Forex mostró alta volatilidad debido a las decisiones de política monetaria de varios bancos centrales. El USD se fortaleció frente a las principales divisas.',
        newsUrl: '',
        image: null,
        language: 'es',
        createdBy: publisherUser[0].id,
        category: 'forex',
      },
      {
        author: 'Sarah Johnson',
        title: 'Gold prices surge amid market uncertainty',
        publishedAt: new Date('2024-11-20T14:20:00Z'),
        content: 'Gold prices have surged to $2,100 per ounce as investors seek safe-haven assets amid growing geopolitical tensions and market uncertainty.',
        newsUrl: 'https://example.com/gold-surge',
        image: null,
        language: 'en',
        createdBy: publisherUser2[0].id,
        category: 'materias',
      },
    ]);

    console.log('✅ Datos de prueba insertados correctamente');
  } catch (error) {
    console.error('❌ Error al insertar datos de prueba:', error);
    process.exit(1);
  }
}

seed(); 