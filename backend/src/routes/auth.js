import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.post('/auth/login', async (req, res) => {
  const { pin } = req.body;
  const expectedPin = process.env.APP_PIN || '1234';

  if (!pin || String(pin) !== String(expectedPin)) {
    return res.status(401).json({ error: 'Code PIN incorrect' });
  }

  try {
    const [users] = await pool.query(
      'SELECT id, slug, display_name, mood FROM users ORDER BY id ASC'
    );
    res.json({ ok: true, users });
  } catch (error) {
    console.error('Erreur /api/auth/login :', error.message);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

export default router;