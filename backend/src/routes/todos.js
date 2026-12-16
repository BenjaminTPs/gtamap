import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/todos', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        t.id,
        t.title,
        t.is_done,
        t.created_at,
        u.slug AS created_by_slug,
        u.display_name AS created_by_name
      FROM todo_items t
      LEFT JOIN users u ON u.id = t.created_by
      ORDER BY t.is_done ASC, t.created_at DESC, t.id DESC
    `);

    res.json({ todos: rows });
  } catch (error) {
    console.error('Erreur GET /api/todos :', error.message);
    res.status(500).json({ error: 'Impossible de charger la liste' });
  }
});

router.post('/todos', async (req, res) => {
  const { title, created_by_slug } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Le titre est requis' });
  }

  try {
    let createdById = null;
    if (created_by_slug) {
      const [[user]] = await pool.query(
        'SELECT id FROM users WHERE slug = ?',
        [created_by_slug]
      );
      if (user) createdById = user.id;
    }

    const [result] = await pool.query(
      'INSERT INTO todo_items (title, is_done, created_by) VALUES (?, FALSE, ?)',
      [title.trim().slice(0, 200), createdById]
    );

    const [[newTodo]] = await pool.query(
      `SELECT
        t.id,
        t.title,
        t.is_done,
        t.created_at,
        u.slug AS created_by_slug,
        u.display_name AS created_by_name
      FROM todo_items t
      LEFT JOIN users u ON u.id = t.created_by
      WHERE t.id = ?`,
      [result.insertId]
    );

    const io = req.app.get('io');
    io?.emit('todo:created', { todo: newTodo });

    res.status(201).json({ todo: newTodo });
  } catch (error) {
    console.error('Erreur POST /api/todos :', error.message);
    res.status(500).json({ error: 'Impossible d’ajouter l’élément' });
  }
});

router.patch('/todos/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { is_done } = req.body;

  if (!id || typeof is_done !== 'boolean') {
    return res.status(400).json({ error: 'Paramètres invalides' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE todo_items SET is_done = ? WHERE id = ?',
      [is_done, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }

    const io = req.app.get('io');
    io?.emit('todo:toggled', { id, is_done });

    res.json({ id, is_done });
  } catch (error) {
    console.error('Erreur PATCH /api/todos/:id :', error.message);
    res.status(500).json({ error: 'Impossible de mettre à jour l’élément' });
  }
});

router.delete('/todos/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID invalide' });
  }

  try {
    const [result] = await pool.query('DELETE FROM todo_items WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }

    const io = req.app.get('io');
    io?.emit('todo:deleted', { id });

    res.json({ deleted: true, id });
  } catch (error) {
    console.error('Erreur DELETE /api/todos/:id :', error.message);
    res.status(500).json({ error: 'Impossible de supprimer l’élément' });
  }
});

export default router;