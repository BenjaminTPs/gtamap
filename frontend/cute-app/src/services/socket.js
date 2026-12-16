import { io } from 'socket.io-client';

function resolveSocketUrl() {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
  }
  const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
  return `${protocol}//${window.location.hostname}:3000`;
}

export const socket = io(resolveSocketUrl(), {
  autoConnect: false,
  transports: ['websocket', 'polling'],
});