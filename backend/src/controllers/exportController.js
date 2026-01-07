const archiver = require('archiver');
const { Readable } = require('stream');

class ExportController {
  /**
   * Exporter l'API en fichier ZIP
   */
  async exportZip(req, res, next) {
    try {
      const { apiName, apiDescription, apiType, code, documentation } = req.body;

      console.log(`Export de l'API: ${apiName}`);

      // Créer l'archive ZIP
      const archive = archiver('zip', {
        zlib: { level: 9 }
      });

      // Nom du fichier sanitized
      const sanitizedName = apiName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Headers de réponse
      res.attachment(`${sanitizedName}.zip`);
      res.setHeader('Content-Type', 'application/zip');

      // Gestion des erreurs de l'archive
      archive.on('error', (err) => {
        throw err;
      });

      // Pipe l'archive vers la réponse
      archive.pipe(res);

      // Ajouter les fichiers à l'archive
      
      // 1. server.js
      archive.append(code, { name: 'server.js' });

      // 2. package.json
      const packageJson = this.generatePackageJson(apiName, apiDescription);
      archive.append(packageJson, { name: 'package.json' });

      // 3. README.md
      const readme = this.generateReadme(apiName, apiDescription, apiType);
      archive.append(readme, { name: 'README.md' });

      // 4. .env.example
      const envExample = this.generateEnvExample(apiType);
      archive.append(envExample, { name: '.env.example' });

      // 5. .gitignore
      const gitignore = this.generateGitignore();
      archive.append(gitignore, { name: '.gitignore' });

      // 6. api-documentation.yaml
      if (documentation) {
        archive.append(documentation, { name: 'api-documentation.yaml' });
      }

      // 7. Dockerfile
      const dockerfile = this.generateDockerfile();
      archive.append(dockerfile, { name: 'Dockerfile' });

      // 8. docker-compose.yml
      const dockerCompose = this.generateDockerCompose(sanitizedName);
      archive.append(dockerCompose, { name: 'docker-compose.yml' });

      // Finaliser l'archive
      await archive.finalize();

    } catch (error) {
      console.error('Erreur export:', error);
      next(error);
    }
  }

  /**
   * Générer package.json
   */
  generatePackageJson(apiName, apiDescription) {
    return JSON.stringify({
      name: apiName.toLowerCase().replace(/\s+/g, '-'),
      version: '1.0.0',
      description: apiDescription,
      main: 'server.js',
      scripts: {
        start: 'node server.js',
        dev: 'nodemon server.js',
        test: 'jest --coverage'
      },
      dependencies: {
        express: '^4.18.2',
        cors: '^2.8.5',
        dotenv: '^16.3.1',
        joi: '^17.11.0',
        helmet: '^7.1.0'
      },
      devDependencies: {
        nodemon: '^3.0.2',
        jest: '^29.7.0'
      },
      keywords: ['api', 'rest', 'nodejs', 'express'],
      author: '',
      license: 'MIT'
    }, null, 2);
  }

  /**
   * Générer README.md
   */
  generateReadme(apiName, apiDescription, apiType) {
    return `# ${apiName}

${apiDescription}

## 📋 Description

**Type:** ${apiType === 'calculation' ? 'API de Calcul' : 'API Base de Données'}

Cette API a été générée automatiquement par le Générateur d'APIs Intelligent.

## 🚀 Installation

\`\`\`bash
# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env

# Éditer .env avec vos configurations
\`\`\`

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

Consultez le fichier \`api-documentation.yaml\` pour la documentation complète des endpoints.

## 🧪 Tests

\`\`\`bash
npm test
\`\`\`

## 📚 Documentation

- Documentation OpenAPI/Swagger disponible dans \`api-documentation.yaml\`
- Importez ce fichier dans Swagger UI ou Postman pour tester l'API

## 🔒 Sécurité

- ✅ Validation des inputs avec Joi
- ✅ Protection CORS configurée
- ✅ Gestion des erreurs centralisée
- ✅ Helmet pour la sécurité HTTP
- ✅ Variables d'environnement pour les données sensibles

## 📝 Configuration

Créez un fichier \`.env\` à la racine du projet :

\`\`\`env
PORT=3000
NODE_ENV=development
${apiType === 'database' ? `DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydb
DB_USER=user
DB_PASSWORD=password` : ''}
\`\`\`

## 🛠️ Technologies

- Node.js
- Express.js
- Joi (validation)
- Helmet (sécurité)
${apiType === 'database' ? '- PostgreSQL' : ''}

## 🐳 Docker

Pour déployer avec Docker :

\`\`\`bash
docker-compose up -d
\`\`\`

## 📅 Informations

- **Générée le:** ${new Date().toLocaleString('fr-FR')}
- **Générateur:** Générateur d'APIs Intelligent
- **Version:** 1.0.0

## 📄 License

MIT

---

Créé avec ❤️ par le Générateur d'APIs Intelligent
`;
  }

  /**
   * Générer .env.example
   */
  generateEnvExample(apiType) {
    let content = `# Configuration du serveur
PORT=3000
NODE_ENV=development

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
`;

    if (apiType === 'database') {
      content += `
# Base de données
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydb
DB_USER=postgres
DB_PASSWORD=your_password_here

# Pool de connexions
DB_POOL_MIN=2
DB_POOL_MAX=10

# JWT (optionnel)
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
`;
    }

    return content;
  }

  /**
   * Générer .gitignore
   */
  generateGitignore() {
    return `# Dependencies
node_modules/
package-lock.json
yarn.lock

# Environment
.env
.env.local
.env.*.local

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Testing
coverage/
.nyc_output/

# Build
dist/
build/
`;
  }

  /**
   * Générer Dockerfile
   */
  generateDockerfile() {
    return `FROM node:18-alpine

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm ci --only=production

# Copier le reste des fichiers
COPY . .

# Exposer le port
EXPOSE 3000

# Variables d'environnement par défaut
ENV NODE_ENV=production

# Démarrer l'application
CMD ["npm", "start"]
`;
  }

  /**
   * Générer docker-compose.yml
   */
  generateDockerCompose(name) {
    return `version: '3.8'

services:
  ${name}:
    build: .
    container_name: ${name}
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
    networks:
      - app-network

networks:
  app-network:
    driver: bridge
`;
  }
}

module.exports = new ExportController();