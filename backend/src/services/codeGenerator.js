const fetch = require('node-fetch');

class CodeGenerator {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.apiUrl = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';
    this.model = 'gemini-2.5-flash';
  }

  /**
   * Générer le code d'une API avec Gemini
   */
  async generateCode({ apiName, apiDescription, apiType, inputs, logic, dbConfig }) {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY non configurée');
    }

    const prompt = this.buildPrompt({
      apiName,
      apiDescription,
      apiType,
      inputs,
      logic,
      dbConfig
    });

    try {
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 10000,
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erreur API Gemini: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      
      // Extraire le texte de la réponse Gemini
      const generatedText = data.candidates[0].content.parts[0].text;
      
      // Nettoyer le code (enlever les balises markdown)
      const code = generatedText
        .replace(/```javascript\n?/g, '')
        .replace(/```js\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      return code;
    } catch (error) {
      console.error('Erreur génération code avec Gemini:', error);
      throw new Error('Échec de la génération du code: ' + error.message);
    }
  }

  /**
   * Construire le prompt pour Gemini
   */
  buildPrompt({ apiName, apiDescription, apiType, inputs, logic, dbConfig }) {
    if (apiType === 'calculation') {
      return this.buildCalculationPrompt({
        apiName,
        apiDescription,
        inputs,
        logic
      });
    } else {
      return this.buildDatabasePrompt({
        apiName,
        apiDescription,
        dbConfig
      });
    }
  }

  /**
   * Prompt pour API de calcul
   */
  buildCalculationPrompt({ apiName, apiDescription, inputs, logic }) {
    const inputsDesc = inputs
      .map(inp => `- ${inp.name} (${inp.type}): ${inp.description}`)
      .join('\n');

    return `Tu es un expert développeur Node.js/Express. Génère une API REST complète et production-ready.

API : ${apiName}
Description : ${apiDescription}

PARAMÈTRES D'ENTRÉE :
${inputsDesc}

LOGIQUE DE CALCUL :
${logic}

EXIGENCES STRICTES :
1. Code JavaScript complet avec Express.js
2. Endpoint POST /api/calculate avec validation Joi complète
3. Gestion d'erreurs robuste avec try-catch
4. Validation de tous les inputs avec messages d'erreur clairs en français
5. CORS configuré avec le package 'cors'
6. Helmet pour la sécurité
7. Code ES6+ moderne (async/await, arrow functions, destructuring)
8. Documentation inline JSDoc pour toutes les fonctions
9. Variables d'environnement avec dotenv
10. Structure claire et modulaire

STRUCTURE REQUISE DU CODE :
- Imports (express, cors, joi, helmet, dotenv)
- Configuration Express et middleware
- Schéma de validation Joi détaillé
- Route handler POST /api/calculate avec toute la logique métier
- Middleware de gestion d'erreurs complet
- Démarrage du serveur avec port configurable depuis process.env.PORT

IMPORTANT : Retourne UNIQUEMENT le code JavaScript complet, fonctionnel et prêt à l'emploi. 
Pas d'explications, pas de commentaires hors du code, juste le code pur.`;
  }

  /**
   * Prompt pour API base de données (multi-BDD)
   */
  buildDatabasePrompt({ apiName, apiDescription, dbConfig }) {
    const dbType = dbConfig.type || 'postgresql';
    
    // Packages spécifiques selon le type de BDD
    const dbPackages = {
      postgresql: 'pg (node-postgres)',
      mysql: 'mysql2',
      mongodb: 'mongodb driver natif'
    };

    // Configuration de connexion selon le type
    let connectionConfig = '';
    if (dbType === 'mongodb') {
      connectionConfig = `URL de connexion: ${dbConfig.connectionString || 'mongodb://localhost:27017/database'}`;
    } else {
      connectionConfig = `
Host: ${dbConfig.host || 'localhost'}
Port: ${dbConfig.port || (dbType === 'postgresql' ? 5432 : 3306)}
Database: ${dbConfig.database || 'mydb'}
Username: ${dbConfig.username || 'user'}
Password: ${dbConfig.password || 'password'}`;
    }

    const tableName = dbConfig.table || 'items';
    const fields = dbConfig.fields || ['id', 'name', 'created_at'];
    const filters = dbConfig.filters || [];

    return `Tu es un expert développeur Node.js/Express et ${dbType.toUpperCase()}. Génère une API REST CRUD complète.

API : ${apiName}
Description : ${apiDescription}

TYPE DE BASE DE DONNÉES : ${dbType.toUpperCase()}
PACKAGE À UTILISER : ${dbPackages[dbType]}

CONFIGURATION DE CONNEXION :
${connectionConfig}

CONFIGURATION DE LA ${dbType === 'mongodb' ? 'COLLECTION' : 'TABLE'} :
- ${dbType === 'mongodb' ? 'Collection' : 'Table'} : ${tableName}
- Champs : ${JSON.stringify(fields)}
- Filtres : ${JSON.stringify(filters)}

EXIGENCES STRICTES :
1. Code JavaScript complet avec Express.js et ${dbPackages[dbType]}
2. Configuration de connexion ${dbType === 'mongodb' ? 'MongoClient' : 'Pool'} depuis variables d'environnement
3. Endpoints CRUD complets :
   - GET /api/${tableName} (liste avec pagination ?page=1&limit=10, filtrage, tri)
   - GET /api/${tableName}/:id (détail d'un item)
   - POST /api/${tableName} (création avec validation)
   - PUT /api/${tableName}/:id (mise à jour complète)
   - DELETE /api/${tableName}/:id (suppression)

${dbType === 'mongodb' ? `
4. Requêtes MongoDB avec méthodes natives (find, findOne, insertOne, updateOne, deleteOne)
5. Utilisation de ObjectId pour les IDs MongoDB
6. Pagination avec skip() et limit()
7. Filtrage avec query objects MongoDB
` : `
4. Requêtes SQL avec paramètres préparés (${dbType === 'postgresql' ? '$1, $2...' : '?'}) pour protection SQL injection
5. Pagination avec LIMIT et OFFSET
6. Filtrage et tri dynamiques sur les champs avec WHERE et ORDER BY
`}

8. Validation Joi pour tous les endpoints
9. Gestion d'erreurs complète avec try-catch
10. CORS et Helmet configurés
11. Code ES6+ moderne (async/await)
12. Variables d'environnement pour toute la config de connexion

STRUCTURE REQUISE :
- Imports et configuration Express
- Configuration ${dbType === 'mongodb' ? 'MongoClient' : 'Pool'} avec variables d'environnement
- Middleware (CORS, JSON, Helmet)
- Schémas de validation Joi pour chaque endpoint
- Tous les route handlers CRUD détaillés avec la logique ${dbType}
- Middleware de gestion d'erreurs
- Démarrage serveur

${dbType === 'mongodb' ? `
EXEMPLE DE CONFIGURATION MONGODB :
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.DB_NAME);
const collection = db.collection('${tableName}');
` : dbType === 'mysql' ? `
EXEMPLE DE CONFIGURATION MYSQL :
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
` : `
EXEMPLE DE CONFIGURATION POSTGRESQL :
import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
`}

IMPORTANT : Retourne UNIQUEMENT le code JavaScript complet et fonctionnel.
Pas d'explications, juste le code pur prêt à être exécuté avec ${dbType}.`;
  }

  /**
   * Générer des suggestions d'optimisation avec Gemini
   */
  async generateSuggestions({ apiType, logic, dbConfig }) {
    const prompt = apiType === 'calculation'
      ? this.buildSuggestionsPromptCalculation(logic)
      : this.buildSuggestionsPromptDatabase(dbConfig);

    try {
      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erreur API Gemini: ${response.statusText}`);
      }

      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text;

      // Extraire les suggestions (lignes commençant par un numéro)
      const suggestions = text
        .split('\n')
        .filter(line => line.trim().match(/^\d+[\.\)]/))
        .slice(0, 3);

      return suggestions;
    } catch (error) {
      console.error('Erreur génération suggestions:', error);
      throw new Error('Échec de la génération des suggestions');
    }
  }

  /**
   * Prompt suggestions pour calcul
   */
  buildSuggestionsPromptCalculation(logic) {
    return `Analyse cette logique de calcul et suggère exactement 3 optimisations concrètes et pratiques :

${logic}

Pour chaque suggestion, fournis :
1. Le titre de l'optimisation
2. L'impact (Performance/Lisibilité/Maintenabilité)
3. Comment l'implémenter concrètement

Format strict : Liste numérotée (1. 2. 3.)
Sois concis, précis et pratique (maximum 2-3 lignes par suggestion).`;
  }

  /**
   * Prompt suggestions pour base de données (multi-BDD)
   */
  buildSuggestionsPromptDatabase(dbConfig) {
    const dbType = dbConfig.type || 'postgresql';
    
    return `Analyse cette configuration de base de données ${dbType.toUpperCase()} et suggère exactement 3 optimisations concrètes :

Type de BDD : ${dbType}
${dbType === 'mongodb' ? 'Collection' : 'Table'} : ${dbConfig.table}
Champs : ${JSON.stringify(dbConfig.fields)}
Filtres : ${JSON.stringify(dbConfig.filters || [])}

Suggère des optimisations spécifiques à ${dbType} pour :
${dbType === 'mongodb' ? `
- Indexes composés pour améliorer les performances de find()
- Agrégations avec le pipeline MongoDB ($match, $group, $project)
- Stratégies de sharding si pertinent
` : `
- Indexes B-tree ou GIN pour améliorer les performances de requêtes
- Requêtes SQL optimisées avec EXPLAIN
- Agrégations utiles (COUNT, SUM, AVG, GROUP BY)
`}
- Stratégies de caching (Redis)
- Validation au niveau de la BDD

Format strict : Liste numérotée (1. 2. 3.) avec impact et implémentation.
Sois concis et pratique (maximum 2-3 lignes par suggestion).`;
  }
}

module.exports = new CodeGenerator();