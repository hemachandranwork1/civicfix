import { Router } from 'express';
import db from '../db/database.js';
import { verifyToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.get('/', verifyToken, (req, res) => {
  const { category, status, search } = req.query;
  let query = `
    SELECT i.*, u.name as reporter_name,
    (SELECT COUNT(*) FROM votes WHERE issue_id = i.id) as vote_count
    FROM issues i JOIN users u ON i.user_id = u.id WHERE 1=1
  `;
  const params = [];
  if (category) { query += ' AND i.category = ?'; params.push(category); }
  if (status) { query += ' AND i.status = ?'; params.push(status); }
  if (search) { query += ' AND (i.title LIKE ? OR i.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  query += ' ORDER BY i.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

router.get('/my', verifyToken, (req, res) => {
  const issues = db.prepare(`
    SELECT i.*, (SELECT COUNT(*) FROM votes WHERE issue_id = i.id) as vote_count
    FROM issues i WHERE i.user_id = ? ORDER BY i.created_at DESC
  `).all(req.user.id);
  res.json(issues);
});

router.post('/', verifyToken, upload.single('image'), (req, res) => {
  const { title, description, category, latitude, longitude, address } = req.body;
  if (!title || !description || !category)
    return res.status(400).json({ error: 'title, description, category required' });

  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  const stmt = db.prepare(`
    INSERT INTO issues (title, description, category, image_url, latitude, longitude, address, user_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(title, description, category, image_url, latitude, longitude, address, req.user.id);
  db.prepare('INSERT INTO status_history (issue_id, new_status, changed_by) VALUES (?, ?, ?)')
    .run(result.lastInsertRowid, 'Reported', req.user.id);
  res.status(201).json(db.prepare('SELECT * FROM issues WHERE id = ?').get(result.lastInsertRowid));
});

router.get('/:id', verifyToken, (req, res) => {
  const issue = db.prepare(`
    SELECT i.*, u.name as reporter_name
    FROM issues i JOIN users u ON i.user_id = u.id WHERE i.id = ?
  `).get(req.params.id);
  if (!issue) return res.status(404).json({ error: 'Not found' });
  const comments = db.prepare(`
    SELECT c.*, u.name as author_name FROM comments c
    JOIN users u ON c.user_id = u.id WHERE c.issue_id = ? ORDER BY c.created_at ASC
  `).all(req.params.id);
  res.json({ ...issue, comments });
});

router.get('/:id/timeline', verifyToken, (req, res) => {
  const history = db.prepare(`
    SELECT sh.*, u.name as changed_by_name FROM status_history sh
    JOIN users u ON sh.changed_by = u.id WHERE sh.issue_id = ? ORDER BY sh.created_at ASC
  `).all(req.params.id);
  res.json(history);
});

router.post('/:id/vote', verifyToken, (req, res) => {
  try {
    db.prepare('INSERT INTO votes (issue_id, user_id) VALUES (?, ?)').run(req.params.id, req.user.id);
    db.prepare('UPDATE issues SET vote_count = vote_count + 1 WHERE id = ?').run(req.params.id);
    res.json({ voted: true });
  } catch {
    db.prepare('DELETE FROM votes WHERE issue_id = ? AND user_id = ?').run(req.params.id, req.user.id);
    db.prepare('UPDATE issues SET vote_count = MAX(0, vote_count - 1) WHERE id = ?').run(req.params.id);
    res.json({ voted: false });
  }
});

router.post('/:id/comments', verifyToken, (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'content required' });
  const result = db.prepare('INSERT INTO comments (issue_id, user_id, content) VALUES (?, ?, ?)')
    .run(req.params.id, req.user.id, content);
  res.status(201).json(db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid));
});

export default router;
