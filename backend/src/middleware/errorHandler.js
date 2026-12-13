const { ZodError } = require('zod');
const multer = require('multer');
const config = require('../config/env');
const HttpError = require('../utils/httpError');

function notFound(req, res) {
  res.status(404).json({ message: 'Recurso no encontrado' });
}

// Manejo uniforme de errores: nunca se filtran detalles internos al cliente
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.errors ? { errors: err.errors } : {}) });
  }
  if (err instanceof ZodError) {
    const errors = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_';
      if (!errors[key]) errors[key] = issue.message;
    }
    return res.status(400).json({ message: 'Revisa los datos ingresados', errors });
  }
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: `La imagen supera el máximo de ${config.maxImageBytes / (1024 * 1024)} MB` });
    }
    return res.status(400).json({ message: 'No se pudo procesar el archivo enviado' });
  }
  if (err && err.code === 11000) {
    return res.status(409).json({ message: 'Ese registro ya existe' });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la solicitud no es un JSON válido' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'La solicitud es demasiado grande' });
  }
  if (!config.isTest) console.error('[error]', err);
  return res.status(500).json({ message: 'Ocurrió un error inesperado. Inténtalo de nuevo.' });
}

module.exports = { notFound, errorHandler };
