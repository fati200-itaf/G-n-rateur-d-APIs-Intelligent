import React from 'react';
import { History, Database, Zap, Clock, Trash2 } from 'lucide-react';

const HistoryList = ({ history, selectedId, onLoad }) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <History className="w-6 h-6 text-indigo-600" />
        Historique des APIs ({history.length})
      </h2>
      
      {history.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Database className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Aucune API générée</p>
          <p className="text-sm mt-2">Créez votre première API pour commencer</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((api) => (
            <div
              key={api.id}
              className={`p-5 rounded-xl border-2 transition-all cursor-pointer hover:shadow-md ${
                selectedId === api.id
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
              onClick={() => onLoad(api.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {api.type === 'calculation' ? (
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <Zap className="w-4 h-4 text-indigo-600" />
                      </div>
                    ) : (
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Database className="w-4 h-4 text-purple-600" />
                      </div>
                    )}
                    <h3 className="font-bold text-gray-800 text-lg">{api.name}</h3>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {api.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(api.timestamp).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 rounded">
                      {api.type === 'calculation' ? 'Calcul' : 'Base de données'}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onLoad(api.id);
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-all"
                >
                  Charger
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryList;