import React from 'react';
import { Zap, Database } from 'lucide-react';

const APITypeSelector = ({ apiType, setApiType }) => {
  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-gray-700 mb-3">
        Type d'API
      </label>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setApiType('calculation')}
          className={`p-4 rounded-xl border-2 transition-all ${
            apiType === 'calculation'
              ? 'border-indigo-600 bg-indigo-50'
              : 'border-gray-200 hover:border-indigo-300'
          }`}
        >
          <Zap className="w-6 h-6 mx-auto mb-2 text-indigo-600" />
          <div className="font-medium text-gray-800">Calcul</div>
          <div className="text-xs text-gray-500 mt-1">Logique de calcul personnalisée</div>
        </button>
        <button
          onClick={() => setApiType('database')}
          className={`p-4 rounded-xl border-2 transition-all ${
            apiType === 'database'
              ? 'border-purple-600 bg-purple-50'
              : 'border-gray-200 hover:border-purple-300'
          }`}
        >
          <Database className="w-6 h-6 mx-auto mb-2 text-purple-600" />
          <div className="font-medium text-gray-800">Base de données</div>
          <div className="text-xs text-gray-500 mt-1">Requêtes SQL optimisées</div>
        </button>
      </div>
    </div>
  );
};

export default APITypeSelector;