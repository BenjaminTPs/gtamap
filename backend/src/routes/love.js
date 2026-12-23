import { Router } from 'express';
import pool from '../config/db.js';
import { sendPushToPartner } from '../services/pushService.js';

const router = Router();

router.post('/love', async (req, res) => {
  const { sender_slug } = req.body;

  if (!sender_slug) {
    return res.status(400).json({ error: 'sender_slug requis' });
  }

  try {
    const [[sender]] = await pool.query(
      'SELECT id, slug, display_name FROM users WHERE slug = ?',
      [sender_slug]
    );

    if (!sender) {
      return res.status(404).json({ error: 'Expéditeur introuvable' });
    }

    const [insertResult] = await pool.query(
      'INSERT INTO love_logs (sender_id) VALUES (?)',
      [sender.id]
    );

    const [[loveCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM love_logs'
    );

    const payload = {
      id: insertResult.insertId,
      sender_slug: sender.slug,
      sender_name: sender.display_name,
      created_at: new Date().toISOString(),
      total: Number(loveCount?.total) || 1,
    };

    const io = req.app.get('io');
    io?.emit('love:sent', payload);

    sendPushToPartner(sender.id, {
      title: 'Carnet de bord',
      body: `${sender.display_name} t’envoie un Je t’aime ♥`,
      url: '/gtamap/',
      tag: 'love-ping',
    }).catch((err) => {
      console.error('Erreur push /api/love :', err?.message || err);
    });

    res.status(201).json(payload);
  } catch (error) {
    console.error('Erreur /api/love :', error.message);
    res.status(500).json({ error: 'Impossible d’enregistrer le Je t’aime' });
  }
});

export default router;