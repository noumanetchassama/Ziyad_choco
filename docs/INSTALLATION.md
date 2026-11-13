# Installation — Ziyad_Choco Shop

## Prérequis

- PHP ≥ 8.2 avec extensions : bcmath, ctype, curl, fileinfo, json, mbstring, openssl, pdo_mysql, tokenizer, xml
- Composer 2.x
- Node.js ≥ 20 et npm
- MySQL 8 ou MariaDB 10.4+

## 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configurer `.env` :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ziyad_choco
DB_USERNAME=root
DB_PASSWORD=votre_mot_de_passe
APP_URL=http://localhost:8000
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Créer la base puis migrer et seeder :

```bash
mysql -u root -e "CREATE DATABASE ziyad_choco CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --seed
php artisan storage:link
```

Le seeder crée : 22 catégories, ~23 produits de démonstration, les paramètres boutique
(valeurs temporaires clairement marquées) et un compte admin de démo :

- Email : `admin@ziyadchoco.tg`
- Mot de passe : `Ziyad@2026`

> ⚠️ Changez ce mot de passe en production. Pour créer un autre administrateur :
> `php artisan admin:create` (options `--name --email --password`).

### Images de démonstration

Les images démo sont stockées dans `backend/storage/app/public/demo/`. Pour les
regénérer (environnement neuf) :

```bash
php scripts/fetch_demo_images.php
```

Ce script télécharge des visuels libres de droits (Wikimedia Commons). Ils sont
**temporaires** et destinés à être remplacés par les vraies photos via l'admin.

## 2. Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=/api
npm run dev
```

Le frontend utilise le proxy Vite `/api` et `/storage` vers `http://localhost:8000`
(voir `vite.config.js`). En production, `VITE_API_URL` doit pointer vers l'URL
déployée de l'API (ex : `https://api.mondomaine.com/api`).

## 3. Vérification

- Site public : http://localhost:5173 (ou 5174 si occupé)
- Admin : http://localhost:5173/admin/connexion
- API : http://localhost:8000/api/public/products

## 4. Tests API (Postman)

Collection suggérée :

1. `POST /api/admin/auth/login` → récupérer `token`
2. `GET /api/public/products` (public, sans token)
3. `GET /api/admin/dashboard/stats` avec header `Authorization: Bearer {token}`

Voir `docs/API.md` pour la liste complète des endpoints.
