import { Router } from 'express';
import { prisma } from '../prisma';
import { hash, compare } from '../utils/hash';
import { sign } from '../utils/jwt';

export const router = Router();

router.post('/signup', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: 'email in use' });

  const user = await prisma.user.create({ data: { email, password: await hash(password) } });
  const accessToken = sign({ id: user.id, email: user.email });
  res.json({ accessToken });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await compare(password, user.password))) {
    return res.status(401).json({ error: 'invalid credentials' });
  }
  const accessToken = sign({ id: user.id, email: user.email });
  res.json({ accessToken });
});
