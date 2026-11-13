# Ziyad_Choco Shop

Site vitrine professionnel de la boutique **Ziyad_Choco Shop** (Togo) — catalogue de produits mode/accessoires avec prise de commande via WhatsApp.

- **Frontend** : React 19 + Vite 8 + Tailwind CSS 4 + React Router 7 + Axios + Lucide React + react-helmet-async
- **Backend** : Laravel 12 + API REST + Sanctum 4
- **Base de données** : MySQL / MariaDB

## Structure

```
ziyad_choco/
├── frontend/   # Application React (site public + espace admin)
├── backend/    # API Laravel
└── docs/       # Documentation technique
```

## Démarrage rapide

```bash
# Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
# configurer .env (DB MySQL) puis :
php artisan migrate --seed
php artisan storage:link
php artisan serve          # http://localhost:8000

# Frontend
cd frontend
npm install
npm run dev                # http://localhost:5173
```

- Site public : http://localhost:5173
- Admin : http://localhost:5173/admin/connexion
  - Démo : `admin@ziyadchoco.tg` / `Ziyad@2026` (à changer !) ou `php artisan admin:create`

## Documentation

- [Installation](docs/INSTALLATION.md)
- [API REST](docs/API.md)
- [Guide admin](docs/ADMIN_GUIDE.md)
- [Déploiement](docs/DEPLOYMENT.md)

## Fonctionnement

Pas de panier ni paiement : le visiteur consulte le catalogue, ouvre une fiche
produit et commande via WhatsApp avec un message pré-rempli (nom + prix).
Le numéro WhatsApp est configurable dans l'admin (Paramètres).
