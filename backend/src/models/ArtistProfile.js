// Colección: artistProfiles — Perfil público del artista (relación 1:1 con users)
const { Schema, model } = require('mongoose');

const artistProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    bio: { type: String, trim: true, maxlength: [500, 'La biografía admite máximo 500 caracteres'] },
    // Arreglo para filtrar por técnica/disciplina (p. ej. ['óleo', 'ilustración digital'])
    specialties: { type: [String], default: [], index: true },
    city: { type: String, trim: true, index: true },
    country: { type: String, trim: true, default: 'Ecuador' },
    avatarUrl: { type: String, trim: true },  // foto de perfil
    bannerUrl: { type: String, trim: true },  // imagen de portada
    portfolioUrl: { type: String, trim: true },
    socialLinks: {
      instagram: { type: String, trim: true },
      behance: { type: String, trim: true },
      tiktok: { type: String, trim: true },
      website: { type: String, trim: true },
    },
    acceptsCommissions: { type: Boolean, default: true }, // habilita el botón "Solicitar encargo"
    // Se recalculan al crear una reseña (ver Review.recalculateArtistRating)
    ratingAvg: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true, collection: 'artistProfiles' }
);

module.exports = model('ArtistProfile', artistProfileSchema);
