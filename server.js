import express from 'express';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;
const DATA_DIR = process.env.DATA_DIR || join(__dirname, 'data');
const DATA_FILE = join(DATA_DIR, 'coffee-data.json');

app.use(express.json());
app.use(express.static(join(__dirname, 'dist')));

async function initData() {
  if (!existsSync(DATA_DIR)) await mkdir(DATA_DIR, { recursive: true });
  if (!existsSync(DATA_FILE)) await writeFile(DATA_FILE, JSON.stringify({ beans: [], activeBean: null }, null, 2));
}

app.get('/api/data', async (req, res) => {
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('Read error:', err);
    res.json({ beans: [], activeBean: null });
  }
});

app.put('/api/data', async (req, res) => {
  try {
    await writeFile(DATA_FILE, JSON.stringify(req.body, null, 2));
    res.json({ ok: true });
  } catch (err) {
    console.error('Write error:', err);
    res.status(500).json({ error: 'Failed to save' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

await initData();
app.listen(PORT, '0.0.0.0', () => {
  console.log(`☕ Coffee Tracker running at http://0.0.0.0:${PORT}`);
  console.log(`   Data stored in: ${DATA_FILE}`);
});
