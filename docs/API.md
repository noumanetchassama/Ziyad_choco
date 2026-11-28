# API REST — Ziyad_Choco Shop

Base URL locale : `http://localhost:8000/api`

Toutes les réponses JSON. Les routes publiques ne nécessitent aucune authentification.
Les routes `/admin/*` (hors login) requièrent un token Bearer Sanctum :

```
Authorization: Bearer <token>
```

Le token s'obtient via `POST /admin/auth/login` et se révoque via `POST /admin/auth/logout`.

---

## Routes publiques

### Catégories

#### `GET /public/categories`
Catégories actives avec le nombre de produits publiés.

```json
{ "data": [ { "id": 1, "name": "Wax", "slug": "wax", "image": "...", "products_count": 2 } ] }
```

### Produits

#### `GET /public/products`
Catalogue paginé (produits publiés uniquement).

| Paramètre | Description |
|---|---|
| `search` | Recherche par nom (partiel) |
| `category_id` | ID numérique de la catégorie |
| `category` | Slug de la catégorie |
| `min_price` / `max_price` | Bornes de prix (FCFA) |
| `available` | `true`/`false` — disponibilité |
| `sort` | `price_asc`, `price_desc` (défaut : plus récents) |
| `page`, `per_page` | Pagination (max 48/page) |

```json
{ "data": [ { "id": 2, "name": "...", "slug": "...", "price": 12000, "old_price": null,
  "is_available": true, "is_published": true, "is_featured": false,
  "category": { "id": 1, "name": "Wax", "slug": "wax" }, "image": "..." } ],
  "current_page": 1, "last_page": 3, "total": 23 }
```

#### `GET /public/products/featured?type=recent|popular`
8 produits : nouveautés (`recent`, défaut) ou produits marqués populaires (`popular`).

#### `GET /public/products/promotions`
Produits publiés ayant un `old_price` supérieur au prix.

#### `GET /public/products/{slug}`
Fiche produit complète : toutes les images, catégorie, caractéristiques.

```json
{ "data": { "id": 2, "name": "...", "price": 12000, "images": [ { "id": 3, "url": "...", "is_primary": true } ], "category": { ... } } }
```

### Paramètres

#### `GET /public/settings`
Paramètres publics de la boutique (nom, logo, WhatsApp, coordonnées, réseaux, textes "À propos").

---

## Routes admin

### Authentification

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/admin/auth/login` | `{email, password}` → `{token, admin}` |
| POST | `/admin/auth/logout` | Révoque le token courant |
| GET | `/admin/auth/me` | Admin connecté |

### Dashboard

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/admin/dashboard/stats` | Compteurs + 5 derniers produits |

### Produits

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/admin/products` | Liste paginée, filtres `search`, `category_id`, `status` (`published`,`draft`,`available`,`unavailable`), `page`, `per_page` |
| POST | `/admin/products` | Création (JSON) |
| GET | `/admin/products/{id}` | Détail |
| PUT | `/admin/products/{id}` | Modification |
| DELETE | `/admin/products/{id}` | Suppression (+ fichiers images) |
| PATCH | `/admin/products/{id}/publish` | `{is_published: bool}` (défaut : inverse) |
| PATCH | `/admin/products/{id}/availability` | `{is_available: bool}` (défaut : inverse) |
| POST | `/admin/products/{id}/images` | Upload multi-images (`multipart`, `images[]`, `set_primary`) — jpg/png/webp, 8 Mo max |
| DELETE | `/admin/products/{id}/images/{imageId}` | Supprime une image (la principale est réattribuée) |
| PATCH | `/admin/products/{id}/images/{imageId}/primary` | Définit l'image principale |
| PUT | `/admin/products/{id}/images/order` | `{order: [imageId, ...]}` réordonne |

Champs produit : `category_id*`, `name*`, `description`, `price*` (entier FCFA), `old_price`,
`is_available`, `is_published`, `is_featured`, `color`, `size`, `dimensions`, `reference`.

### Catégories

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/admin/categories` | Liste paginée + `products_count` |
| POST | `/admin/categories` | Création (multipart : `name*`, `description`, `image`, `is_active`, `sort_order`) |
| GET | `/admin/categories/{id}` | Détail |
| PUT | `/admin/categories/{id}` | Modification (idem + `remove_image`) |
| DELETE | `/admin/categories/{id}` | Suppression — **409** si la catégorie contient des produits ; passer `?reassign_to={id}` pour les réaffecter |

### Paramètres

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/admin/settings` | Tous les paramètres (clé/valeur + URLs absolues logo/hero) |
| PUT | `/admin/settings` | `multipart` : `settings[cle]=valeur` + fichiers `logo`, `hero_image` |

Clés autorisées : `store_name`, `store_description`, `logo`, `hero_image`, `whatsapp_number`,
`phone`, `address`, `opening_hours`, `facebook_url`, `instagram_url`, `tiktok_url`,
`about_story`, `about_mission`, `about_values`.

---

## Codes d'erreur

| Code | Signification |
|---|---|
| 401 | Non authentifié / token invalide |
| 404 | Ressource introuvable |
| 409 | Conflit métier (ex : suppression catégorie utilisée sans réaffectation) |
| 422 | Erreur de validation (détail dans `errors`) |
| 500 | Erreur serveur |
