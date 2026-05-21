const Database = require('better-sqlite3');
const bcrypt   = require('bcryptjs');
const path     = require('path');

const DB_PATH = path.join(__dirname, 'booking.db');
let db;

/* ──────────────────────────────────────────────
   Singleton getter
────────────────────────────────────────────── */
function getDB() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

/* ──────────────────────────────────────────────
   Schema creation + seed data
────────────────────────────────────────────── */
function initDB() {
  const database = getDB();

  // ── Tables ──────────────────────────────────
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    UNIQUE NOT NULL,
      password   TEXT    NOT NULL,
      role       TEXT    NOT NULL DEFAULT 'student'
                         CHECK(role IN ('student', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS resources (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      type        TEXT    NOT NULL
                          CHECK(type IN ('room', 'lab', 'equipment')),
      capacity    INTEGER DEFAULT 1,
      description TEXT,
      available   INTEGER DEFAULT 1,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id),
      resource_id INTEGER NOT NULL REFERENCES resources(id),
      date        TEXT    NOT NULL,
      start_time  TEXT    NOT NULL,
      end_time    TEXT    NOT NULL,
      purpose     TEXT,
      status      TEXT    NOT NULL DEFAULT 'confirmed'
                          CHECK(status IN ('confirmed', 'cancelled', 'completed')),
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_resource_date
      ON bookings(resource_id, date);
    CREATE INDEX IF NOT EXISTS idx_bookings_user
      ON bookings(user_id);
  `);

  // ── Seed: admin account ──────────────────────
  const adminExists = database
    .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
    .get();

  if (!adminExists) {
    const hash = bcrypt.hashSync('Admin@123', 10);
    database
      .prepare('INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)')
      .run('Administrateur', 'admin@school.edu', hash, 'admin');
    console.log('✅ Admin créé → admin@school.edu / Admin@123');
  }

  // ── Seed: resources ──────────────────────────
  const hasResources = database
    .prepare('SELECT id FROM resources LIMIT 1')
    .get();

  if (!hasResources) {
    const insertResource = database.prepare(
      'INSERT INTO resources (name, type, capacity, description) VALUES (?,?,?,?)'
    );
    const seed = database.transaction(() => {
      insertResource.run('Salle A101', 'room', 30, 'Grande salle avec vidéoprojecteur et tableau blanc');
      insertResource.run('Salle B202', 'room', 20, 'Salle de travail collaboratif');
      insertResource.run('Salle de visioconférence', 'room', 10, 'Équipée Zoom / Teams');
      insertResource.run('Lab Informatique 1', 'lab', 25, '25 postes sous Windows 11 + Linux');
      insertResource.run('Lab Informatique 2', 'lab', 20, '20 postes, logiciels de développement installés');
      insertResource.run('Lab Réseaux', 'lab', 15, 'Matériel Cisco, simulateurs réseau');
      insertResource.run('Projecteur portable HDMI', 'equipment', 1, 'Projecteur Full HD transportable');
      insertResource.run('Tableau interactif', 'equipment', 1, 'Smart board 75 pouces');
    });
    seed();
    console.log('✅ Ressources de démonstration insérées');
  }

  console.log('✅ Base de données prête');
}

module.exports = { getDB, initDB };
