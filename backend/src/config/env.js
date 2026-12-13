// Configuración centralizada y validada de variables de entorno
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const ms = require('ms');

const env = process.env.NODE_ENV || 'development';
const isProd = env === 'production';
const isTest = env === 'test';

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '2h';
const sessionMs = ms(jwtExpiresIn);
if (!sessionMs || typeof sessionMs !== 'number') {
  throw new Error(`JWT_EXPIRES_IN no es válido: "${jwtExpiresIn}". Usa valores como 30m, 2h o 7d.`);
}

const config = {
  env, isProd, isTest,
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn,
  sessionMs,
  cookieName: 'fpa_token',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  uploadDir: path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads')),
  maxImageBytes: 5 * 1024 * 1024, // 5 MB para fotos de perfil y banner
  bcryptRounds: isTest ? 4 : 12,
  authRateLimit: { windowMs: 15 * 60 * 1000, max: isTest ? 10000 : 30 },
};

if (!config.jwtSecret || config.jwtSecret.length < 32) {
  throw new Error('Falta JWT_SECRET o es muy corto (mínimo 32 caracteres). Genera uno con: openssl rand -hex 32');
}
if (!isTest && !config.mongoUri) {
  throw new Error('Falta MONGODB_URI en backend/.env (cadena de conexión de MongoDB Atlas o local).');
}

module.exports = config;
