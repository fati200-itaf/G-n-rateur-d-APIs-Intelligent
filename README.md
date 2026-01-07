# 🚀 Générateur d'APIs Intelligent

Un générateur d'APIs REST professionnel propulsé par **Google Gemini AI**. Créez des APIs Node.js/Express complètes en quelques clics avec génération automatique de code, tests, documentation OpenAPI et export ZIP.


---


## ✨ Fonctionnalités

### 🎯 Génération d'APIs

- ✅ **Deux types d'APIs** :
  - 🔥 **API de Calcul** : Logique métier personnalisée avec inputs configurables
  - 💾 **API Base de Données** : CRUD complet avec PostgreSQL ,My SQL,Mongo DB
  
- ✅ **Interface Utilisateur Intuitive** :
  - Design moderne et responsive
  - Configuration guidée étape par étape
  - Prévisualisation en temps réel
  
- ✅ **Tests Intégrés** :
  - Validation automatique du code généré
  - 5 tests de qualité (Express, Validation, Erreurs, CORS, Async)
  - Rapport détaillé avec score

- ✅ **Documentation Automatique** :
  - OpenAPI/Swagger 3.0 généré automatiquement
  - Documentation complète des endpoints
  - Exemples de requêtes/réponses

- ✅ **Export Complet** :
  - Fichier ZIP avec tout le projet
  - `server.js`, `package.json`, `README.md`
  - `Dockerfile`, `docker-compose.yml`
  - Documentation API

- ✅ **Suggestions Intelligentes** :
  - Optimisations de code proposées par l'IA
  - Amélioration des performances
  - Meilleures pratiques

- ✅ **Historique Persistant** :
  - Sauvegarde automatique de toutes les APIs générées
  - Rechargement rapide d'une API précédente
  - Gestion des versions

---


## 📦 Installation

### Prérequis

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Compte Google** (pour obtenir une clé API Gemini gratuite)

### Étape 1 : Installer le Backend
```bash
cd backend
npm install
```

### Étape 2 : Installer le Frontend
```bash
cd ../frontend
npm install
```

---

## ⚙️ Configuration

### 1. Obtenir une Clé API Gemini (GRATUIT)

1. Allez sur [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Connectez-vous avec votre compte Google
3. Cliquez sur **"Create API Key"**
4. Copiez votre clé (commence par `AIza...`)

### 2. Configurer le Backend

Créez un fichier `.env` dans le dossier `backend/` :
```env
# Configuration du serveur
PORT=3000
NODE_ENV=development

# CORS - origines autorisées
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Google Gemini API - REQUIS
GEMINI_API_KEY=AIza_votre_cle_api_ici

# Logging
LOG_LEVEL=info
```

### 3. Configurer le Frontend (Optionnel)

Créez un fichier `.env` dans le dossier `frontend/` :
```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=Générateur d'APIs Intelligent
```

---

## 🚀 Utilisation

### Démarrer l'Application

**Terminal 1 - Backend :**
```bash
cd backend
npm run dev
```

Le backend démarre sur `http://localhost:3000`

**Terminal 2 - Frontend :**
```bash
cd frontend
npm run dev
```

Le frontend démarre sur `http://localhost:5173`

### Ouvrir l'Application

Ouvrez votre navigateur sur : **http://localhost:5173**

---

## 📡 API Documentation

### Endpoints Disponibles

#### 1. Health Check
```http
GET /health
```

**Réponse :**
```json
{
  "status": "OK",
  "timestamp": "2026-01-06T10:30:00.000Z",
  "uptime": 123.45
}
```

---

#### 2. Générer une API
```http
POST /api/generate
Content-Type: application/json
```

**Requête (API de Calcul) :**
```json
{
  "apiName": "Calculateur TVA",
  "apiDescription": "API pour calculer la TVA sur un montant",
  "apiType": "calculation",
  "inputs": [
    {
      "name": "montant",
      "type": "number",
      "description": "Montant HT"
    },
    {
      "name": "taux",
      "type": "number",
      "description": "Taux de TVA en pourcentage"
    }
  ],
  "logic": "Calculer le montant TTC en multipliant le montant HT par (1 + taux/100)"
}
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "code": "const express = require('express');\n...",
    "documentation": "openapi: 3.0.0\ninfo:\n...",
    "metadata": {
      "apiName": "Calculateur TVA",
      "apiType": "calculation",
      "generatedAt": "2026-01-06T10:30:00.000Z",
      "linesOfCode": 87
    }
  }
}
```

**Requête (API Base de Données) :**
```json
{
  "apiName": "Gestion Utilisateurs",
  "apiDescription": "API CRUD pour gérer les utilisateurs",
  "apiType": "database",
  "inputs": {
    "table": "users",
    "fields": ["id", "name", "email", "created_at"],
    "filters": ["status", "role"]
  }
}
```

---

#### 3. Obtenir des Suggestions
```http
POST /api/suggestions
Content-Type: application/json
```

**Requête :**
```json
{
  "apiType": "calculation",
  "logic": "Calculer la TVA sur un montant"
}
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      "1. Ajouter validation des taux (0-100%) pour éviter erreurs - Impact: Sécurité",
      "2. Implémenter cache pour calculs fréquents - Impact: Performance",
      "3. Gérer arrondis (2 décimales) pour montants monétaires - Impact: Précision"
    ],
    "count": 3
  }
}
```

---

#### 4. Tester une API
```http
POST /api/test
Content-Type: application/json
```

**Requête :**
```json
{
  "code": "const express = require('express');\n..."
}
```

**Réponse :**
```json
{
  "success": true,
  "data": {
    "status": "success",
    "score": 5,
    "maxScore": 5,
    "checks": [
      {
        "name": "Framework Express",
        "passed": true,
        "description": "Vérifie la présence du framework Express"
      },
      {
        "name": "Validation des inputs",
        "passed": true,
        "description": "Vérifie la présence de validation des données"
      }
    ]
  }
}
```

---

#### 5. Exporter en ZIP
```http
POST /api/export
Content-Type: application/json
```

**Requête :**
```json
{
  "apiName": "Mon API",
  "apiDescription": "Description de mon API",
  "apiType": "calculation",
  "code": "const express = require('express');\n...",
  "documentation": "openapi: 3.0.0\n..."
}
```

**Réponse :**
Fichier ZIP téléchargé contenant :
- `server.js`
- `package.json`
- `README.md`
- `.env.example`
- `.gitignore`
- `api-documentation.yaml`
- `Dockerfile`
- `docker-compose.yml`

---

## 🛠️ Technologies

### Frontend
- **React** 18.2.0 - Framework UI
- **Tailwind CSS** 3.3.2 - Styling
- **Lucide React** 0.263.1 - Icônes
- **Vite** 4.3.9 - Build tool

### Backend
- **Node.js** >= 18.0.0 - Runtime
- **Express** 4.18.2 - Framework web
- **Joi** 17.11.0 - Validation
- **Archiver** 6.0.1 - Création ZIP
- **Helmet** 7.1.0 - Sécurité HTTP
- **CORS** 2.8.5 - Cross-Origin

### IA
- **Google Gemini Pro** - Génération de code

---

## 📁 Structure du Projet
```
api-generator/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── APITypeSelector.jsx
│   │   │   ├── CalculationConfig.jsx
│   │   │   ├── DatabaseConfig.jsx
│   │   │   ├── CodeDisplay.jsx
│   │   │   ├── TestResults.jsx
│   │   │   └── HistoryList.jsx
│   │   ├── services/
│   │   │   ├── claudeService.js
│   │   │   ├── storageService.js
│   │   │   └── exportService.js
│   │   ├── hooks/
│   │   │   ├── useAPIGenerator.js
│   │   │   ├── useStorage.js
│   │   │   └── useSuggestions.js
│   │   ├── utils/
│   │   │   ├── validators.js
│   │   │   ├── formatters.js
│   │   │   └── codeTemplates.js
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── styles.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── apiController.js
│   │   │   └── exportController.js
│   │   ├── services/
│   │   │   ├── codeGenerator.js
│   │   │   └── documentationGenerator.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validator.js
│   │   ├── routes/
│   │   │   └── api.routes.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── docs/
│   ├── API.md
│   └── ARCHITECTURE.md
│
├── README.md
└── LICENSE
```

---

## 🐳 Déploiement

### Déploiement avec Docker

**Backend :**
```bash
cd backend
docker build -t api-generator-backend .
docker run -p 3000:3000 --env-file .env api-generator-backend
```

**Frontend :**
```bash
cd frontend
docker build -t api-generator-frontend .
docker run -p 5173:5173 api-generator-frontend
```

### Déploiement avec Docker Compose
```bash
docker-compose up -d
```

### Déploiement sur Vercel (Frontend)
```bash
cd frontend
npm run build
vercel --prod
```

### Déploiement sur Heroku (Backend)
```bash
cd backend
heroku create mon-api-generator
git push heroku main
```

---

## 📊 Limites de l'API Gemini

### Plan Gratuit
- **60 requêtes par minute**
- **1500 requêtes par jour**
- **32,000 tokens** par requête
- Parfait pour développement et petits projets

### Plan Payant (Pay-as-you-go)
- **1000 requêtes par minute**
- **Unlimited** requêtes par jour
- À partir de **$0.00025** par 1K caractères

---

## 🧪 Tests

### Lancer les Tests Backend
```bash
cd backend
npm test
```

### Lancer les Tests Frontend
```bash
cd frontend
npm test
```

---

## 🤝 Contributeurs

Ce projet a été créé avec ❤️ par la communauté open source.

### Comment Contribuer

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---


## 🙏 Remerciements

- **Google Gemini** pour l'API d'IA générative
- **React** et **Tailwind CSS** pour l'interface utilisateur
- **Express.js** pour le framework backend
- **Lucide Icons** pour les icônes
- Tous les contributeurs du projet

---



## 🔄 Changelog

### Version 1.0.0 (2026-01-06)
- ✨ Lancement initial
- ✅ Génération d'APIs de calcul
- ✅ Génération d'APIs base de données
- ✅ Tests automatiques
- ✅ Documentation OpenAPI
- ✅ Export ZIP
- ✅ Historique persistant

---

## 🗺️ Roadmap

### Version 1.1.0 (Q1 2026)
- [ ] Support de MongoDB
- [ ] Templates d'APIs préconfigurés
- [ ] Mode collaboratif
- [ ] Export vers GitHub directement

### Version 1.2.0 (Q2 2026)
- [ ] Support GraphQL
- [ ] Intégration CI/CD
- [ ] Tests unitaires automatiques
- [ ] Monitoring intégré

### Version 2.0.0 (Q3 2026)
- [ ] Support multi-langages (Python, Go)
- [ ] Marketplace de templates
- [ ] Dashboard analytics
- [ ] API versioning

---


---

Créé avec ❤️ et ☕ par la communauté