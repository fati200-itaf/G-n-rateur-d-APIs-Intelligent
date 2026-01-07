export class StorageService {
  static async saveAPI(apiData) {
    try {
      const id = `api:${Date.now()}`;
      const data = {
        id,
        ...apiData,
        timestamp: Date.now()
      };
      
      await window.storage.set(id, JSON.stringify(data));
      return data;
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      throw error;
    }
  }

  static async loadHistory() {
    try {
      const keys = await window.storage.list('api:');
      const apis = [];
      
      for (const key of keys.keys) {
        try {
          const result = await window.storage.get(key);
          if (result && result.value) {
            apis.push(JSON.parse(result.value));
          }
        } catch (e) {
          console.log('Key not found:', key);
        }
      }
      
      return apis.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('Erreur chargement historique:', error);
      return [];
    }
  }

  static async loadAPI(id) {
    try {
      const result = await window.storage.get(id);
      if (result && result.value) {
        return JSON.parse(result.value);
      }
      return null;
    } catch (error) {
      console.error('Erreur chargement API:', error);
      return null;
    }
  }

  static async deleteAPI(id) {
    try {
      await window.storage.delete(id);
      return true;
    } catch (error) {
      console.error('Erreur suppression:', error);
      return false;
    }
  }

  static async clearHistory() {
    try {
      const keys = await window.storage.list('api:');
      for (const key of keys.keys) {
        await window.storage.delete(key);
      }
      return true;
    } catch (error) {
      console.error('Erreur nettoyage:', error);
      return false;
    }
  }
}