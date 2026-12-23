import webpush from 'web-push';
import pool from '../config/db.js';

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || 'mailto:contact@example.com';

const isPushConfigured = Boolean(publicKey && privateKey);

if (isPushConfigured) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export function getVapidPublicKey() {
  return publicKey || '';
}

export async function savePushSubscription(userId, subscription, userAgent = '') {
  const { endpoint, keys } = subscription || {};
  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    throw new Error('Abonnement push invalide.');
  }

  await pool.query(
    `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       user_id = VALUES(user_id),
       p256dh = VALUES(p256dh),
       auth = VALUES(auth),
       user_agent = VALUES(user_agent)`,
    [userId, endpoint, keys.p256dh, keys.auth, userAgent.slice(0, 255)]
  );
}

export async function removePushSubscription(endpoint) {
  if (!endpoint) return;
  await pool.query('DELETE FROM push_subscriptions WHERE endpoint = ?', [endpoint]);
}

export async function sendPushToPartner(senderUserId, payload) {
  if (!isPushConfigured) return;

  // Envoie à tous les abonnements des autres utilisateurs (ou du partenaire)
  const [rows] = await pool.query(
    `SELECT id, endpoint, p256dh, auth
     FROM push_subscriptions
     WHERE user_id <> ?`,
    [senderUserId]
  );

  const body = JSON.stringify(payload);
  const options = { TTL: 90 * 60 }; // 1h30 de rétention côté push service

  await Promise.all(
    rows.map(async (row) => {
      const subscription = {
        endpoint: row.endpoint,
        keys: { p256dh: row.p256dh, auth: row.auth },
      };

      try {
        await webpush.sendNotification(subscription, body, options);
      } catch (err) {
        // 404 / 410 = abonnement expiré ou révoqué côté navigateur/APNs
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await pool.query('DELETE FROM push_subscriptions WHERE id = ?', [row.id]);
        } else {
          console.error('Erreur envoi Web Push :', err?.statusCode || err?.message || err);
        }
      }
    })
  );
}