# Guide d'utilisation — Espace administrateur

Accès : `/admin/connexion` sur le site frontend.

## Connexion

- Email + mot de passe hashing (bcrypt) côté serveur.
- Token Sanctum stocké côté navigateur ; les routes admin sont protégées.
- Aucun formulaire d'inscription public : les comptes se créent via
  `php artisan admin:create` en ligne de commande.

## Tableau de bord

- Nombre total de produits, catégories, produits disponibles/indisponibles.
- Produits publiés vs brouillons.
- 5 derniers produits ajoutés.

## Produits

### Liste
- Recherche par nom, filtre par catégorie, filtre par statut
  (publiés / brouillons / disponibles / indisponibles), pagination.
- Actions rapides : publier/dépublier, disponible/indisponible, modifier, supprimer.

### Création / modification
Champs : nom, catégorie, prix FCFA, ancien prix (promo), description,
couleur, taille, dimensions, référence, image(s).

### Images
- Ajout multiple (JPG/PNG/WebP, 2 Mo max).
- Définir l'image principale (★), supprimer une image, les images sont
  envoyées à la création ou via « Envoyer maintenant ».

### Publication
- **Publié** : visible sur le site public.
- **Disponible** : peut être commandé via WhatsApp.
- Un produit peut être publié mais indisponible (affiché « Rupture »).

## Catégories

- Création / modification / activation-désactivation / suppression.
- Image de catégorie optionnelle.
- **Suppression protégée** : si la catégorie contient des produits, l'API
  demande une catégorie de réaffectation (choisie dans l'interface).

## Paramètres

- Nom de la boutique, logo, description, image hero.
- WhatsApp, téléphone, adresse, horaires.
- Liens Facebook / Instagram / TikTok.
- Textes de la page « À propos » (histoire, mission, valeurs).

> Les valeurs initiales sont des **placeholders** (ex : numéro WhatsApp
> `22890000000`, adresse « À DÉFINIR »). Remplacez-les par les vraies
> informations de la boutique.

## Bonnes pratiques

- Après chaque action, un message de confirmation s'affiche.
- Les prix sont en **FCFA** (entiers, sans décimales).
- Les images démo doivent être remplacées par les vraies photos produits.
