import express from 'express';
import cors from 'cors';
import roomRoutes from './routes/room.routes.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/admin', roomRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'MyDorm API is running' });
});

export default app;