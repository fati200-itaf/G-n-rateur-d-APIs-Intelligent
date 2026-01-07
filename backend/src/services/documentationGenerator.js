const fetch = require('node-fetch');

class DocumentationGenerator {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    // ✅ Modèle et URL mis à jour vers gemini-2.5-flash
    this.apiUrl = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';
    this.model = 'gemini-2.5-flash';
  }

  /**
   * Générer la documentation OpenAPI avec Gemini
   */
  async generateOpenAPI({ apiName, apiDescription, apiType, code }) {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY non configurée');
    }

    const prompt = `Tu es un expert en documentation API OpenAPI 3.0. Analyse ce code d'API Node.js/Express et génère une documentation OpenAPI 3.0 complète en YAML.

API : ${apiName}
Description : ${apiDescription}
Type : ${apiType === 'calculation' ? 'API de Calcul' : 'API Base de Données'}

CODE À ANALYSER :
${code}

GÉNÈRE UN DOCUMENT OPENAPI 3.0 YAML COMPLET AVEC :

1. Section Info :
   - version: 1.0.0
   - title: ${apiName}
   - description: ${apiDescription}
   - contact (email: support@example.com)
   - license: MIT

2. Servers :
   - url: http://localhost:3000
     description: Serveur de développement
   - url: https://api.example.com
     description: Serveur de production

3. Paths - Pour CHAQUE endpoint détecté dans le code :
   - Summary et description détaillés en français
   - Parameters (query, path) avec type, description, required, example
   - RequestBody avec schema JSON Schema complet
   - Responses :
     * 200 : Succès avec schema et exemple réaliste
     * 400 : Erreur de validation avec exemple
     * 404 : Non trouvé (si applicable)
     * 500 : Erreur serveur
   - Tags pour organisation logique

4. Components/Schemas :
   - Schémas réutilisables pour tous les objets de données
   - Properties avec type, format, description, example
   - Required fields clairement identifiés
   - Examples concrets et réalistes

5. Tags :
   - Liste des tags utilisés avec descriptions

FORMAT : YAML valide et bien indenté (2 espaces)
IMPORTANT : Retourne UNIQUEMENT le YAML, sans explications ni balises markdown.`;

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
            temperature: 0.5,
            maxOutputTokens: 2500,
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erreur API Gemini: ${response.statusText}`);
      }

      const data = await response.json();
      const documentation = data.candidates[0].content.parts[0].text
        .replace(/```yaml\n?/g, '')
        .replace(/```yml\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      return documentation;
    } catch (error) {
      console.error('Erreur génération documentation avec Gemini:', error);
      throw new Error('Échec de la génération de la documentation');
    }
  }
}

module.exports = new DocumentationGenerator();