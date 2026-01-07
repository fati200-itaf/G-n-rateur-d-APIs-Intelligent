import { useState } from 'react';
import { ClaudeService } from '../services/claudeService';
import { StorageService } from '../services/storageService';

export const useAPIGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const generate = async (config) => {
    setIsGenerating(true);
    setError(null);

    try {
      const code = await ClaudeService.generateAPICode(config);
      const documentation = await ClaudeService.generateOpenAPIDoc(
        config.apiName,
        config.apiDescription,
        code
      );

      const apiData = {
        name: config.apiName,
        description: config.apiDescription,
        type: config.apiType,
        code,
        documentation,
        inputs: config.inputs
      };

      await StorageService.saveAPI(apiData);

      return { code, documentation, apiData };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return { generate, isGenerating, error };
};