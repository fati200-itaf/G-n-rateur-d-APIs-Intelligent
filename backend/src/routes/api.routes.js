const express = require('express');
const apiController = require('../controllers/apiController');
const exportController = require('../controllers/exportController');
const { validateGeneration, validateExport } = require('../middleware/validator');

const router = express.Router();

// Route info
router.get('/', (req, res) => {
  res.json({
    name: 'API Generator',
    version: '1.0.0',
    endpoints: {
      generate: 'POST /api/generate',
      suggestions: 'POST /api/suggestions',
      test: 'POST /api/test',
      export: 'POST /api/export'
    }
  });
});

/**
 * @route   POST /api/generate
 * @desc    Générer le code d'une API
 * @access  Public
 */
router.post('/generate', validateGeneration, apiController.generateAPI);

/**
 * @route   POST /api/suggestions
 * @desc    Obtenir des suggestions d'optimisation
 * @access  Public
 */
router.post('/suggestions', apiController.getSuggestions);

/**
 * @route   POST /api/test
 * @desc    Tester une API générée
 * @access  Public
 */
router.post('/test', apiController.testAPI);

/**
 * @route   POST /api/documentation
 * @desc    Générer la documentation OpenAPI
 * @access  Public
 */
router.post('/documentation', apiController.generateDocumentation);

/**
 * @route   POST /api/export
 * @desc    Exporter l'API en fichier ZIP
 * @access  Public
 */
router.post('/export', validateExport, exportController.exportZip);

module.exports = router;