
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('❌ Error:', err);

  // Error de MongoDB duplicado
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field} ya está en uso`;
    error = {
      message,
      statusCode: 400
    };
  }

  // Error de validación de MongoDB
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    error = {
      message: messages.join(', '),
      statusCode: 400
    };
  }

  // Error de casteo de MongoDB
  if (err.name === 'CastError') {
    error = {
      message: 'Recurso no encontrado',
      statusCode: 404
    };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor'
  });
};

module.exports = errorHandler;