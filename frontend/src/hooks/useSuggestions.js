import { useState } from 'react';
import { ClaudeService } from '../services/claudeService';

export const useSuggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const getSuggestions = async (apiType, logic, dbConfig) => {
    setLoading(true);
    try {
      const result = await ClaudeService.generateSuggestions(
        apiType,
        logic,
        dbConfig
      );
      setSuggestions(result);
      return result;
    } catch (error) {
      console.error('Error getting suggestions:', error);
      setSuggestions([]);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearSuggestions = () => {
    setSuggestions([]);
  };

  return { suggestions, loading, getSuggestions, clearSuggestions };
};