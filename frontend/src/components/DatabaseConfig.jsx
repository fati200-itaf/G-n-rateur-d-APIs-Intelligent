import React from 'react';

const DatabaseConfig = ({ dbConfig, setDbConfig }) => {
  const dbTypes = [
    { value: 'postgresql', label: 'PostgreSQL', icon: '🐘' },
    { value: 'mysql', label: 'MySQL', icon: '🐬' },
    { value: 'mongodb', label: 'MongoDB', icon: '🍃' }
  ];

  const handleDbTypeChange = (type) => {
    // Réinitialiser la config selon le type de BDD
    const defaultConfig = {
      type,
      host: 'localhost',
      port: type === 'postgresql' ? 5432 : type === 'mysql' ? 3306 : 27017,
      database: '',
      username: type === 'mongodb' ? '' : 'root',
      password: '',
      table: '',
      fields: [],
      filters: []
    };

    if (type === 'mongodb') {
      defaultConfig.connectionString = '';
    }

    setDbConfig(defaultConfig);
  };

  return (
    <div className="space-y-6">
      {/* Sélection du type de base de données */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Type de base de données
        </label>
        <div className="grid grid-cols-3 gap-3">
          {dbTypes.map((db) => (
            <button
              key={db.value}
              type="button"
              onClick={() => handleDbTypeChange(db.value)}
              className={`
                p-4 rounded-xl border-2 transition-all
                ${dbConfig.type === db.value
                  ? 'border-purple-500 bg-purple-50 shadow-md'
                  : 'border-gray-200 hover:border-purple-300 bg-white'
                }
              `}
            >
              <div className="text-3xl mb-2">{db.icon}</div>
              <div className="text-sm font-semibold text-gray-800">
                {db.label}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Configuration de connexion */}
      {dbConfig.type && (
        <>
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🔌 Configuration de connexion
            </h3>

            {dbConfig.type === 'mongodb' ? (
              // MongoDB: URL de connexion
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    URL de connexion MongoDB
                  </label>
                  <input
                    type="text"
                    value={dbConfig.connectionString || ''}
                    onChange={(e) => setDbConfig({
                      ...dbConfig, 
                      connectionString: e.target.value
                    })}
                    placeholder="mongodb://localhost:27017/mabase ou mongodb+srv://..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Format: mongodb://username:password@host:port/database
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom de la collection
                  </label>
                  <input
                    type="text"
                    value={dbConfig.table}
                    onChange={(e) => setDbConfig({...dbConfig, table: e.target.value})}
                    placeholder="ex: users, products, orders"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
            ) : (
              // PostgreSQL / MySQL: Configuration détaillée
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Hôte
                  </label>
                  <input
                    type="text"
                    value={dbConfig.host || 'localhost'}
                    onChange={(e) => setDbConfig({...dbConfig, host: e.target.value})}
                    placeholder="localhost ou IP"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Port
                  </label>
                  <input
                    type="number"
                    value={dbConfig.port || ''}
                    onChange={(e) => setDbConfig({...dbConfig, port: e.target.value})}
                    placeholder={dbConfig.type === 'postgresql' ? '5432' : '3306'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom de la base de données
                  </label>
                  <input
                    type="text"
                    value={dbConfig.database}
                    onChange={(e) => setDbConfig({...dbConfig, database: e.target.value})}
                    placeholder="ex: myapp_db"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom de la table
                  </label>
                  <input
                    type="text"
                    value={dbConfig.table}
                    onChange={(e) => setDbConfig({...dbConfig, table: e.target.value})}
                    placeholder="ex: users, products"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom d'utilisateur
                  </label>
                  <input
                    type="text"
                    value={dbConfig.username}
                    onChange={(e) => setDbConfig({...dbConfig, username: e.target.value})}
                    placeholder={dbConfig.type === 'postgresql' ? 'postgres' : 'root'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    value={dbConfig.password}
                    onChange={(e) => setDbConfig({...dbConfig, password: e.target.value})}
                    placeholder="Mot de passe de la BDD"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Configuration des champs */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📋 Structure des données
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Champs {dbConfig.type === 'mongodb' ? 'du document' : 'de la table'} (séparés par des virgules)
                </label>
                <input
                  type="text"
                  value={dbConfig.fields?.join(', ') || ''}
                  onChange={(e) => setDbConfig({
                    ...dbConfig, 
                    fields: e.target.value.split(',').map(f => f.trim()).filter(Boolean)
                  })}
                  placeholder={
                    dbConfig.type === 'mongodb' 
                      ? "ex: _id, name, email, createdAt"
                      : "ex: id, name, email, created_at, updated_at"
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Filtres optionnels (pour les requêtes GET)
                </label>
                <input
                  type="text"
                  value={dbConfig.filters?.join(', ') || ''}
                  onChange={(e) => setDbConfig({
                    ...dbConfig, 
                    filters: e.target.value.split(',').map(f => f.trim()).filter(Boolean)
                  })}
                  placeholder="ex: status, category, date_range"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Info box */}
          <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl">
            <p className="text-sm text-purple-900 font-medium mb-2">
              💡 Fonctionnalités générées
            </p>
            <ul className="text-xs text-purple-800 space-y-1">
              <li>• Endpoints CRUD complets (GET, POST, PUT, DELETE)</li>
              <li>• Pagination automatique ({dbConfig.type === 'mongodb' ? 'skip/limit' : 'LIMIT/OFFSET'})</li>
              <li>• Protection contre les injections {dbConfig.type === 'mongodb' ? 'NoSQL' : 'SQL'}</li>
              <li>• Validation des données avec Joi</li>
              <li>• Gestion des erreurs robuste</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
};

export default DatabaseConfig;