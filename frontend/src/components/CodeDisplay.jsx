import React, { useState } from 'react';
import { FileCode, Play, Download, Copy, Check } from 'lucide-react';

const CodeDisplay = ({ code, onTest, onExport }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-purple-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <FileCode className="w-6 h-6 text-indigo-600" />
          Code généré
        </h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-600" />
              Copié !
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copier
            </>
          )}
        </button>
      </div>
      
      <div className="relative">
        <pre className="bg-gray-900 text-green-400 p-4 rounded-xl overflow-auto max-h-96 text-sm font-mono">
          {code}
        </pre>
        <div className="absolute top-2 right-2 bg-gray-800 px-2 py-1 rounded text-xs text-gray-400">
          JavaScript
        </div>
      </div>
      
      <div className="flex gap-3 mt-4">
        <button
          onClick={onTest}
          className="flex-1 bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-all flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5" />
          Tester l'API
        </button>
        <button
          onClick={onExport}
          className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
        >
          <Download className="w-5 h-5" />
          Exporter ZIP
        </button>
      </div>
    </div>
  );
};

export default CodeDisplay;