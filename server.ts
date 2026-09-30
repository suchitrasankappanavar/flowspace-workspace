import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  department: string;
  bio: string;
  avatarInitials: string;
  joinedAt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  sessions: Record<string, string>; // token -> userId
  itemsByUser: Record<string, any[]>;
  settingsByUser: Record<string, any>;
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_flowspace_salt_2026').digest('hex');
}

function ensureDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const demoUser: StoredUser = {
      id: 'usr-1001',
      name: 'Alex Rivera',
      email: 'alex.rivera@flowspace.io',
      passwordHash: hashPassword('DemoPass123!'),
      role: 'Lead Product Operations',
      department: 'Product & Strategy',
      bio: 'Focused on building streamlined operational workflows, cross-functional roadmaps, and high-clarity execution systems.',
      avatarInitials: 'AR',
      joinedAt: '2025-01-15',
    };
    const initialDb: DatabaseSchema = {
      users: [demoUser],
      sessions: {},
      itemsByUser: {},
      settingsByUser: {},
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    return { users: [], sessions: {}, itemsByUser: {}, settingsByUser: {} };
  }
}

function saveDatabase(db: DatabaseSchema) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, role, department } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const db = ensureDatabase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const parts = String(name).trim().split(/\s+/);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : String(name).slice(0, 2).toUpperCase();

    const newUser: StoredUser = {
      id: 'usr-' + Date.now(),
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
      role: role ? String(role).trim() : 'Workspace Member',
      department: department ? String(department).trim() : 'General Operations',
      bio: 'Using FlowSpace to organize projects, track milestones, and manage daily workflows.',
      avatarInitials: initials,
      joinedAt: new Date().toISOString().split('T')[0],
    };

    db.users.push(newUser);
    const token = crypto.randomBytes(24).toString('hex');
    db.sessions[token] = newUser.id;
    saveDatabase(db);

    const { passwordHash: _, ...safeUser } = newUser;
    res.status(201).json({ user: safeUser, token });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, isDemo } = req.body;
    const db = ensureDatabase();

    if (isDemo) {
      let demoUser = db.users.find((u) => u.email === 'alex.rivera@flowspace.io');
      if (!demoUser) {
        demoUser = {
          id: 'usr-1001',
          name: 'Alex Rivera',
          email: 'alex.rivera@flowspace.io',
          passwordHash: hashPassword('DemoPass123!'),
          role: 'Lead Product Operations',
          department: 'Product & Strategy',
          bio: 'Focused on building streamlined operational workflows, cross-functional roadmaps, and high-clarity execution systems.',
          avatarInitials: 'AR',
          joinedAt: '2025-01-15',
        };
        db.users.push(demoUser);
      }
      const token = crypto.randomBytes(24).toString('hex');
      db.sessions[token] = demoUser.id;
      saveDatabase(db);
      const { passwordHash: _, ...safeUser } = demoUser;
      res.json({ user: safeUser, token });
      return;
    }

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both email and password.' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || user.passwordHash !== hashPassword(String(password))) {
      res.status(401).json({ error: 'Invalid email or password. Try the demo account or register a new account.' });
      return;
    }

    const token = crypto.randomBytes(24).toString('hex');
    db.sessions[token] = user.id;
    saveDatabase(db);

    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
  });

  // Update User Profile
  app.put('/api/profile', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const db = ensureDatabase();
    const userId = db.sessions[token] || req.body.id || 'usr-1001';

    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }

    const { name, email, role, department, bio } = req.body;
    const updatedName = name ? String(name).trim() : db.users[userIndex].name;
    const parts = updatedName.split(/\s+/);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : updatedName.slice(0, 2).toUpperCase();

    db.users[userIndex] = {
      ...db.users[userIndex],
      name: updatedName,
      email: email ? String(email).trim().toLowerCase() : db.users[userIndex].email,
      role: role !== undefined ? String(role).trim() : db.users[userIndex].role,
      department: department !== undefined ? String(department).trim() : db.users[userIndex].department,
      bio: bio !== undefined ? String(bio).trim() : db.users[userIndex].bio,
      avatarInitials: initials,
    };

    saveDatabase(db);
    const { passwordHash: _, ...safeUser } = db.users[userIndex];
    res.json({ user: safeUser });
  });

  // Sync Workspace Items
  app.get('/api/items', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const db = ensureDatabase();
    const userId = db.sessions[token] || 'usr-1001';
    const items = db.itemsByUser[userId] || null;
    res.json({ items });
  });

  app.post('/api/items/sync', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const db = ensureDatabase();
    const userId = db.sessions[token] || 'usr-1001';
    if (Array.isArray(req.body.items)) {
      db.itemsByUser[userId] = req.body.items;
      saveDatabase(db);
    }
    res.json({ status: 'synced', count: db.itemsByUser[userId]?.length || 0 });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FlowSpace Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
