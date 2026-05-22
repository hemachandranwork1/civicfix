import express from 'express';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import issueRoutes from './routes/issues.js';
import adminRoutes from './routes/admin.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) =>
  res.json({ status: 'ok', time: new Date() })
);

app.listen(3000, '0.0.0.0', () => {
  console.log('CivicFix backend → http://0.0.0.0:3000');
  console.log('Phone demo      → http://YOUR_LAPTOP_IP:3000');
});
