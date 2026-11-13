# Ziyad_Choco Shop

Site vitrine professionnel de la boutique **Ziyad_Choco Shop** (Togo) — catalogue de produits mode/accessoires avec prise de commande via WhatsApp.

- **Frontend** : React 18 + Vite + Tailwind CSS + React Router + Axios + Lucide React
- **Backend** : Laravel 11 + API REST + Sanctum
- **Base de données** : MySQL / MariaDB

## Structure

```
ziyad_choco/
├── frontend/   # Application React (site public + espace admin)
├── backend/    # API Laravel
└── docs/       # Documentation technique
```

## Démarrage rapide

Voir `docs/INSTALLATION.md` pour la procédure complète.

En résumé :

```bash
# Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve

# Frontend
cd frontend
npm install
npm run dev
```

## Statut du projet

En cours de développement — voir la roadmap dans `docs/`.
