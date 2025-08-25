import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { loadSymbolPrices, filterRange } from '../utils/readPrices';
import { backtestLumpSum, backtestDcaMonthly } from '../utils/backtest';

export const router = Router();
router.use(requireAuth);

// POST /backtest/:strategyId
router.post('/:strategyId', async (req, res) => {
  const userId = (req as any).user.id;
  const { strategyId } = req.params;

  const strategy = await prisma.strategy.findFirst({
    where: { id: strategyId, userId }
  });
  if (!strategy) return res.status(404).json({ error: 'strategy not found' });

  try {
    const pricesAll = await loadSymbolPrices(strategy.symbol);
    const start = strategy.startDate.toISOString().slice(0, 10);
    const end = strategy.endDate.toISOString().slice(0, 10);
    const prices = filterRange(pricesAll, start, end);

    let result;
    if (strategy.method === 'LUMP_SUM') {
      result = backtestLumpSum(prices, strategy.contribution);
    } else {
      // DCA needs frequency; we’ll default to monthly behavior here
      result = backtestDcaMonthly(prices, strategy.contribution);
    }

    // persist run (optional but nice)
    const run = await prisma.backtestRun.create({
      data: {
        strategyId: strategy.id,
        initialInvest: strategy.contribution,
        totalInvested: result.totalInvested,
        sharesOwned: result.sharesOwned,
        finalValue: Math.round(result.finalValue),
        returnsPct: result.returnsPct,
        equityCurve: result.equityCurve as any
      }
    });

    res.json({ runId: run.id, ...result });
  } catch (e: any) {
    res.status(500).json({ error: e.message ?? 'failed to backtest' });
  }
});
