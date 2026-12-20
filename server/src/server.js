import mongoose from 'mongoose';
import app from './app.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  console.error('MONGO_URI and JWT_SECRET must be set in server/.env');
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
