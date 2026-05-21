# 📚 Student Booking Hub

> Plateforme de réservation de ressources universitaires — Projet Bachelor 2ème année Informatique

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Express](https://img.shields.io/badge/Express-4.x-blue)
![SQLite](https://img.shields.io/badge/SQLite-3-orange)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## 📋 Description

**Student Booking Hub** est une application web fullstack permettant aux étudiants de réserver des ressources universitaires (salles de cours, laboratoires informatiques, équipements) directement depuis leur navigateur.

L'application propose :
- Une interface d'authentification sécurisée (JWT)
- Un tableau de bord pour parcourir et réserver les ressources disponibles
- Un système de détection de conflits de créneaux en temps réel
- Un espace personnel pour gérer ses réservations
- Un panneau d'administration complet pour les gestionnaires

---

## 🏗️ Architecture technique

```
student-booking-hub/
├── server.js              # Point d'entrée Express
├── db/
│   └── database.js        # Connexion SQLite + initialisation du schéma
├── routes/
│   ├── auth.js            # Inscription, connexion, profil
│   ├── resources.js       # CRUD ressources (admin)
│   └── bookings.js        # CRUD réservations + vérification conflits
├── middleware/
│   └── auth.js            # Middleware JWT + vérification rôle admin
└── public/
    ├── index.html         # Page connexion / inscription
    ├── dashboard.html     # Tableau de bord étudiant
    ├── bookings.html      # Mes réservations
    ├── admin.html         # Panneau d'administration
    ├── css/style.css      # Feuille de style globale
    └── js/config.js       # Helpers partagés (API, auth, UI)
```

### Stack utilisé

| Couche      | Technologie            |
|-------------|------------------------|
| Backend     | Node.js + Express.js   |
| Base de données | SQLite (better-sqlite3) |
| Authentification | JWT (jsonwebtoken) + bcryptjs |
| Frontend    | HTML5 / CSS3 / JavaScript vanilla |

---

## 🗄️ Modèle de données

### Table `users`
| Champ      | Type    | Description              |
|------------|---------|--------------------------|
| id         | INTEGER | Clé primaire             |
| name       | TEXT    | Nom complet              |
| email      | TEXT    | Email unique             |
| password   | TEXT    | Hash bcrypt              |
| role       | TEXT    | `student` ou `admin`     |
| created_at | DATETIME | Date de création        |

### Table `resources`
| Champ       | Type    | Description                          |
|-------------|---------|--------------------------------------|
| id          | INTEGER | Clé primaire                         |
| name        | TEXT    | Nom de la ressource                  |
| type        | TEXT    | `room`, `lab`, ou `equipment`        |
| capacity    | INTEGER | Capacité maximale                    |
| description | TEXT    | Description                          |
| available   | INTEGER | `1` = disponible, `0` = indisponible |

### Table `bookings`
| Champ       | Type    | Description                              |
|-------------|---------|------------------------------------------|
| id          | INTEGER | Clé primaire                             |
| user_id     | INTEGER | FK → users.id                            |
| resource_id | INTEGER | FK → resources.id                        |
| date        | TEXT    | Date (YYYY-MM-DD)                        |
| start_time  | TEXT    | Heure de début (HH:MM)                   |
| end_time    | TEXT    | Heure de fin (HH:MM)                     |
| purpose     | TEXT    | Motif de réservation (optionnel)         |
| status      | TEXT    | `confirmed`, `cancelled`, `completed`    |

---

## 🚀 Lancer le projet

### Prérequis
- **Node.js** v18+ ([télécharger](https://nodejs.org))
- **npm** (inclus avec Node.js)

### Installation

```bash
# 1. Cloner le dépôt
git clone https://github.com/dxnzo74/student-booking-hub.git
cd student-booking-hub

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Modifier .env si nécessaire

# 4. Lancer le serveur
npm start
```

L'application sera accessible sur **http://localhost:3000**

### Mode développement (rechargement automatique)

```bash
npm run dev
```

---

## 🔐 Comptes de démonstration

| Rôle          | Email                | Mot de passe |
|---------------|----------------------|--------------|
| Administrateur | admin@school.edu    | Admin@123    |

> Les étudiants peuvent créer un compte directement depuis la page d'accueil.

---

## 📡 API REST

### Authentification

| Méthode | Endpoint              | Description            | Auth requise |
|---------|-----------------------|------------------------|--------------|
| POST    | `/api/auth/register`  | Créer un compte        | ❌           |
| POST    | `/api/auth/login`     | Se connecter           | ❌           |
| GET     | `/api/auth/me`        | Profil connecté        | ✅           |

### Ressources

| Méthode | Endpoint              | Description              | Auth requise |
|---------|-----------------------|--------------------------|--------------|
| GET     | `/api/resources`      | Liste des ressources     | ✅ Étudiant  |
| GET     | `/api/resources/:id`  | Détail d'une ressource   | ✅ Étudiant  |
| POST    | `/api/resources`      | Créer une ressource      | ✅ Admin     |
| PUT     | `/api/resources/:id`  | Modifier une ressource   | ✅ Admin     |
| DELETE  | `/api/resources/:id`  | Supprimer une ressource  | ✅ Admin     |

### Réservations

| Méthode | Endpoint                              | Description                       | Auth requise |
|---------|---------------------------------------|-----------------------------------|--------------|
| GET     | `/api/bookings`                       | Liste des réservations            | ✅ Étudiant  |
| POST    | `/api/bookings`                       | Créer une réservation             | ✅ Étudiant  |
| PUT     | `/api/bookings/:id/cancel`            | Annuler une réservation           | ✅ Étudiant  |
| DELETE  | `/api/bookings/:id`                   | Supprimer une réservation         | ✅ Admin     |
| GET     | `/api/bookings/availability/:id?date=`| Créneaux occupés pour une date   | ✅ Étudiant  |

---

## ✨ Fonctionnalités principales

- **Authentification JWT** avec hachage bcrypt des mots de passe
- **Contrôle d'accès par rôle** (étudiant / admin)
- **Détection de conflits** de créneaux côté serveur
- **Tableau de bord** avec statistiques en temps réel
- **Interface responsive** adaptée mobile et desktop
- **Notifications toast** pour les retours utilisateur
- **Filtres et recherche** sur les ressources et réservations
- **CRUD complet** pour les ressources (interface admin)
- **Base de données** SQLite avec données de démonstration pré-chargées

---

## 👨‍💻 Auteur

Projet réalisé dans le cadre du **Bachelor 2ème année Informatique**.

---

## 📄 Licence

MIT
