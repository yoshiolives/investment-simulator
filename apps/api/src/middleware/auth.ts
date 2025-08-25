import { Request, Response, NextFunction } from 'express';
import { verify } from '../utils/jwt';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try {
    const token = h.slice('Bearer '.length);
    (req as any).user = verify(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}
