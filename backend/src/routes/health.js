import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      db: 'connected',
    });
  } catch (error) {
    console.error('Erreur connexion MySQL :', error.message);
    res.status(500).json({
      status: 'error',
      db: 'disconnected',
      message: 'Impossible de joindre la base MySQL',
    });
  }
});

export default router;