const bcrypt = require('bcryptjs');
const config = require('../config/env');
const { User, ArtistProfile } = require('../models');
const HttpError = require('../utils/httpError');
const { toPublicUser } = require('../utils/serializers');
const { registerSchema } = require('../validators/auth.validators');
const { loginSchema } = require('../validators/auth.validators');
const { signToken, setAuthCookie, clearAuthCookie } = require('../services/token');

const emailTaken = () => new HttpError(409, 'Ese correo ya está registrado', { email: 'Ese correo ya está registrado' });

// POST /api/auth/register — crea la cuenta con contraseña cifrada (bcrypt) y registra el consentimiento LOPDP
async function register(req, res) {
  const data = registerSchema.parse(req.body);
  if (await User.exists({ email: data.email })) throw emailTaken();

  const passwordHash = await bcrypt.hash(data.password, config.bcryptRounds);
  let user;
  try {
    user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      consentAcceptedAt: new Date(), // fecha y hora exactas de la aceptación
    });
    if (data.role === 'artist') {
      await ArtistProfile.create({ userId: user._id, displayName: data.name });
    }
  } catch (err) {
    if (user) await User.deleteOne({ _id: user._id }); // compensación: no dejar cuentas a medias
    if (err && err.code === 11000) throw emailTaken();
    throw err;
  }
  res.status(201).json({ message: 'Cuenta creada. Ya puedes iniciar sesión.', user: toPublicUser(user) });
}

// Hash de relleno para que el tiempo de respuesta no revele si el correo existe
const DUMMY_HASH = bcrypt.hashSync('contrasena-de-relleno-1', config.bcryptRounds);

async function publicUserWithProfile(user) {
  let profileId;
  if (user.role === 'artist') {
    const profile = await ArtistProfile.findOne({ userId: user._id }).select('_id');
    profileId = profile && profile._id;
  }
  return toPublicUser(user, profileId);
}

// POST /api/auth/login — valida credenciales y emite un JWT en cookie HTTP-only
async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'Correo o contraseña incorrectos');
  if (!user.isActive) throw new HttpError(403, 'Tu cuenta está suspendida. Contacta al administrador.');

  setAuthCookie(res, signToken(user));
  res.json({ user: await publicUserWithProfile(user) });
}

// POST /api/auth/logout
function logout(req, res) {
  clearAuthCookie(res);
  res.json({ message: 'Sesión cerrada' });
}

// GET /api/auth/me — devuelve al usuario de la sesión actual
async function me(req, res) {
  res.json({ user: await publicUserWithProfile(req.user) });
}

module.exports = {
  register,
  login, logout, me,
};
