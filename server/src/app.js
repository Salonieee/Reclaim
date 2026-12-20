import express from 'express';
import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import claimRoutes from './routes/claimRoutes.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
