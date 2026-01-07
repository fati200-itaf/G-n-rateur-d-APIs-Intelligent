// frontend/src/services/claudeService.js

const API_BASE_URL = 'http://localhost:3000/api';

export class ClaudeService {
  /**
   * Générer le code d'une API
   */
  static async generateAPICode(config) {
    // ✅ CORRECTION : Ajouter dbConfig dans la destructuration
    const { apiName, apiDescription, apiType, inputs, logic, dbConfig } = config;
    
    try {
      console.log('📤 Envoi requête génération API...', config);

      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // ✅ CORRECTION : Inclure dbConfig dans le body
        body: JSON.stringify({
          apiName,
          apiDescription,
          apiType,
          inputs,
          logic,
          dbConfig  // ✅ AJOUT DE CETTE LIGNE
        }),
      });

      console.log('📥 Réponse reçue, status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la génération');
      }

      const result = await response.json();
      console.log('✅ Génération réussie');

      // Retourne le code directement pour compatibilité avec l'ancien code
      return result.data.code;
    } catch (error) {
      console.error('❌ Erreur génération code:', error);
      throw error;
    }
  }

  /**
   * Générer la documentation OpenAPI
   */
  static async generateOpenAPIDoc(apiName, apiDescription, code) {
    try {
      const response = await fetch(`${API_BASE_URL}/documentation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiName,
          apiDescription,
          code
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la génération de documentation');
      }

      const result = await response.json();
      return result.data.documentation;
    } catch (error) {
      console.error('Erreur génération documentation:', error);
      throw error;
    }
  }

  /**
   * Générer des suggestions d'optimisation
   */
  static async generateSuggestions(apiType, logic, dbConfig) {
    try {
      console.log('📤 Envoi requête suggestions...', { apiType, logic, dbConfig });

      const response = await fetch(`${API_BASE_URL}/suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiType,
          logic,
          dbConfig
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Erreur serveur:', errorData);
        throw new Error(errorData.error || 'Erreur lors de la récupération des suggestions');
      }

      const result = await response.json();
      return result.data.suggestions;
    } catch (error) {
      console.error('❌ Erreur suggestions:', error);
      throw error;
    }
  }

  /**
   * Tester une API générée
   */
  static async testAPI(code) {
    try {
      const response = await fetch(`${API_BASE_URL}/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du test');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Erreur test:', error);
      throw error;
    }
  }
}