export const validators = {
  isValidAPIName: (name) => {
    if (!name || name.trim().length < 3) {
      return { valid: false, error: 'Le nom doit contenir au moins 3 caractères' };
    }
    if (!/^[a-zA-Z0-9\s-_]+$/.test(name)) {
      return { valid: false, error: 'Le nom ne peut contenir que des lettres, chiffres, espaces, tirets et underscores' };
    }
    return { valid: true };
  },

  isValidDescription: (description) => {
    if (!description || description.trim().length < 10) {
      return { valid: false, error: 'La description doit contenir au moins 10 caractères' };
    }
    return { valid: true };
  },

  isValidCalculationInput: (input) => {
    if (!input.name || input.name.trim().length === 0) {
      return { valid: false, error: 'Le nom du paramètre est requis' };
    }
    if (!input.description || input.description.trim().length === 0) {
      return { valid: false, error: 'La description du paramètre est requise' };
    }
    return { valid: true };
  },

  isValidDatabaseConfig: (config) => {
    if (!config.table || config.table.trim().length === 0) {
      return { valid: false, error: 'Le nom de la table est requis' };
    }
    if (!config.fields || config.fields.length === 0) {
      return { valid: false, error: 'Au moins un champ est requis' };
    }
    return { valid: true };
  },

  validateAPIConfig: (config) => {
    const errors = [];

    const nameCheck = validators.isValidAPIName(config.apiName);
    if (!nameCheck.valid) errors.push(nameCheck.error);

    const descCheck = validators.isValidDescription(config.apiDescription);
    if (!descCheck.valid) errors.push(descCheck.error);

    if (config.apiType === 'calculation') {
      if (!config.calculationLogic || config.calculationLogic.trim().length < 10) {
        errors.push('La logique de calcul doit être décrite (min 10 caractères)');
      }
      config.calculationInputs.forEach((input, i) => {
        const inputCheck = validators.isValidCalculationInput(input);
        if (!inputCheck.valid) {
          errors.push(`Paramètre ${i + 1}: ${inputCheck.error}`);
        }
      });
    } else {
      const dbCheck = validators.isValidDatabaseConfig(config.dbConfig);
      if (!dbCheck.valid) errors.push(dbCheck.error);
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
};