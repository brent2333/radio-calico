const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS song_ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      song_id TEXT NOT NULL,
      user_fingerprint TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating IN (1, -1)),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(song_id, user_fingerprint)
    )`);
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/users', (req, res) => {
  db.all('SELECT * FROM users', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ users: rows });
    }
  });
});

app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }
  
  db.run('INSERT INTO users (name, email) VALUES (?, ?)', [name, email], function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
    } else {
      res.json({ id: this.lastID, name, email });
    }
  });
});

app.get('/api/ratings/:songId', (req, res) => {
  const { songId } = req.params;
  
  db.all(`
    SELECT 
      COUNT(CASE WHEN rating = 1 THEN 1 END) as thumbs_up,
      COUNT(CASE WHEN rating = -1 THEN 1 END) as thumbs_down
    FROM song_ratings 
    WHERE song_id = ?
  `, [songId], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      const ratings = rows[0] || { thumbs_up: 0, thumbs_down: 0 };
      res.json(ratings);
    }
  });
});

app.post('/api/ratings', (req, res) => {
  const { songId, userFingerprint, rating } = req.body;
  
  if (!songId || !userFingerprint || !rating || ![1, -1].includes(rating)) {
    return res.status(400).json({ error: 'songId, userFingerprint, and rating (1 or -1) are required' });
  }
  
  db.run(`
    INSERT OR REPLACE INTO song_ratings (song_id, user_fingerprint, rating) 
    VALUES (?, ?, ?)
  `, [songId, userFingerprint, rating], function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
    } else {
      res.json({ success: true });
    }
  });
});

app.get('/api/user-rating/:songId/:userFingerprint', (req, res) => {
  const { songId, userFingerprint } = req.params;
  
  db.get(`
    SELECT rating FROM song_ratings 
    WHERE song_id = ? AND user_fingerprint = ?
  `, [songId, userFingerprint], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ rating: row ? row.rating : null });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});