const mongoose = require('mongoose');
const { User, ArtistProfile } = require('../models');
const HttpError = require('../utils/httpError');
const { toPublicProfile } = require('../utils/serializers');
const { updateProfileSchema } = require('../validators/artist.validators');
const storage = require('../services/storage');

// Obtiene el perfil del artista autenticado (lo crea si por algún motivo no existe)
async function ensureProfile(user) {
  return ArtistProfile.findOneAndUpdate(
    { userId: user._id },
    { $setOnInsert: { userId: user._id, displayName: user.name } },
    { upsert: true, new: true }
  );
}

// GET /api/artists/me
async function getOwn(req, res) {
  res.json({ profile: toPublicProfile(await ensureProfile(req.user)) });
}

// PUT /api/artists/me — solo se actualizan campos permitidos (sin asignación masiva)
async function updateOwn(req, res) {
  const data = updateProfileSchema.parse(req.body);
  const profile = await ensureProfile(req.user);
  profile.set({
    displayName: data.displayName,
    bio: data.bio,
    specialties: data.specialties,
    city: data.city,
    country: data.country,
    acceptsCommissions: data.acceptsCommissions,
    portfolioUrl: data.portfolioUrl,
    socialLinks: data.socialLinks,
  });
  await profile.save();
  res.json({ message: 'Perfil actualizado', profile: toPublicProfile(profile) });
}

// POST /api/artists/me/avatar | /banner — sube la imagen y reemplaza la anterior
const uploadImage = (field, folder) => async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Selecciona una imagen');
  const profile = await ensureProfile(req.user);
  const { url } = await storage.saveImage(req.file.buffer, folder);
  const previous = profile[field];
  profile[field] = url;
  await profile.save();
  await storage.deleteByUrl(previous);
  res.json({ message: 'Imagen actualizada', profile: toPublicProfile(profile) });
};

// GET /api/artists/:id — perfil público (visible sin iniciar sesión)
async function getPublic(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Artista no encontrado');
  const profile = await ArtistProfile.findById(id);
  const owner = profile && (await User.findById(profile.userId).select('isActive'));
  if (!profile || !owner || !owner.isActive) throw new HttpError(404, 'Artista no encontrado');
  res.json({ profile: toPublicProfile(profile) });
}

module.exports = {
  ensureProfile, getOwn, updateOwn, getPublic,
  uploadAvatar: uploadImage('avatarUrl', 'avatars'),
  uploadBanner: uploadImage('bannerUrl', 'banners'),
};
