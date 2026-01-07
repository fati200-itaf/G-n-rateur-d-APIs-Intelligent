const Joi = require('joi');

/**
 * Validation de la génération d'API
 */
const validateGeneration = (req, res, next) => {
  const schema = Joi.object({
    apiName: Joi.string()
      .min(3)
      .max(100)
      .required()
      .messages({
        'string.min': 'Le nom de l\'API doit contenir au moins 3 caractères',
        'string.max': 'Le nom de l\'API ne peut pas dépasser 100 caractères',
        'any.required': 'Le nom de l\'API est requis'
      }),

    apiDescription: Joi.string()
      .min(10)
      .max(500)
      .required()
      .messages({
        'string.min': 'La description doit contenir au moins 10 caractères',
        'string.max': 'La description ne peut pas dépasser 500 caractères',
        'any.required': 'La description est requise'
      }),

    apiType: Joi.string()
      .valid('calculation', 'database')
      .required()
      .messages({
        'any.only': 'Le type doit être "calculation" ou "database"',
        'any.required': 'Le type d\'API est requis'
      }),

    // Pour les APIs de calcul
    inputs: Joi.when('apiType', {
      is: 'calculation',
      then: Joi.array()
        .items(
          Joi.object({
            name: Joi.string().required(),
            type: Joi.string()
              .valid('number', 'string', 'boolean', 'array', 'object')
              .required(),
            description: Joi.string().required()
          })
        )
        .min(1)
        .required()
        .messages({
          'array.min': 'Au moins un paramètre d\'entrée est requis',
          'any.required': 'Les paramètres d\'entrée sont requis pour une API de calcul'
        }),
      otherwise: Joi.optional()
    }),

    logic: Joi.when('apiType', {
      is: 'calculation',
      then: Joi.string()
        .min(10)
        .required()
        .messages({
          'string.min': 'La logique doit contenir au moins 10 caractères',
          'any.required': 'La logique de calcul est requise'
        }),
      otherwise: Joi.optional()
    }),

    // Pour les APIs base de données (nouvelle structure multi-BDD)
    dbConfig: Joi.when('apiType', {
      is: 'database',
      then: Joi.object({
        type: Joi.string()
          .valid('postgresql', 'mysql', 'mongodb')
          .required()
          .messages({
            'any.only': 'Le type de BDD doit être postgresql, mysql ou mongodb',
            'any.required': 'Le type de base de données est requis'
          }),

        // Configuration MongoDB
        connectionString: Joi.when('type', {
          is: 'mongodb',
          then: Joi.string().optional(),
          otherwise: Joi.optional()
        }),

        // Configuration PostgreSQL/MySQL
        host: Joi.when('type', {
          is: Joi.valid('postgresql', 'mysql'),
          then: Joi.string().optional(),
          otherwise: Joi.optional()
        }),

        port: Joi.when('type', {
          is: Joi.valid('postgresql', 'mysql'),
          then: Joi.number().min(1).max(65535).optional(),
          otherwise: Joi.optional()
        }),

        database: Joi.string().optional(),
        username: Joi.string().optional(),
        password: Joi.string().allow('').optional(),

        // Table/Collection et champs
        table: Joi.string()
          .min(1)
          .required()
          .messages({
            'any.required': 'Le nom de la table/collection est requis',
            'string.empty': 'Le nom de la table/collection ne peut pas être vide'
          }),

        fields: Joi.array()
          .items(Joi.string().min(1))
          .min(1)
          .required()
          .messages({
            'array.min': 'Au moins un champ est requis',
            'any.required': 'Les champs sont requis'
          }),

        filters: Joi.array()
          .items(Joi.string().min(1))
          .optional()
          .default([])
      })
      .required()
      .messages({
        'any.required': 'La configuration de base de données est requise pour une API database'
      }),
      otherwise: Joi.optional()
    })
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    console.error('❌ Erreurs de validation:', errors);

    return res.status(400).json({
      success: false,
      error: 'Validation échouée',
      details: errors
    });
  }

  req.validatedBody = value;
  next();
};

/**
 * Validation de l'export
 */
const validateExport = (req, res, next) => {
  const schema = Joi.object({
    apiName: Joi.string().required(),
    apiDescription: Joi.string().required(),
    apiType: Joi.string().valid('calculation', 'database').required(),
    code: Joi.string().min(50).required(),
    documentation: Joi.string().optional(),
    endpoints: Joi.string().optional(),
    
    // Pour inclure dbConfig dans l'export
    dbConfig: Joi.object({
      type: Joi.string().valid('postgresql', 'mysql', 'mongodb').optional(),
      host: Joi.string().optional(),
      port: Joi.number().optional(),
      database: Joi.string().optional(),
      username: Joi.string().optional(),
      password: Joi.string().optional(),
      connectionString: Joi.string().optional(),
      table: Joi.string().optional(),
      fields: Joi.array().items(Joi.string()).optional(),
      filters: Joi.array().items(Joi.string()).optional()
    }).optional()
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    console.error('❌ Erreurs de validation export:', errors);

    return res.status(400).json({
      success: false,
      error: 'Validation échouée',
      details: errors
    });
  }

  req.validatedBody = value;
  next();
};

/**
 * Validation des suggestions d'optimisation
 */
const validateSuggestions = (req, res, next) => {
  const schema = Joi.object({
    apiType: Joi.string()
      .valid('calculation', 'database')
      .required(),

    logic: Joi.when('apiType', {
      is: 'calculation',
      then: Joi.string().min(10).required(),
      otherwise: Joi.optional()
    }),

    dbConfig: Joi.when('apiType', {
      is: 'database',
      then: Joi.object({
        type: Joi.string().valid('postgresql', 'mysql', 'mongodb').optional(),
        table: Joi.string().optional(),
        fields: Joi.array().items(Joi.string()).optional(),
        filters: Joi.array().items(Joi.string()).optional()
      }).required(),
      otherwise: Joi.optional()
    })
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));

    console.error('❌ Erreurs de validation suggestions:', errors);

    return res.status(400).json({
      success: false,
      error: 'Validation échouée',
      details: errors
    });
  }

  req.validatedBody = value;
  next();
};

module.exports = {
  validateGeneration,
  validateExport,
  validateSuggestions
};