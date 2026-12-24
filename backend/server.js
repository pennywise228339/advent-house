require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const Redis = require('ioredis');

const app = express();
const PORT = process.env.PORT || 3000;
const TOTAL = 30;
const KEY = 'advent:opened';

let redis = null;
if (process.env.UPSTASH_REDIS_URL) {
  redis = new Redis(process.env.UPSTASH_REDIS_URL);
  redis.on('error', (e) => console.error('Redis error:', e.message));
}

let memoryState = Array(TOTAL).fill(false);

async function loadState() {
  if (!redis) return memoryState;
  const raw = await redis.get(KEY);
  if (!raw) return Array(TOTAL).fill(false);
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) && arr.length === TOTAL ? arr : Array(TOTAL).fill(false);
  } catch {
    return Array(TOTAL).fill(false);
  }
}

async function saveState(state) {
  if (!redis) { memoryState = state; return; }
  await redis.set(KEY, JSON.stringify(state));
}

app.use(cors());
app.use(express.json());

app.get('/api/state', async (req, res) => {
  try {
    res.json({ opened: await loadState() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/open', async (req, res) => {
  try {
    const { day } = req.body;
    if (!Number.isInteger(day) || day < 1 || day > TOTAL) {
      return res.status(400).json({ error: 'Invalid day' });
    }
    const state = await loadState();
    state[day - 1] = true;
    await saveState(state);
    res.json({ opened: state });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/close', async (req, res) => {
  try {
    const { day } = req.body;
    if (!Number.isInteger(day) || day < 1 || day > TOTAL) {
      return res.status(400).json({ error: 'Invalid day' });
    }
    const state = await loadState();
    state[day - 1] = false;
    await saveState(state);
    res.json({ opened: state });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/reset', async (req, res) => {
  try {
    const state = Array(TOTAL).fill(false);
    await saveState(state);
    res.json({ opened: state });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.listen(PORT, () => console.log(`Advent house on http://localhost:${PORT}`));