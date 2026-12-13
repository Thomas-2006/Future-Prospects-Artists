const bcrypt = require('bcryptjs');
const config = require('../config/env');
const { User, ArtistProfile } = require('../models');
const HttpError = require('../utils/httpError');
const { toPublicUser } = require('../utils/serializers');
const { registerSchema } = require('../validators/auth.validators');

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


module.exports = {
  register,
};
