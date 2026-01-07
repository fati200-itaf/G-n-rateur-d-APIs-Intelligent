export const formatters = {
  formatDate: (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatFileSize: (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  },

  formatAPIType: (type) => {
    return type === 'calculation' ? 'API de Calcul' : 'API Base de Données';
  },

  sanitizeFileName: (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  },

  formatCode: (code) => {
    // Simple formatting - in production use prettier
    return code
      .replace(/\t/g, '  ')
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n');
  },

  truncateText: (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
};