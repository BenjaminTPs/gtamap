import dotenv from 'dotenv';
import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import pool from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

const httpServer = http.createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('Client connecté en temps réel :', socket.id);

  socket.on('disconnect', () => {
    console.log('Client déconnecté :', socket.id);
  });
});

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('Connexion MySQL vérifiée avec succès.');

    httpServer.listen(PORT, HOST, () => {
      console.log(`Serveur API + Socket.io démarré sur http://${HOST}:${PORT}`);
    });
  } catch (error) {
    console.error('Échec du démarrage : MySQL inaccessible.', error.message);
    process.exit(1);
  }
}

startServer();