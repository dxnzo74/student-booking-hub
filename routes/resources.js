const express = require('express');
const { getDB } = require('../db/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

/* ──────────────────────────────────────────────
   GET /api/resources
   Retourne toutes les ressources (triées par type)
────────────────────────────────────────────── */
router.get('/', authMiddleware, (req, res) => {
  const db        = getDB();
  const resources = db
    .prepare('SELECT * FROM resources ORDER BY type, name')
    .all();
  res.json(resources);
});

/* ──────────────────────────────────────────────
   GET /api/resources/:id
────────────────────────────────────────────── */
router.get('/:id', authMiddleware, (req, res) => {
  const db       = getDB();
  const resource = db
    .prepare('SELECT * FROM resources WHERE id = ?')
    .get(req.params.id);

  if (!resource) {
    return res.status(404).json({ error: 'Ressource introuvable' });
  }
  res.json(resource);
});

/* ──────────────────────────────────────────────
   POST /api/resources  (admin only)
────────────────────────────────────────────── */
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  const { name, type, capacity, description } = req.body;

  if (!name || !type) {
    return res.status(400).json({ error: 'Nom et type sont requis' });
  }
  const validTypes = ['room', 'lab', 'equipment'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: `Type invalide. Valeurs acceptées : ${validTypes.join(', ')}` });
  }

  const db     = getDB();
  const result = db
    .prepare('INSERT INTO resources (name, type, capacity, description) VALUES (?,?,?,?)')
    .run(name, type, capacity ?? 1, description ?? '');

  const resource = db
    .prepare('SELECT * FROM resources WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(resource);
});

/* ──────────────────────────────────────────────
   PUT /api/resources/:id  (admin only)
────────────────────────────────────────────── */
router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const { name, type, capacity, description, available } = req.body;
  const db = getDB();

  const existing = db.prepare('SELECT id FROM resources WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Ressource introuvable' });

  db.prepare(`
    UPDATE resources
    SET name = ?, type = ?, capacity = ?, description = ?, available = ?
    WHERE id = ?
  `).run(name, type, capacity, description, available != null ? available : 1, req.params.id);

  const updated = db.prepare('SELECT * FROM resources WHERE id = ?').get(req.params.id);
  res.json(updated);
});

/* ──────────────────────────────────────────────
   DELETE /api/resources/:id  (admin only)
────────────────────────────────────────────── */
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDB();
  const existing = db.prepare('SELECT id FROM resources WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Ressource introuvable' });

  db.prepare('DELETE FROM resources WHERE id = ?').run(req.params.id);
  res.json({ message: 'Ressource supprimée avec succès' });
});

module.exports = router;
