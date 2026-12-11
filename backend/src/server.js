import dotenv from 'dotenv';
import app from './app.js';
import pool from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('Connexion MySQL vérifiée avec succès.');

    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Échec du démarrage : MySQL inaccessible.', error.message);
    process.exit(1);
  }
}

startServer();