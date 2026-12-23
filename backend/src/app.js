import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import homeRouter from './routes/home.js';
import moodRouter from './routes/mood.js';
import loveRouter from './routes/love.js';
import todosRouter from './routes/todos.js';
import goodnightRouter from './routes/goodnight.js'
import pushRouter from './routes/push.js'

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());
 
app.use('/api', healthRouter);
app.use('/api', authRouter);
app.use('/api', homeRouter);
app.use('/api', moodRouter);
app.use('/api', loveRouter);
app.use('/api', todosRouter);
app.use('/api', goodnightRouter);
app.use('/api', pushRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});

export default app;