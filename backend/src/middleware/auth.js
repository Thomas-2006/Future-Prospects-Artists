const config = require('../config/env');
const { User } = require('../models');
const HttpError = require('../utils/httpError');
const { verifyToken } = require('../services/token');

// Protege rutas privadas: exige un token válido, no expirado y una cuenta activa
async function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies[config.cookieName];
  if (!token) throw new HttpError(401, 'Inicia sesión para continuar');
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new HttpError(401, 'Tu sesión expiró o no es válida. Inicia sesión de nuevo.');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new HttpError(401, 'Tu sesión expiró o no es válida. Inicia sesión de nuevo.');
  req.user = user;
  next();
}

// Control de acceso por rol (artist | buyer | admin)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'No tienes permiso para realizar esta acción');
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
