function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function resolveApiBaseUrl(apiBaseUrl) {
  const raw = (apiBaseUrl || import.meta.env.VITE_API_URL || 'http://localhost:3000')
    .trim()
    .replace(/\/+$/, '');
  return raw.endsWith('/api') ? raw : `${raw}/api`;
}

export async function enablePushNotifications(apiBaseUrl, authHeaders = {}, userId = null) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Notifications push non supportées sur cet appareil.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Permission de notification refusée.');
  }

  const base = resolveApiBaseUrl(apiBaseUrl);
  const keyRes = await fetch(`${base}/push/vapid-public-key`, {
    headers: authHeaders,
  });

  if (!keyRes.ok) {
    throw new Error('Impossible de récupérer la clé VAPID.');
  }

  const { publicKey } = await keyRes.json();
  if (!publicKey) {
    throw new Error('Clé VAPID publique manquante côté serveur.');
  }

  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const subRes = await fetch(`${base}/push/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify({
      subscription,
      ...(userId ? { userId } : {}),
    }),
  });

  if (!subRes.ok) {
    throw new Error("Impossible d'enregistrer l'abonnement push.");
  }

  return subscription;
}