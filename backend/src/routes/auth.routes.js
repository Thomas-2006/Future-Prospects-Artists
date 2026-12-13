const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const config = require('../config/env');
const ctrl = require('../controllers/auth.controller');

const router = Router();

// Limita intentos repetidos (fuerza bruta) sobre registro e inicio de sesión
const authLimiter = rateLimit({
  windowMs: config.authRateLimit.windowMs,
  max: config.authRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' },
});

router.post('/register', authLimiter, ctrl.register);

module.exports = router;
