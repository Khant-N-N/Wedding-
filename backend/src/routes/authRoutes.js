import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const validEmail = typeof email === 'string' && email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase();
  const validPassword = typeof password === 'string' && process.env.ADMIN_PASSWORD_HASH
    ? await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH)
    : false;

  if (!validEmail || !validPassword) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }

  const token = jwt.sign({ role: 'admin', email: process.env.ADMIN_EMAIL }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
  return res.json({ token, email: process.env.ADMIN_EMAIL });
});

export default router;
