const express = require('express');
const { getDB } = require('../db/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

/* ──────────────────────────────────────────────
   GET /api/bookings
   Admin → toutes les réservations
   Étudiant → ses propres réservations
────────────────────────────────────────────── */
router.get('/', authMiddleware, (req, res) => {
  const db = getDB();
  let bookings;

  if (req.user.role === 'admin') {
    bookings = db.prepare(`
      SELECT b.*,
             u.name  AS user_name,
             u.email AS user_email,
             r.name  AS resource_name,
             r.type  AS resource_type
      FROM bookings b
      JOIN users     u ON b.user_id     = u.id
      JOIN resources r ON b.resource_id = r.id
      ORDER BY b.date DESC, b.start_time DESC
    `).all();
  } else {
    bookings = db.prepare(`
      SELECT b.*,
             r.name AS resource_name,
             r.type AS resource_type
      FROM bookings b
      JOIN resources r ON b.resource_id = r.id
      WHERE b.user_id = ?
      ORDER BY b.date DESC, b.start_time DESC
    `).all(req.user.id);
  }

  res.json(bookings);
});

/* ──────────────────────────────────────────────
   GET /api/bookings/availability/:resource_id?date=YYYY-MM-DD
   Retourne les créneaux occupés pour une ressource à une date
────────────────────────────────────────────── */
router.get('/availability/:resource_id', authMiddleware, (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'Paramètre "date" requis' });

  const db = getDB();
  const slots = db.prepare(`
    SELECT start_time, end_time
    FROM bookings
    WHERE resource_id = ? AND date = ? AND status = 'confirmed'
    ORDER BY start_time
  `).all(req.params.resource_id, date);

  res.json(slots);
});

/* ──────────────────────────────────────────────
   POST /api/bookings
   Créer une réservation (avec détection de conflit)
────────────────────────────────────────────── */
router.post('/', authMiddleware, (req, res) => {
  const { resource_id, date, start_time, end_time, purpose } = req.body;

  if (!resource_id || !date || !start_time || !end_time) {
    return res.status(400).json({ error: 'resource_id, date, start_time et end_time sont requis' });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ error: "L'heure de début doit être avant l'heure de fin" });
  }

  const db = getDB();

  // Vérifier que la ressource existe et est disponible
  const resource = db
    .prepare('SELECT * FROM resources WHERE id = ? AND available = 1')
    .get(resource_id);
  if (!resource) {
    return res.status(404).json({ error: 'Ressource introuvable ou indisponible' });
  }

  // Détection de conflit de créneaux
  const conflict = db.prepare(`
    SELECT id FROM bookings
    WHERE resource_id = ?
      AND date        = ?
      AND status      = 'confirmed'
      AND NOT (end_time <= ? OR start_time >= ?)
  `).get(resource_id, date, start_time, end_time);

  if (conflict) {
    return res.status(409).json({ error: 'Ce créneau est déjà réservé pour cette ressource' });
  }

  const result = db.prepare(`
    INSERT INTO bookings (user_id, resource_id, date, start_time, end_time, purpose)
    VALUES (?,?,?,?,?,?)
  `).run(req.user.id, resource_id, date, start_time, end_time, purpose ?? '');

  const booking = db.prepare(`
    SELECT b.*, r.name AS resource_name, r.type AS resource_type
    FROM bookings b
    JOIN resources r ON b.resource_id = r.id
    WHERE b.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(booking);
});

/* ──────────────────────────────────────────────
   PUT /api/bookings/:id/cancel
   Annuler une réservation (propriétaire ou admin)
────────────────────────────────────────────── */
router.put('/:id/cancel', authMiddleware, (req, res) => {
  const db      = getDB();
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);

  if (!booking) {
    return res.status(404).json({ error: 'Réservation introuvable' });
  }
  if (req.user.role !== 'admin' && booking.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: 'Réservation déjà annulée' });
  }

  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(req.params.id);
  res.json({ message: 'Réservation annulée avec succès' });
});

/* ──────────────────────────────────────────────
   DELETE /api/bookings/:id  (admin only)
────────────────────────────────────────────── */
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  const db = getDB();
  db.prepare('DELETE FROM bookings WHERE id = ?').run(req.params.id);
  res.json({ message: 'Réservation supprimée' });
});

module.exports = router;
