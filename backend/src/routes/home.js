import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/home', async (req, res) => {
  try {
    const [[config]] = await pool.query(
      'SELECT start_date, app_title FROM couple_config WHERE id = 1'
    );

    const [users] = await pool.query(
      'SELECT id, slug, display_name, mood, mood_note, mood_updated_at FROM users ORDER BY id ASC'
    );

    const [[lastLove]] = await pool.query(`
      SELECT l.id, l.created_at, u.slug AS sender_slug, u.display_name AS sender_name
      FROM love_logs l
      JOIN users u ON u.id = l.sender_id
      ORDER BY l.created_at DESC, l.id DESC
      LIMIT 1
    `);

    const [[loveCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM love_logs'
    );

    const [[lastGoodnight]] = await pool.query(`
      SELECT g.id, g.created_at, u.slug AS sender_slug, u.display_name AS sender_name
      FROM goodnight_logs g
      JOIN users u ON u.id = g.sender_id
      ORDER BY g.created_at DESC, g.id DESC
      LIMIT 1
    `);

    const [[goodnightCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM goodnight_logs'
    );

    res.json({
      config: config,
      users,
      love: {
        last: lastLove || null,
        total: loveCount?.total ?? 0,
      },
      goodnight: {
        last: lastGoodnight || null,
        total: goodnightCount?.total ?? 0,
      },
    });
  } catch (error) {
    console.error('Erreur /api/home :', error.message);
    res.status(500).json({ error: 'Impossible de charger l’accueil' });
  }
});

export default router;