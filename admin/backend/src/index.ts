import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import Waitlist from './models/Waitlist.js';
import Campaign from './models/Campaign.js';

const app = express();
const PORT = process.env.PORT || 3002;
const ADMIN_KEY = process.env.ADMIN_SECRET_KEY || 'aetrix_admin_2024';

// ── CORS ─────────────────────────────────────────────────────────────────────
const corsOptions = {
  origin: process.env.ADMIN_FRONTEND_URL ? process.env.ADMIN_FRONTEND_URL.split(',') : '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-admin-key'],
};
app.use(cors(corsOptions));
app.use(express.json());

// ── Logger ────────────────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ── Auth middleware ───────────────────────────────────────────────────────────
function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-admin-key'];
  if (key !== ADMIN_KEY) {
    res.status(401).json({ error: 'Unauthorized. Invalid admin key.' });
    return;
  }
  next();
}

// ── POST /api/admin/login ─────────────────────────────────────────────────────
app.post('/api/admin/login', (req: Request, res: Response): void => {
  const { key } = req.body;
  if (key === ADMIN_KEY) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid admin key.' });
  }
});

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
app.get('/api/admin/stats', requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [totalWaitlist, totalCampaigns, languageBreakdown, campaignLangBreakdown, recentSignups] = await Promise.all([
      Waitlist.countDocuments(),
      Campaign.countDocuments(),
      Waitlist.aggregate([{ $group: { _id: '$language', count: { $sum: 1 } } }]),
      Campaign.aggregate([{ $group: { _id: '$language', count: { $sum: 1 } } }]),
      Waitlist.find().sort({ createdAt: -1 }).limit(5).select('name email businessType createdAt'),
    ]);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todaySignups = await Waitlist.countDocuments({ createdAt: { $gte: todayStart } });

    res.json({ totalWaitlist, totalCampaigns, todaySignups, languageBreakdown, campaignLangBreakdown, recentSignups });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
});

// ── GET /api/admin/waitlist ───────────────────────────────────────────────────
app.get('/api/admin/waitlist', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search = '', sort = 'createdAt', order = 'desc', page = '1', limit = '50' } = req.query;

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { businessType: { $regex: search, $options: 'i' } },
      ];
    }

    const sortObj: Record<string, 1 | -1> = { [sort as string]: order === 'asc' ? 1 : -1 };
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [entries, total] = await Promise.all([
      Waitlist.find(query).sort(sortObj).skip(skip).limit(parseInt(limit as string)).lean(),
      Waitlist.countDocuments(query),
    ]);

    res.json({ entries, total, page: parseInt(page as string), limit: parseInt(limit as string) });
  } catch (error) {
    console.error('Admin waitlist error:', error);
    res.status(500).json({ error: 'Failed to fetch waitlist.' });
  }
});

// ── GET /api/admin/campaigns ──────────────────────────────────────────────────
app.get('/api/admin/campaigns', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search = '', sort = 'createdAt', order = 'desc', page = '1', limit = '50' } = req.query;

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { businessName: { $regex: search, $options: 'i' } },
        { businessType: { $regex: search, $options: 'i' } },
        { language: { $regex: search, $options: 'i' } },
      ];
    }

    const sortObj: Record<string, 1 | -1> = { [sort as string]: order === 'asc' ? 1 : -1 };
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [campaigns, total] = await Promise.all([
      Campaign.find(query).sort(sortObj).skip(skip).limit(parseInt(limit as string)).lean(),
      Campaign.countDocuments(query),
    ]);

    res.json({ campaigns, total, page: parseInt(page as string), limit: parseInt(limit as string) });
  } catch (error) {
    console.error('Admin campaigns error:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns.' });
  }
});

// ── Start Server ──────────────────────────────────────────────────────────────
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🛡️  Admin backend running on http://localhost:${PORT}`);
  });
}

startServer();
