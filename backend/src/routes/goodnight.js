import { Router } from 'express';
import pool from '../config/db.js';
import { sendPushToPartner } from '../services/pushService.js';

const router = Router();

router.post('/goodnight', async (req, res) => {
  try {
    let senderId = req.user?.id;
    let senderName = req.user?.display_name;

    if (!senderId) {
      const slug =
        req.body?.slug ||
        req.user?.slug ||
        req.userSlug ||
        req.headers['x-user-slug'];

      if (!slug) {
        return res.status(401).json({ error: 'Utilisateur non identifié' });
      }

      const [[user]] = await pool.query(
        'SELECT id, slug, display_name FROM users WHERE slug = ? LIMIT 1',
        [slug]
      );

      if (!user) {
        return res.status(401).json({ error: 'Utilisateur non identifié' });
      }
      senderId = user.id;
      senderName = user.display_name;
    }

    const [insertResult] = await pool.query(
      'INSERT INTO goodnight_logs (sender_id) VALUES (?)',
      [senderId]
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

    const payload = {
      id: lastGoodnight?.id ?? insertResult.insertId,
      sender_slug: lastGoodnight?.sender_slug,
      sender_name: lastGoodnight?.sender_name,
      created_at: lastGoodnight?.created_at,
      last: lastGoodnight || null,
      total: Number(goodnightCount?.total) || 0,
    };

    const io = req.app.get('io');
    io?.emit('goodnight:sent', payload);

    const resolvedName = lastGoodnight?.sender_name || senderName || 'Ton partenaire';
    sendPushToPartner(senderId, {
      title: 'Carnet de bord',
      body: `${resolvedName} te souhaite bonne nuit 🌙`,
      url: '/gtamap/',
      tag: 'goodnight-ping',
    }).catch((err) => {
      console.error('Erreur push /api/goodnight :', err?.message || err);
    });

    res.status(201).json(payload);
  } catch (error) {
    console.error('Erreur POST /api/goodnight :', error.message);
    res.status(500).json({ error: 'Impossible d’enregistrer le bonne nuit' });
  }
});

export default router;