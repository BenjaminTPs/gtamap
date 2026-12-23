import { Router } from 'express';
import {
  getVapidPublicKey,
  removePushSubscription,
  savePushSubscription,
} from '../services/pushService.js';

const router = Router();

router.get('/push/vapid-public-key', (req, res) => {
  res.json({ publicKey: getVapidPublicKey() });
});

router.post('/push/subscribe', async (req, res) => {
  try {
    const userId = req.user?.id || req.body.userId;
    const { subscription } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Utilisateur non identifié.' });
    }

    await savePushSubscription(userId, subscription, req.headers['user-agent'] || '');
    return res.status(201).json({ ok: true });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

router.post('/push/unsubscribe', async (req, res) => {
  await removePushSubscription(req.body?.endpoint);
  return res.json({ ok: true });
});

export default router;