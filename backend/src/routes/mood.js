import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

const ALLOWED_MOODS = ['happy', 'tired', 'sad', 'angry', 'proud', 'love', 'nostalgic', 'motivated', 'sick', 'stressed', 'missing', 'hungry'];

router.post('/mood', async (req, res) => {
  const { slug, mood, mood_note } = req.body;

  if (!slug || !ALLOWED_MOODS.includes(mood)) {
    return res.status(400).json({ error: 'Profil ou humeur invalide' });
  }

  const cleanNote =
    typeof mood_note === 'string' && mood_note.trim() !== ''
      ? mood_note.trim().slice(0, 140)
      : null;

  try {
    const [result] = await pool.query(
      `UPDATE users
       SET mood = ?, mood_note = ?, mood_updated_at = NOW()
       WHERE slug = ?`,
      [mood, cleanNote, slug]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    const [[updatedUser]] = await pool.query(
      'SELECT id, slug, display_name, mood, mood_note, mood_updated_at FROM users WHERE slug = ?',
      [slug]
    );

    const io = req.app.get('io');
    io?.emit('mood:updated', { user: updatedUser });

    res.json({ user: updatedUser });
  } catch (error) {
    console.error('Erreur /api/mood :', error.message);
    res.status(500).json({ error: 'Impossible de mettre à jour l’humeur' });
  }
});

export default router;