const jwt = require('jsonwebtoken');
const config = require('../config/env');

// Opciones de la cookie de sesión: HTTP-only (no accesible desde JavaScript, evita robo por XSS)
// y sameSite 'strict' (no se envía desde otros sitios, mitiga CSRF).
function cookieOptions() {
  return { httpOnly: true, sameSite: 'strict', secure: config.isProd, maxAge: config.sessionMs, path: '/' };
}

function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user._id),
    expiresIn: config.jwtExpiresIn,
  });
}

function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
}

function setAuthCookie(res, token) {
  res.cookie(config.cookieName, token, cookieOptions());
}

function clearAuthCookie(res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(config.cookieName, opts);
}

module.exports = { signToken, verifyToken, setAuthCookie, clearAuthCookie };
