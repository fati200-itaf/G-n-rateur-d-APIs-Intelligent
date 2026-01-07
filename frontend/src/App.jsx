import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import APITypeSelector from './components/APITypeSelector';
import CalculationConfig from './components/CalculationConfig';
import DatabaseConfig from './components/DatabaseConfig';
import CodeDisplay from './components/CodeDisplay';
import TestResults from './components/TestResults';
import HistoryList from './components/HistoryList';
import { ClaudeService } from './services/claudeService';
import { StorageService } from './services/storageService';
import { ExportService } from './services/exportService';
import { Sparkles, Loader, Settings } from 'lucide-react';

const App = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [apiType, setApiType] = useState('calculation');
  const [apiName, setApiName] = useState('');
  const [apiDescription, setApiDescription] = useState('');
  const [calculationInputs, setCalculationInputs] = useState([
    { name: '', type: 'number', description: '' }
  ]);
  const [calculationLogic, setCalculationLogic] = useState('');
  
  // ✅ CORRECTION : Initialisation complète de dbConfig
  const [dbConfig, setDbConfig] = useState({ 
    type: '',
    host: 'localhost',
    port: 5432,
    database: '',
    username: '',
    password: '',
    connectionString: '',
    table: '', 
    fields: [], 
    filters: [] 
  });
  
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [apiHistory, setApiHistory] = useState([]);
  const [documentation, setDocumentation] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const history = await StorageService.loadHistory();
    setApiHistory(history);
  };

  // ✅ CORRECTION : Fonction handleGenerateAPI complètement refaite
  const handleGenerateAPI = async () => {
    if (!apiName || !apiDescription) {
      alert('Veuillez remplir le nom et la description de l\'API');
      return;
    }

    // Validation spécifique pour calculation
    if (apiType === 'calculation') {
      if (!calculationLogic || calculationLogic.length < 10) {
        alert('Veuillez décrire la logique de calcul (minimum 10 caractères)');
        return;
      }
      if (calculationInputs.length === 0 || !calculationInputs[0].name) {
        alert('Veuillez définir au moins un paramètre d\'entrée');
        return;
      }
    }

    // Validation spécifique pour database
    if (apiType === 'database') {
      if (!dbConfig.type) {
        alert('Veuillez sélectionner un type de base de données (PostgreSQL, MySQL ou MongoDB)');
        return;
      }
      if (!dbConfig.table) {
        alert('Veuillez spécifier le nom de la table/collection');
        return;
      }
      if (!dbConfig.fields || dbConfig.fields.length === 0) {
        alert('Veuillez définir au moins un champ');
        return;
      }
    }

    setIsGenerating(true);
    setGeneratedCode('');
    setDocumentation('');
    setTestResult(null);

    try {
      // ✅ CORRECTION : Structure du payload selon le type d'API
      const config = {
        apiName,
        apiDescription,
        apiType,
        // Pour calculation : inputs + logic
        ...(apiType === 'calculation' && {
          inputs: calculationInputs,
          logic: calculationLogic
        }),
        // Pour database : dbConfig
        ...(apiType === 'database' && {
          dbConfig: dbConfig
        })
      };

      console.log('📤 Config envoyée:', JSON.stringify(config, null, 2));

      const response = await ClaudeService.generateAPICode(config);
      
      // Gérer la réponse selon le format
      const code = response.data?.code || response.code || response;
      setGeneratedCode(code);

      const doc = await ClaudeService.generateOpenAPIDoc(
        apiName, 
        apiDescription, 
        code
      );
      setDocumentation(doc);

      const apiData = await StorageService.saveAPI({
        name: apiName,
        description: apiDescription,
        type: apiType,
        code: code,
        documentation: doc,
        inputs: apiType === 'calculation' ? calculationInputs : undefined,
        logic: apiType === 'calculation' ? calculationLogic : undefined,
        dbConfig: apiType === 'database' ? dbConfig : undefined
      });

      await loadHistory();
      setSelectedHistoryId(apiData.id);

    } catch (error) {
      console.error('❌ Erreur génération:', error);
      alert('Erreur lors de la génération de l\'API: ' + (error.message || 'Erreur inconnue'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTest = async () => {
    if (!generatedCode) {
      alert('Générez d\'abord une API');
      return;
    }

    setTestResult({ status: 'running', message: 'Test en cours...' });

    setTimeout(() => {
      const checks = {
        hasExpress: generatedCode.includes('express'),
        hasValidation: generatedCode.includes('validate') || 
                       generatedCode.includes('joi') || 
                       generatedCode.includes('validator'),
        hasErrorHandling: generatedCode.includes('try') && 
                         generatedCode.includes('catch'),
        hasCors: generatedCode.includes('cors'),
        hasAsync: generatedCode.includes('async')
      };

      const passedChecks = Object.values(checks).filter(Boolean).length;
      const totalChecks = Object.keys(checks).length;

      setTestResult({
        status: passedChecks === totalChecks ? 'success' : 'warning',
        message: passedChecks === totalChecks 
          ? '✅ Tous les tests sont passés !' 
          : `⚠️ ${passedChecks}/${totalChecks} tests passés`,
        details: [
          { check: 'Framework Express', passed: checks.hasExpress },
          { check: 'Validation des inputs', passed: checks.hasValidation },
          { check: 'Gestion des erreurs', passed: checks.hasErrorHandling },
          { check: 'Configuration CORS', passed: checks.hasCors },
          { check: 'Fonctions asynchrones', passed: checks.hasAsync }
        ]
      });
    }, 2000);
  };

  const handleExport = async () => {
    if (!generatedCode) {
      alert('Générez d\'abord une API');
      return;
    }

    try {
      await ExportService.exportAsZip({
        name: apiName,
        description: apiDescription,
        type: apiType,
        code: generatedCode,
        documentation: documentation,
        dbConfig: apiType === 'database' ? dbConfig : undefined
      });
    } catch (error) {
      console.error('Erreur export:', error);
      alert('Erreur lors de l\'export: ' + error.message);
    }
  };

  const handleGetSuggestions = async () => {
    if (apiType === 'calculation' && !calculationLogic) {
      alert('Veuillez décrire la logique de calcul');
      return;
    }
    if (apiType === 'database' && !dbConfig.table) {
      alert('Veuillez configurer la base de données');
      return;
    }

    try {
      const suggestionsList = await ClaudeService.generateSuggestions(
        apiType,
        calculationLogic,
        dbConfig
      );
      setSuggestions(suggestionsList);
    } catch (error) {
      console.error('Erreur suggestions:', error);
      
      // Si c'est une erreur de rate limit, afficher un message spécifique
      if (error.message.includes('Too Many Requests') || error.message.includes('429')) {
        alert('⏰ Trop de requêtes. Veuillez attendre 1 minute avant de réessayer.');
      } else {
        alert('Impossible de générer des suggestions pour le moment.');
      }
    }
  };

  // ✅ CORRECTION : Fonction handleLoadHistory mise à jour
  const handleLoadHistory = async (id) => {
    const api = await StorageService.loadAPI(id);
    if (api) {
      setApiName(api.name);
      setApiDescription(api.description);
      setApiType(api.type);
      setGeneratedCode(api.code);
      setDocumentation(api.documentation || '');
      
      if (api.type === 'calculation') {
        setCalculationInputs(api.inputs || [{ name: '', type: 'number', description: '' }]);
        setCalculationLogic(api.logic || '');
      } else {
        setDbConfig(api.dbConfig || {
          type: '',
          host: 'localhost',
          port: 5432,
          database: '',
          username: '',
          password: '',
          connectionString: '',
          table: '',
          fields: [],
          filters: []
        });
      }
      
      setSelectedHistoryId(id);
      setActiveTab('create');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Header 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          historyCount={apiHistory.length}
        />

        {activeTab === 'create' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Configuration Panel */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Settings className="w-6 h-6 text-indigo-600" />
                Configuration
              </h2>

              <APITypeSelector 
                apiType={apiType}
                setApiType={setApiType}
              />

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom de l'API *
                  </label>
                  <input
                    type="text"
                    value={apiName}
                    onChange={(e) => setApiName(e.target.value)}
                    placeholder="ex: Calculateur de TVA"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={apiDescription}
                    onChange={(e) => setApiDescription(e.target.value)}
                    placeholder="Décrivez ce que fait votre API..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {apiType === 'calculation' ? (
                <CalculationConfig
                  calculationInputs={calculationInputs}
                  setCalculationInputs={setCalculationInputs}
                  calculationLogic={calculationLogic}
                  setCalculationLogic={setCalculationLogic}
                />
              ) : (
                <DatabaseConfig
                  dbConfig={dbConfig}
                  setDbConfig={setDbConfig}
                />
              )}

              {(calculationLogic || dbConfig.table) && (
                <div className="mt-6">
                  <button
                    onClick={handleGetSuggestions}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    Obtenir des suggestions IA
                  </button>
                  {suggestions.length > 0 && (
                    <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                      <p className="font-semibold text-amber-900 mb-2">
                        💡 Suggestions d'optimisation:
                      </p>
                      <ul className="space-y-2 text-sm text-amber-800">
                        {suggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleGenerateAPI}
                disabled={isGenerating}
                className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader className="w-6 h-6 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6" />
                    Générer l'API
                  </>
                )}
              </button>
            </div>

            {/* Results Panel */}
            <div className="space-y-6">
              {generatedCode && (
                <CodeDisplay
                  code={generatedCode}
                  onTest={handleTest}
                  onExport={handleExport}
                />
              )}

              {testResult && (
                <TestResults result={testResult} />
              )}

              {documentation && (
                <div className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    📄 Documentation OpenAPI
                  </h3>
                  <pre className="bg-gray-50 p-4 rounded-xl overflow-auto max-h-64 text-xs font-mono text-gray-700">
                    {documentation}
                  </pre>
                </div>
              )}
            </div>
          </div>
        ) : (
          <HistoryList
            history={apiHistory}
            selectedId={selectedHistoryId}
            onLoad={handleLoadHistory}
          />
        )}
      </div>
    </div>
  );
};

export default App;