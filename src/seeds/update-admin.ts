import { db } from '../config/database';
import { users, alerts } from '../models/schema';
import { eq } from 'drizzle-orm';

async function updateToAdmin() {
  try {
    const userId = 'fb52dbac-4028-4e07-9226-af3f4818d559';

    await db
      .update(users)
      .set({
        role: 'admin',
      })
      .where(eq(users.id, userId));

    await db.insert(alerts).values([
      {
        title: 'Señal de Copy Trading: EURUSD',
        content: '# Operación EURUSD\n\nEntrada en 1.0750\nTP: 1.0850\nSL: 1.0700\n\nRazón: Ruptura de resistencia clave con momentum alcista. Seguimiento a trader @mastertrader con 85% de efectividad en el último mes.',
        type: 'buy',
        createdBy: userId,
        isPublic: true,
        status: 'active',
      },
      {
        title: 'Oportunidad Copy Trading: GBPJPY',
        content: '# Señal GBPJPY\n\nVenta en 185.50\nTP1: 184.50\nTP2: 183.50\nSL: 186.20\n\nCopiando operación de @forexPro - Trader verificado con +500 pips este mes.',
        type: 'sell',
        createdBy: userId,
        isPublic: true,
        status: 'active',
      },
      {
        title: 'Actualización Copy Trading: BTCUSDT',
        content: '# Análisis Bitcoin\n\nEntrada confirmada en $48,500\nObjetivos:\n- TP1: $49,500 (30%)\n- TP2: $50,500 (40%)\n- TP3: $51,500 (30%)\nStop Loss: $47,500\n\nOperación copiada de @cryptoMaster - ROI histórico: 245% anual',
        type: 'buy',
        createdBy: userId,
        isPublic: true,
        status: 'active',
      },
      {
        title: 'Sistema Copy Trading: XAUUSD',
        content: '# Oro - Scalping\n\nVenta en 2,025\nTP: 2,015\nSL: 2,030\n\nSiguiendo sistema automatizado de @goldTrader\nEstrategia: Reversión a la media en temporalidad M5\nWinrate últimas 100 operaciones: 72%',
        type: 'sell',
        createdBy: userId,
        isPublic: true,
        status: 'active',
      }
    ]);

    console.log('✅ Usuario actualizado a admin y alertas creadas correctamente');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

updateToAdmin(); 