import express from 'express';
import cors from 'cors';
import roomRoutes from './routes/room.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import studentRoutes from './routes/student.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import roomChangeRoutes from './routes/roomChange.routes.js';
import allocationRoutes from './routes/allocation.routes.js';
import cookieParser from 'cookie-parser';

const app = express();
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true,
}));
app.use(cookieParser());

app.use(express.json());

app.use('/api/auth', authRoutes);

app.use('/api/admin', roomRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/student', studentRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin/complaints', complaintRoutes);
app.use('/api/room-changes', roomChangeRoutes);

app.use('/api/admin/room-changes', roomChangeRoutes);
app.use('/api/student/allocation', allocationRoutes);


app.get('/', (req, res) => {
  res.json({ message: 'MyDorm API is running' });
});

export default app;
