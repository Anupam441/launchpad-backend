/* ==========================================================================
   LAUNCHPAD HACKATHON — simple backend
   Saves registration form submissions to data/registrations.json
   No external database needed — file-based storage, good for learning
   and small events. Swap readData()/writeData() for a real DB later.
   ========================================================================== */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data', 'registrations.json');

app.use(cors());
app.use(express.json());

/* ---------- tiny file-based "database" ---------- */
function readData() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf-8').trim();
  return raw ? JSON.parse(raw) : [];
}
function writeData(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/* ---------- routes ---------- */

// health check — open http://localhost:4000/api/health in a browser to test
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Backend is running' });
});

// submit a registration (called by the form on index.html)
app.post('/api/register', (req, res) => {
  const { teamName, leaderName, email, college, track, members } = req.body || {};

  if (!teamName || !leaderName || !email) {
    return res.status(400).json({ error: 'teamName, leaderName and email are required.' });
  }

  const data = readData();

  // simple duplicate check by email
  if (data.some(r => r.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: 'This email has already registered a team.' });
  }

  const entry = {
    id: Date.now().toString(),
    teamName: String(teamName).trim(),
    leaderName: String(leaderName).trim(),
    email: String(email).trim(),
    college: (college || '').trim(),
    track: (track || '').trim(),
    members: (members || '').trim(),
    submittedAt: new Date().toISOString()
  };

  data.push(entry);
  writeData(data);

  res.status(201).json({ message: 'Registered successfully!', entry });
});

// list all registrations — simple "admin view"
// open http://localhost:4000/api/registrations in a browser to see submissions
app.get('/api/registrations', (req, res) => {
  res.json(readData());
});

app.listen(PORT, () => {
  console.log(`✅ Launchpad backend running at http://localhost:${PORT}`);
  console.log(`   Try it: http://localhost:${PORT}/api/health`);
});
