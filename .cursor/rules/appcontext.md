# Contexte général de l’application – Bar / Restaurant

## Objectif

Ce document décrit **uniquement le périmètre frontend** de l’application web destinée aux bars et restaurants.

Le **backend est géré par une équipe dédiée** qui fournira des **API REST accessibles via une URL externe**.
Aucune solution backend intégrée (Firebase, Supabase, Appwrite, etc.) ne doit être utilisée.

Le présent document sert de **référence fonctionnelle officielle** pour la conception et le développement du frontend par un modèle de conception (Opus 4.5) ou par des développeurs humains.

---

## Présentation

Cette application est une application **web mobile-first**, conçue pour fonctionner comme une **Progressive Web App (PWA)**.

Elle est destinée aux **bars et restaurants** afin de digitaliser :

- la prise de commande,
- la gestion du service,
- le suivi des stocks,
- l’encaissement,
- et la coordination interne entre les équipes.

L’accès client se fait via un **QR Code par table**, sans inscription.

L’application possède :

- un **nom générique**
- un **logo générique**

Chaque restaurant inscrit peut :

- définir **son propre nom**
- définir **son propre logo**
  l'admin ajoute ces coordonnees au niveau de la creation du restaurant dans l'application.

---

## PWA – Raccourci & accès rapide

L’application frontend est conçue comme une **PWA installable** :

- Possibilité d’« Ajouter à l’écran d’accueil »
- Icône personnalisée (logo du restaurant)
- Nom personnalisé de l’application (nom du restaurant)
- Ouverture en mode standalone (comme une application native)
- Accès rapide pour le staff : serveurs, barman, administrateur

⚠️ L’application reste **100 % en ligne** (aucun mode offline fonctionnel).

---

## Logo de l’application

L’application frontend dispose :

- d’un **logo générique par défaut**
- stocké localement dans le dossier `public/`

Règles :

- Le logo générique est utilisé :
  - avant la personnalisation du restaurant
  - comme fallback si aucun logo n’est fourni
- Le logo générique doit être chargé exclusivement depuis le dossier `public/`
- Aucun logo ne doit être récupéré depuis une source externe (URL publique, CDN, etc.)

Lorsqu’un restaurant est créé :

- l’administrateur peut fournir un logo personnalisé
- ce logo est fourni par le backend via API
- le frontend utilise ce logo pour :
  - l’interface
  - l’icône PWA
  - l’identité visuelle du restaurant

---

## Principe clé – Backend / Frontend

- Le frontend **consomme exclusivement des API HTTP** fournies par l’équipe backend
- L’authentification, les rôles, les permissions et les données **proviennent uniquement de l’API**
- Le frontend ne contient **aucune logique métier serveur**
- Aucune base de données ou service backend intégré ne doit être utilisé côté frontend

Le frontend se concentre exclusivement sur :

- Interface utilisateur (UI)
- Navigation
- Gestion des états (state management)
- Guards et protections d’accès
- Intégration et consommation des API
- Gestion des erreurs et états de chargement

---

## Schémas d’accès à l’application (Client vs Staff)

### Accès Client

- Le client accède à l’application exclusivement via un QR Code par table
- Le QR Code contient une URL avec un identifiant de table
- Aucune authentification n’est requise pour le client
- Le client accède directement :
  - au menu
  - aux produits disponibles
  - au flux de commande
- Le client ne voit jamais les écrans de connexion ou d’administration

---

### Accès Staff (Serveur, Responsable de stock, Administrateur)

- Le staff accède à l’application via une URL standard (sans QR Code)
- Une authentification est obligatoire
- L’utilisateur est redirigé vers une page de connexion
- Après authentification :
  - l’interface est déterminée par le rôle (serveur, stock, admin)
  - l’accès aux écrans est protégé par des guards
- Le staff n’a jamais accès au flux client par QR Code

---

## Rôles et permissions

### 1. Client

Fonctionnalités :

- Accéder au menu via QR Code
- Voir les produits disponibles en temps réel
- Passer des commandes
- Annuler une commande uniquement si elle est « en attente »
- Voir le total cumulé
- Demander la facture
- Payer en ligne ou via le serveur
- Interface multilingue (FR / EN)

---

### 2. Serveur

Fonctionnalités :

- Réception des commandes en temps réel
- Ajout manuel de commandes
- Suivi des statuts
- Encaissement client
- Gestion d’un portefeuille personnel
- Annulation/suppression de commandes servies (validation requise)

---

### 3. Responsable de stock (Cuisine / Bar)

- Un stock est une entité générique
- Chaque stock possède un responsable
- Produits associés à un stock précis

Fonctionnalités :

- Voir les commandes liées au stock
- Mettre à jour les statuts
- Confirmer la remise
- Confirmer la suppression (retour stock / défectueux)

---

### 4. Administrateur (Gérant)

Fonctionnalités :

- Création du restaurant
- Définition du nom et du logo
- Gestion des tables
- Gestion des QR Codes (via backend)
- Gestion du personnel
- Gestion des stocks
- Statistiques et supervision globale

---

## Fonctionnalités transversales

- Notifications en temps réel
- Multilingue (FR / EN)
- Rôles personnalisables
- Traçabilité des actions
- Interface responsive
- Mobile-first
- UX rapide et claire

---

## Contraintes techniques frontend

- Angular (architecture moderne, signal-based possible)
- Pas de SSR obligatoire
- CSR + PWA
- Application uniquement en ligne
- Respect strict des contrats API
- Découplage total frontend / backend
