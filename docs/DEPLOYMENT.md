# Déploiement — Ziyad_Choco Shop

## Architecture cible

```
frontend/  → hébergement statique (Netlify, Vercel, GitHub Pages, ou dossier public)
backend/   → hébergement PHP (mutualisé cPanel/OVH ou VPS) + MySQL
```

## 1. Backend

### Mutualisé (cPanel / OVH / o2switch…)

1. Compte MySQL + base `ziyad_choco` (utf8mb4).
2. Déposer `backend/` hors de la racine web (ex : `~/laravel-app`).
3. `composer install --no-dev --optimize-autoloader`
4. `.env` de production :
   ```env
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://api.votredomaine.com
   DB_* = identifiants MySQL de production
   CORS_ALLOWED_ORIGINS=https://votredomaine.com
   ```
5. `php artisan key:generate` (si nouveau), `php artisan migrate --seed`,
   `php artisan storage:link`.
6. Pointer le sous-domaine `api.` vers `backend/public` (document root = `public/`).
7. HTTPS obligatoire (Let's Encrypt via l'hébergeur).
8. Cron : `* * * * * php artisan schedule:run` (si besoin futur).

### VPS (Nginx + PHP-FPM)

- Document root : `backend/public`
- `try_files $uri $uri/ /index.php?$query_string;`
- PHP 8.2+, extensions ci-dessus.
- Supervisor non requis (pas de queue utilisée).

## 2. Frontend

```bash
cd frontend
npm ci
npm run build        # → dist/
```

Variables d'environnement de build :

```env
VITE_API_URL=https://api.votredomaine.com/api
```

Déployer `dist/` sur l'hébergeur statique. Configurer la redirection SPA
(toutes les routes → `index.html`) pour React Router.

> Alternative sans variable : servir le frontend depuis le même domaine en
> proxyfendant `/api` et `/storage` vers Laravel (configurer dans
> `vite.config.js` pour le dev, et dans la config serveur en prod).

## 3. Post-déploiement

1. `php artisan admin:create` pour le vrai compte admin (ne pas réutiliser
   le compte de démo `admin@ziyadchoco.tg` / `Ziyad@2026`).
2. Dans l'admin → Paramètres : renseigner le vrai numéro WhatsApp, téléphone,
   adresse, horaires, réseaux sociaux.
3. Remplacer les images démo par les vraies photos produits et la bannière.
4. Vérifier : catalogue, fiche produit, lien WhatsApp, login admin.

## 4. Checklist production

- [ ] `APP_DEBUG=false`, `APP_ENV=production`
- [ ] HTTPS actif sur API et frontend
- [ ] `CORS_ALLOWED_ORIGINS` limité au domaine frontend
- [ ] Compte admin de démo supprimé / mot de passe changé
- [ ] Vraies coordonnées dans Paramètres
- [ ] Vraies photos produits
- [ ] `php artisan config:cache && php artisan route:cache`
