const codeGenerator = require('../services/codeGenerator');
const documentationGenerator = require('../services/documentationGenerator');

class ApiController {
  /**
   * Générer une API complète
   */
  async generateAPI(req, res, next) {
    try {
      // ✅ CORRECTION : Ajouter dbConfig dans la destructuration
      const { apiName, apiDescription, apiType, inputs, logic, dbConfig } = req.body;

      console.log(`Génération de l'API: ${apiName}`);
      console.log('📦 Données reçues:', { apiName, apiType, hasDbConfig: !!dbConfig });

      // ✅ CORRECTION : Passer dbConfig à generateCode
      const code = await codeGenerator.generateCode({
        apiName,
        apiDescription,
        apiType,
        inputs,
        logic,
        dbConfig  // ✅ AJOUT DE CETTE LIGNE
      });

      // Générer la documentation
      const documentation = await documentationGenerator.generateOpenAPI({
        apiName,
        apiDescription,
        apiType,
        code
      });

      res.status(200).json({
        success: true,
        data: {
          code,
          documentation,
          metadata: {
            apiName,
            apiType,
            generatedAt: new Date().toISOString(),
            linesOfCode: code.split('\n').length
          }
        }
      });
    } catch (error) {
      console.error('Erreur génération API:', error);
      next(error);
    }
  }

  /**
   * Obtenir des suggestions d'optimisation
   */
  async getSuggestions(req, res, next) {
    try {
      const { apiType, logic, dbConfig } = req.body;

      console.log('Génération de suggestions...');
      console.log('📦 Type:', apiType, 'hasDbConfig:', !!dbConfig);

      const suggestions = await codeGenerator.generateSuggestions({
        apiType,
        logic,
        dbConfig
      });

      res.status(200).json({
        success: true,
        data: {
          suggestions,
          count: suggestions.length
        }
      });
    } catch (error) {
      console.error('Erreur suggestions:', error);
      next(error);
    }
  }

  /**
   * Tester une API générée
   */
  async testAPI(req, res, next) {
    try {
      const { code } = req.body;

      if (!code) {
        return res.status(400).json({
          success: false,
          error: 'Le code est requis pour le test'
        });
      }

      console.log('Test de l\'API...');

      // Effectuer les tests
      const testResults = {
        status: 'running',
        checks: []
      };

      // Test 1: Présence d'Express
      const hasExpress = code.includes('express');
      testResults.checks.push({
        name: 'Framework Express',
        passed: hasExpress,
        description: 'Vérifie la présence du framework Express'
      });

      // Test 2: Validation des inputs
      const hasValidation = code.includes('joi') || 
                           code.includes('validator') || 
                           code.includes('validate');
      testResults.checks.push({
        name: 'Validation des inputs',
        passed: hasValidation,
        description: 'Vérifie la présence de validation des données'
      });

      // Test 3: Gestion des erreurs
      const hasErrorHandling = code.includes('try') && code.includes('catch');
      testResults.checks.push({
        name: 'Gestion des erreurs',
        passed: hasErrorHandling,
        description: 'Vérifie la gestion des erreurs'
      });

      // Test 4: CORS
      const hasCors = code.includes('cors');
      testResults.checks.push({
        name: 'Configuration CORS',
        passed: hasCors,
        description: 'Vérifie la configuration CORS'
      });

      // Test 5: Opérations asynchrones
      const hasAsync = code.includes('async') && code.includes('await');
      testResults.checks.push({
        name: 'Opérations asynchrones',
        passed: hasAsync,
        description: 'Vérifie l\'utilisation d\'async/await'
      });

      // Calculer le score
      const passedChecks = testResults.checks.filter(c => c.passed).length;
      testResults.score = passedChecks;
      testResults.maxScore = testResults.checks.length;
      testResults.status = passedChecks === testResults.maxScore 
        ? 'success' 
        : passedChecks >= 3 
          ? 'warning' 
          : 'error';

      res.status(200).json({
        success: true,
        data: testResults
      });
    } catch (error) {
      console.error('Erreur test:', error);
      next(error);
    }
  }

  /**
   * Générer la documentation OpenAPI
   */
  async generateDocumentation(req, res, next) {
    try {
      const { apiName, apiDescription, code } = req.body;

      console.log(`Génération documentation pour: ${apiName}`);

      const documentation = await documentationGenerator.generateOpenAPI({
        apiName,
        apiDescription,
        code
      });

      res.status(200).json({
        success: true,
        data: {
          documentation
        }
      });
    } catch (error) {
      console.error('Erreur documentation:', error);
      next(error);
    }
  }
}

module.exports = new ApiController();