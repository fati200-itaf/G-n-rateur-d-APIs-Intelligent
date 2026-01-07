import React from 'react';
import { CheckCircle, AlertCircle, Loader, XCircle } from 'lucide-react';

const TestResults = ({ result }) => {
  const getIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'warning':
        return <AlertCircle className="w-6 h-6 text-amber-600" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Loader className="w-6 h-6 text-gray-600 animate-spin" />;
    }
  };

  const getBorderColor = () => {
    switch (result.status) {
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'warning':
        return 'border-amber-200 bg-amber-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-xl p-6 border-2 ${getBorderColor()}`}>
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        {getIcon()}
        Résultats des tests
      </h3>
      
      <p className="text-gray-700 mb-4 font-medium">{result.message}</p>
      
      {result.details && (
        <div className="space-y-2">
          {result.details.map((detail, i) => (
            <div 
              key={i} 
              className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200"
            >
              {detail.passed ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
              <span className="text-sm text-gray-700">{detail.check}</span>
            </div>
          ))}
        </div>
      )}

      {result.status === 'success' && (
        <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg">
          <p className="text-sm text-green-800 font-medium">
            ✨ Votre API est prête pour le déploiement !
          </p>
        </div>
      )}
    </div>
  );
};

export default TestResults;