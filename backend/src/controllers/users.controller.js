const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { User, ArtistProfile } = require('../models');
const HttpError = require('../utils/httpError');
const { clearAuthCookie } = require('../services/token');
const storage = require('../services/storage');

// GET /api/users/me/export — el titular descarga sus datos personales (derecho de acceso, LOPDP)
async function exportData(req, res) {
  const u = req.user;
  const profile = await ArtistProfile.findOne({ userId: u._id }).lean();
  if (profile) delete profile.__v;
  res.setHeader('Content-Disposition', 'attachment; filename="mis-datos-future-prospects-artists.json"');
  res.json({
    exportedAt: new Date().toISOString(),
    user: {
      id: String(u._id), name: u.name, email: u.email, role: u.role, isActive: u.isActive,
      consentAcceptedAt: u.consentAcceptedAt, createdAt: u.createdAt, updatedAt: u.updatedAt,
    },
    artistProfile: profile || null,
  });
}

const deleteSchema = z.object({
  password: z.string({ required_error: 'Ingresa tu contraseña', invalid_type_error: 'Ingresa tu contraseña' }).min(1, 'Ingresa tu contraseña').max(72),
});

// DELETE /api/users/me — el titular elimina su cuenta y sus datos (derecho de supresión, LOPDP)
async function deleteAccount(req, res) {
  const { password } = deleteSchema.parse(req.body);
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (user.role === 'admin') throw new HttpError(403, 'Las cuentas de administrador no se eliminan desde aquí');
  if (!(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(400, 'La contraseña no es correcta', { password: 'La contraseña no es correcta' });
  }
  const profile = await ArtistProfile.findOne({ userId: user._id });
  if (profile) {
    await storage.deleteByUrl(profile.avatarUrl);
    await storage.deleteByUrl(profile.bannerUrl);
    await ArtistProfile.deleteOne({ _id: profile._id });
  }
  await User.deleteOne({ _id: user._id });
  clearAuthCookie(res);
  res.json({ message: 'Tu cuenta y tus datos personales fueron eliminados' });
}

module.exports = { exportData, deleteAccount };
