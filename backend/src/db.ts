import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'waitlist.json');

export interface WaitlistEntry {
  name: string;
  email: string;
  businessType: string;
  language: string;
  timestamp: string;
}

function ensureDbExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

export function getWaitlistEntries(): WaitlistEntry[] {
  ensureDbExists();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as WaitlistEntry[];
  } catch (error) {
    console.error('Error reading waitlist database:', error);
    return [];
  }
}

export function addWaitlistEntry(entry: Omit<WaitlistEntry, 'timestamp'>): WaitlistEntry {
  ensureDbExists();
  const entries = getWaitlistEntries();
  
  // Check if email already exists
  const existing = entries.find(e => e.email.toLowerCase() === entry.email.toLowerCase());
  if (existing) {
    return existing;
  }

  const newEntry: WaitlistEntry = {
    ...entry,
    timestamp: new Date().toISOString()
  };

  entries.push(newEntry);
  fs.writeFileSync(DB_FILE, JSON.stringify(entries, null, 2), 'utf-8');
  return newEntry;
}

export function getWaitlistCount(): number {
  return getWaitlistEntries().length;
}
