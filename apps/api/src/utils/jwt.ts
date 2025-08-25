import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET!;
export const sign = (payload: object) => jwt.sign(payload, SECRET, { expiresIn: '1h' });
export const verify = (token: string) => jwt.verify(token, SECRET) as { id: string; email: string };
