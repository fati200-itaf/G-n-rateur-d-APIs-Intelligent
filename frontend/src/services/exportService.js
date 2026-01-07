import JSZip from 'jszip';

export class ExportService {
  static generatePackageJson(apiName, apiDescription, dbType = null) {
    const dependencies = {
      express: '^4.18.2',
      cors: '^2.8.5',
      dotenv: '^16.0.3',
      joi: '^17.9.2',
      helmet: '^7.1.0',
      'express-rate-limit': '^7.1.5',
      morgan: '^1.10.0'
    };

    // Ajouter les packages spécifiques selon le type de BDD
    if (dbType === 'postgresql') {
      dependencies.pg = '^8.11.3';
    } else if (dbType === 'mysql') {
      dependencies.mysql2 = '^3.6.5';
    } else if (dbType === 'mongodb') {
      dependencies.mongodb = '^6.3.0';
    }

    return JSON.stringify({
      name: apiName.toLowerCase().replace(/\s+/g, '-'),
      version: '1.0.0',
      description: apiDescription,
      type: 'module',
      main: 'server.js',
      scripts: {
        start: 'node server.js',
        dev: 'nodemon server.js',
        test: 'jest'
      },
      dependencies,
      devDependencies: {
        nodemon: '^3.0.1',
        jest: '^29.5.0'
      },
      keywords: ['api', 'rest', 'nodejs', 'express'],
      author: '',
      license: 'MIT'
    }, null, 2);
  }

  static generateReadme(apiName, apiDescription, apiType, endpoints, dbType = null) {
    const dbInfo = dbType ? `
**Base de données:** ${dbType === 'postgresql' ? 'PostgreSQL 🐘' : dbType === 'mysql' ? 'MySQL 🐬' : 'MongoDB 🍃'}` : '';

    return `# ${apiName}

${apiDescription}

## 📋 Description

Cette API a été générée automatiquement par le Générateur d'APIs Intelligent.

**Type:** ${apiType === 'calculation' ? 'API de Calcul' : 'API Base de Données'}${dbInfo}

## 🚀 Installation

\`\`\`bash
# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env

# Éditer .env avec vos configurations
\`\`\`

${apiType === 'database' && dbType ? `
## 🗄️ Configuration de la base de données

${dbType === 'mongodb' ? `
### MongoDB
1. Installez MongoDB ou utilisez MongoDB Atlas
2. Configurez la connexion dans \`.env\`:
   \`\`\`env
   MONGODB_URI=mongodb://localhost:27017/mydb
   DB_NAME=mydb
   \`\`\`
` : dbType === 'mysql' ? `
### MySQL
1. Installez MySQL
2. Créez la base de données:
   \`\`\`sql
   CREATE DATABASE mydb;
   \`\`\`
3. Configurez la connexion dans \`.env\`:
   \`\`\`env
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=mydb
   DB_USER=root
   DB_PASSWORD=your_password
   \`\`\`
` : `
### PostgreSQL
1. Installez PostgreSQL
2. Créez la base de données:
   \`\`\`bash
   createdb mydb
   \`\`\`
3. Configurez la connexion dans \`.env\`:
   \`\`\`env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=mydb
   DB_USER=postgres
   DB_PASSWORD=your_password
   \`\`\`
`}
` : ''}
## 💻 Utilisation

### Démarrer le serveur

\`\`\`bash
# Mode développement
npm run dev

# Mode production
npm start
\`\`\`

Le serveur démarre sur \`http://localhost:3000\`

## 📡 Endpoints

${endpoints || 'Voir api-documentation.yaml pour la liste complète des endpoints'}

## 🧪 Tests

\`\`\`bash
npm test
\`\`\`

## 📚 Documentation

- Documentation OpenAPI/Swagger: voir \`api-documentation.yaml\`
- Importer dans Swagger UI ou Postman pour tester l'API

## 🔒 Sécurité

- Validation des inputs avec Joi
- Protection CORS configurée
- Gestion des erreurs centralisée
- Variables d'environnement pour les données sensibles
${apiType === 'database' ? `- Protection contre les injections ${dbType === 'mongodb' ? 'NoSQL' : 'SQL'}` : ''}

## 📝 Configuration

Créez un fichier \`.env\` à la racine:

\`\`\`env
PORT=3000
NODE_ENV=development
${apiType === 'database' && dbType === 'mongodb' ? `MONGODB_URI=mongodb://localhost:27017/mydb
DB_NAME=mydb` : apiType === 'database' && dbType === 'mysql' ? `DB_HOST=localhost
DB_PORT=3306
DB_NAME=mydb
DB_USER=root
DB_PASSWORD=password` : apiType === 'database' ? `DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydb
DB_USER=postgres
DB_PASSWORD=password` : ''}
\`\`\`

## 🛠️ Technologies

- Node.js
- Express.js
- Joi (validation)
${apiType === 'database' && dbType === 'postgresql' ? '- PostgreSQL (pg)' : ''}
${apiType === 'database' && dbType === 'mysql' ? '- MySQL (mysql2)' : ''}
${apiType === 'database' && dbType === 'mongodb' ? '- MongoDB (driver natif)' : ''}

## 📅 Informations

- Générée le: ${new Date().toLocaleString('fr-FR')}
- Générateur: Générateur d'APIs Intelligent
- Version: 1.0.0

## 📄 License

MIT

---

Créé avec ❤️ par le Générateur d'APIs Intelligent
`;
  }

  static generateEnvExample(apiType, dbConfig = null) {
    let content = `# Configuration du serveur
PORT=3000
NODE_ENV=development

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Sécurité
# En production, mettez NODE_ENV=production pour activer la CSP stricte de Helmet
`;

    if (apiType === 'database' && dbConfig) {
      const dbType = dbConfig.type || 'postgresql';
      
      if (dbType === 'mongodb') {
        content += `
# Base de données MongoDB
MONGODB_URI=${dbConfig.connectionString || 'mongodb://localhost:27017/mydb'}
DB_NAME=${dbConfig.database || 'mydb'}

# Options MongoDB
MONGODB_POOL_SIZE=10
`;
      } else if (dbType === 'mysql') {
        content += `
# Base de données MySQL
DB_HOST=${dbConfig.host || 'localhost'}
DB_PORT=${dbConfig.port || 3306}
DB_NAME=${dbConfig.database || 'mydb'}
DB_USER=${dbConfig.username || 'root'}
DB_PASSWORD=${dbConfig.password || 'your_password'}

# Options MySQL
DB_CONNECTION_LIMIT=10
DB_QUEUE_LIMIT=0
`;
      } else {
        // PostgreSQL
        content += `
# Base de données PostgreSQL
DB_HOST=${dbConfig.host || 'localhost'}
DB_PORT=${dbConfig.port || 5432}
DB_NAME=${dbConfig.database || 'mydb'}
DB_USER=${dbConfig.username || 'postgres'}
DB_PASSWORD=${dbConfig.password || 'your_password'}
DB_POOL_MIN=2
DB_POOL_MAX=10
`;
      }

      content += `
# JWT (si utilisé)
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
`;
    }

    return content;
  }

  static generateGitignore() {
    return `# Dependencies
node_modules/
package-lock.json
yarn.lock

# Environment variables
.env
.env.local
.env.*.local

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# Testing
coverage/
.nyc_output/

# Production
dist/
build/
`;
  }

  // ✅ MÉTHODE CORRIGÉE - Crée et télécharge un vrai ZIP
  static async exportAsZip(apiData) {
    try {
      const dbType = apiData.dbConfig?.type || null;
      
      const files = {
        'server.js': apiData.code,
        'package.json': this.generatePackageJson(apiData.name, apiData.description, dbType),
        'README.md': this.generateReadme(
          apiData.name, 
          apiData.description, 
          apiData.type,
          apiData.endpoints,
          dbType
        ),
        '.env.example': this.generateEnvExample(apiData.type, apiData.dbConfig),
        '.gitignore': this.generateGitignore(),
        'api-documentation.yaml': apiData.documentation || '# Documentation OpenAPI'
      };

      // Créer une nouvelle instance JSZip
      const zip = new JSZip();

      // Ajouter tous les fichiers au ZIP
      Object.entries(files).forEach(([filename, content]) => {
        zip.file(filename, content);
      });

      // Générer le fichier ZIP
      console.log('Génération du ZIP...');
      const blob = await zip.generateAsync({ 
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 9 }
      });

      // Télécharger le fichier
      const zipFilename = `${apiData.name.toLowerCase().replace(/\s+/g, '-')}-api.zip`;
      this.downloadBlob(zipFilename, blob);

      console.log('✅ ZIP téléchargé avec succès!');
      return files;

    } catch (error) {
      console.error('❌ Erreur lors de l\'export:', error);
      alert(`Erreur lors de l'export: ${error.message}`);
      throw error;
    }
  }

  // Télécharger un fichier texte individuel
  static downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    this.downloadBlob(filename, blob);
  }

  // Méthode générique pour télécharger un Blob
  static downloadBlob(filename, blob) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    
    document.body.appendChild(a);
    a.click();
    
    // Nettoyage
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 100);
  }
}