import { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';

export const useStorage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await StorageService.loadHistory();
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const saveAPI = async (apiData) => {
    const saved = await StorageService.saveAPI(apiData);
    await loadHistory();
    return saved;
  };

  const loadAPI = async (id) => {
    return await StorageService.loadAPI(id);
  };

  const deleteAPI = async (id) => {
    await StorageService.deleteAPI(id);
    await loadHistory();
  };

  return { history, loading, saveAPI, loadAPI, deleteAPI, refresh: loadHistory };
};