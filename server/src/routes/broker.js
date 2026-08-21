import express from 'express';
import { z } from 'zod';
import { verifyAuth } from '../middleware/verifyAuth.js';
import { DBHolding as Holding, DBUser as User } from '../models/dbAdapter.js';
import { BROKER_CONFIGS } from '../data/mockBrokerData.js';
import { getLiveIndianMarketQuotes } from '../data/liveMarketData.js';

const router = express.Router();

// In-memory connected broker tracking per user
const userBrokerStore = new Map();

const getUserBrokers = (uid) => {
  if (!userBrokerStore.has(uid)) {
    userBrokerStore.set(uid, []);
  }
  return userBrokerStore.get(uid);
};

// GET /api/broker/status - List connected brokers and sync state
router.get('/status', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const connected = getUserBrokers(uid);

    const availableBrokers = Object.values(BROKER_CONFIGS).map((b) => {
      const conn = connected.find((c) => c.brokerId === b.id);
      return {
        id: b.id,
        name: b.name,
        tagline: b.tagline,
        icon: b.icon,
        themeColor: b.themeColor,
        authType: b.authType,
        isConnected: Boolean(conn),
        lastSyncedAt: conn?.lastSyncedAt || null,
        holdingsCount: conn?.holdingsCount || 0,
        totalSyncedValue: conn?.totalSyncedValue || 0,
      };
    });

    return res.status(200).json({
      success: true,
      connectedCount: connected.length,
      brokers: availableBrokers,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/broker/connect - Connect & sync demat account
const connectSchema = z.object({
  brokerId: z.enum(['zerodha', 'groww', 'upstox', 'angelone', 'cdsl_cas']),
  apiKey: z.string().optional(),
  apiSecret: z.string().optional(),
  clientId: z.string().optional(),
  mode: z.enum(['instant', 'custom_api']).default('instant'),
});

router.post('/connect', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const parseResult = connectSchema.safeParse(req.body);

    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid connection parameters',
        details: parseResult.error.errors,
      });
    }

    const { brokerId, clientId, mode } = parseResult.data;
    const broker = BROKER_CONFIGS[brokerId];

    if (!broker) {
      return res.status(404).json({ error: 'Broker configuration not found' });
    }

    // 1. Fetch live market prices for accurate current valuation
    const market = getLiveIndianMarketQuotes();
    const priceMap = new Map();
    market.tickers.forEach((t) => {
      priceMap.set(t.symbol, t.price);
    });

    // 2. Prepare imported holdings
    const importedDocs = broker.holdings.map((h) => {
      const livePrice = priceMap.get(h.ticker) || h.currentPrice;
      const totalGain = (livePrice - h.buyPrice) * h.quantity;
      const gainPercent = h.buyPrice > 0 ? ((livePrice - h.buyPrice) / h.buyPrice) * 100 : 0;

      return {
        uid,
        assetName: h.assetName,
        ticker: h.ticker,
        assetType: h.assetType,
        quantity: h.quantity,
        buyPrice: h.buyPrice,
        currentPrice: Math.round(livePrice * 100) / 100,
        gainLoss: Math.round(totalGain * 100) / 100,
        gainLossPercent: Math.round(gainPercent * 10) / 10,
        source: broker.name,
        notes: `Auto-synced from ${broker.name} Demat account (${mode === 'instant' ? '1-Click Direct Sync' : 'Kite/Broker API'})`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });

    // 3. Remove any previous holdings from this specific broker to prevent duplicates
    await Holding.deleteMany({ uid, source: broker.name });

    // 4. Insert newly synced demat holdings
    await Holding.insertMany(importedDocs);

    // 5. Update user's connected broker registry
    const connected = getUserBrokers(uid);
    const existingIdx = connected.findIndex((c) => c.brokerId === brokerId);

    const totalSyncedVal = importedDocs.reduce(
      (sum, h) => sum + h.quantity * h.currentPrice,
      0
    );

    const brokerRecord = {
      brokerId,
      brokerName: broker.name,
      clientId: clientId || `${brokerId.toUpperCase()}_${Math.floor(100000 + Math.random() * 900000)}`,
      lastSyncedAt: new Date(),
      holdingsCount: importedDocs.length,
      totalSyncedValue: Math.round(totalSyncedVal),
      mode,
    };

    if (existingIdx !== -1) {
      connected[existingIdx] = brokerRecord;
    } else {
      connected.push(brokerRecord);
    }

    return res.status(200).json({
      success: true,
      message: `Successfully connected ${broker.name} and synced ${importedDocs.length} demat holdings!`,
      broker: brokerRecord,
      syncedHoldings: importedDocs,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/broker/sync - Refresh all connected brokers with latest live market prices
router.post('/sync', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const connected = getUserBrokers(uid);

    if (connected.length === 0) {
      return res.status(400).json({
        error: 'No connected brokers found. Link Zerodha or Groww first.',
      });
    }

    const market = getLiveIndianMarketQuotes();
    const priceMap = new Map();
    market.tickers.forEach((t) => {
      priceMap.set(t.symbol, t.price);
    });

    let totalSyncedHoldings = 0;

    for (const brokerRec of connected) {
      const broker = BROKER_CONFIGS[brokerRec.brokerId];
      if (broker) {
        const userHoldings = await Holding.find({ uid, source: broker.name });
        for (const h of userHoldings) {
          const livePrice = priceMap.get(h.ticker) || h.currentPrice;
          const totalGain = (livePrice - h.buyPrice) * h.quantity;
          const gainPercent = h.buyPrice > 0 ? ((livePrice - h.buyPrice) / h.buyPrice) * 100 : 0;

          await Holding.findOneAndUpdate(
            { _id: h._id || h.id },
            {
              $set: {
                currentPrice: Math.round(livePrice * 100) / 100,
                gainLoss: Math.round(totalGain * 100) / 100,
                gainLossPercent: Math.round(gainPercent * 10) / 10,
                updatedAt: new Date(),
              },
            }
          );
          totalSyncedHoldings++;
        }
        brokerRec.lastSyncedAt = new Date();
      }
    }

    return res.status(200).json({
      success: true,
      message: `Re-synced ${totalSyncedHoldings} holdings across ${connected.length} connected broker accounts.`,
      lastSyncedAt: new Date(),
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/broker/disconnect/:brokerId - Disconnect a broker
router.delete('/disconnect/:brokerId', verifyAuth, async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { brokerId } = req.params;
    const { clearHoldings = 'true' } = req.query;

    const connected = getUserBrokers(uid);
    const brokerIdx = connected.findIndex((c) => c.brokerId === brokerId);

    if (brokerIdx === -1) {
      return res.status(404).json({ error: 'Broker connection not found' });
    }

    const brokerName = connected[brokerIdx].brokerName;
    connected.splice(brokerIdx, 1);

    if (clearHoldings === 'true') {
      await Holding.deleteMany({ uid, source: brokerName });
    }

    return res.status(200).json({
      success: true,
      message: `Disconnected ${brokerName} demat integration.`,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
