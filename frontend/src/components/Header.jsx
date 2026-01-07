import React from 'react';
import { Sparkles, Code2, History } from 'lucide-react';

const Header = ({ activeTab, setActiveTab, historyCount }) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border border-purple-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 rounded-2xl">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Générateur d'APIs Intelligent
            </h1>
            <p className="text-gray-600 mt-1">Créez des APIs professionnelles avec l'IA</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'create'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Code2 className="w-5 h-5 inline mr-2" />
            Créer
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <History className="w-5 h-5 inline mr-2" />
            Historique ({historyCount})
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;