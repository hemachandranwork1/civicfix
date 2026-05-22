import { Router } from 'express';
import db from '../db/database.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/issues', verifyAdmin, (req, res) => {
  const issues = db.prepare(`
        SELECT i.*, u.name as reporter_name,
        (SELECT COUNT(*) FROM votes WHERE issue_id = i.id) as vote_count
        FROM issues i JOIN users u ON i.user_id = u.id
        ORDER BY i.created_at DESC
    `).all();
  res.json(issues);
});

router.put('/issues/:id/status', verifyAdmin, (req, res) => {
  const { status, priority, note } = req.body;
  const issue = db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id);
  if (!issue) return res.status(404).json({ error: 'Not found' });

  db.prepare(`
        UPDATE issues SET status = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status || issue.status, priority || issue.priority, req.params.id);

  db.prepare(`
        INSERT INTO status_history (issue_id, old_status, new_status, changed_by, note)
        VALUES (?, ?, ?, ?, ?)
    `).run(req.params.id, issue.status, status || issue.status, req.user.id, note || null);

  res.json(db.prepare('SELECT * FROM issues WHERE id = ?').get(req.params.id));
});

router.get('/analytics', verifyAdmin, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM issues').get();
  const byStatus = db.prepare(
    'SELECT status, COUNT(*) as count FROM issues GROUP BY status'
  ).all();
  const byCategory = db.prepare(
    'SELECT category, COUNT(*) as count FROM issues GROUP BY category'
  ).all();
  const resolved = db.prepare(
    "SELECT COUNT(*) as count FROM issues WHERE status = 'Resolved'"
  ).get();
  const recent = db.prepare(`
        SELECT * FROM (
            SELECT DATE(created_at) as date, COUNT(*) as count
            FROM issues
            GROUP BY DATE(created_at)
            ORDER BY date DESC
            LIMIT 14
        ) ORDER BY date ASC
    `).all();
  res.json({
    total: total.count,
    resolved: resolved.count,
    byStatus,
    byCategory,
    recent
  });
});

router.delete('/issues/:id', verifyAdmin, (req, res) => {
  db.prepare('DELETE FROM votes WHERE issue_id = ?').run(req.params.id);
  db.prepare('DELETE FROM comments WHERE issue_id = ?').run(req.params.id);
  db.prepare('DELETE FROM status_history WHERE issue_id = ?').run(req.params.id);
  db.prepare('DELETE FROM issues WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

export default router;
