/**
 * Classe d'erreur personnalisée
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Middleware de gestion des erreurs
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log de l'erreur
  console.error('❌ Erreur:', {
    message: err.message,
    statusCode: err.statusCode,
    stack: err.stack
  });

  // Environnement de développement - détails complets
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      error: err.message,
      stack: err.stack,
      details: err
    });
  } 
  // Environnement de production - erreurs simplifiées
  else {
    // Erreur opérationnelle prévue
    if (err.isOperational) {
      res.status(err.statusCode).json({
        success: false,
        status: err.status,
        error: err.message
      });
    } 
    // Erreur de programmation ou inconnue
    else {
      res.status(500).json({
        success: false,
        status: 'error',
        error: 'Une erreur est survenue'
      });
    }
  }
};

/**
 * Middleware pour les routes non trouvées
 */
const notFoundHandler = (req, res, next) => {
  const err = new AppError(
    `Route ${req.originalUrl} non trouvée`,
    404
  );
  next(err);
};

/**
 * Wrapper pour les fonctions async
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  notFoundHandler,
  asyncHandler
};