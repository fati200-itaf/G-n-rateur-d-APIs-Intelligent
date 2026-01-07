import React from 'react';

const CalculationConfig = ({ 
  calculationInputs, 
  setCalculationInputs, 
  calculationLogic, 
  setCalculationLogic 
}) => {
  const addInput = () => {
    setCalculationInputs([...calculationInputs, { 
      name: '', 
      type: 'number', 
      description: '' 
    }]);
  };

  const updateInput = (index, field, value) => {
    const newInputs = [...calculationInputs];
    newInputs[index][field] = value;
    setCalculationInputs(newInputs);
  };

  const removeInput = (index) => {
    setCalculationInputs(calculationInputs.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-gray-700">
          Paramètres d'entrée
        </label>
        <button
          onClick={addInput}
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          + Ajouter
        </button>
      </div>
      
      {calculationInputs.map((input, index) => (
        <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm font-medium text-gray-600">
              Paramètre {index + 1}
            </span>
            {calculationInputs.length > 1 && (
              <button
                onClick={() => removeInput(index)}
                className="text-red-500 hover:text-red-600 text-sm"
              >
                Supprimer
              </button>
            )}
          </div>
          
          <input
            type="text"
            value={input.name}
            onChange={(e) => updateInput(index, 'name', e.target.value)}
            placeholder="Nom du paramètre (ex: montant)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
          />
          
          <select
            value={input.type}
            onChange={(e) => updateInput(index, 'type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
          >
            <option value="number">Nombre</option>
            <option value="string">Texte</option>
            <option value="boolean">Booléen</option>
            <option value="array">Tableau</option>
            <option value="object">Objet</option>
          </select>
          
          <input
            type="text"
            value={input.description}
            onChange={(e) => updateInput(index, 'description', e.target.value)}
            placeholder="Description (ex: Le montant à calculer)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      ))}
      
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Logique de calcul
        </label>
        <textarea
          value={calculationLogic}
          onChange={(e) => setCalculationLogic(e.target.value)}
          placeholder="Décrivez la logique: ex: multiplier le montant par le taux de TVA..."
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>
    </div>
  );
};

export default CalculationConfig;