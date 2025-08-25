import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';

export const router = Router();
router.use(requireAuth);

// GET /strategies
router.get('/', async (req, res) => {
  const userId = (req as any).user.id;
  const strategies = await prisma.strategy.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
  res.json(strategies);
});

// POST /strategies
router.post('/', async (req, res) => {
  const userId = (req as any).user.id;
  const { name, symbol, method, startDate, endDate, contribution, frequency } = req.body ?? {};
  if (!name || !symbol || !method || !startDate || !endDate || !contribution) {
    return res.status(400).json({ error: 'missing fields' });
  }
  const s = await prisma.strategy.create({
    data: {
      userId,
      name,
      symbol,
      method,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      contribution,
      frequency
    }
  });
  res.status(201).json(s);
});
