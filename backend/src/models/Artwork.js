// Colección: artworks — Obras publicadas (catálogo)
const { Schema, model } = require('mongoose');

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicIdOrKey: { type: String, trim: true }, // id en Cloudinary o clave en S3
    isCover: { type: Boolean, default: false },
  },
  { _id: false }
);

const artworkSchema = new Schema(
  {
    // artistId referencia a users (_id del artista), igual que en commissions, transactions y reviews
    artistId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'El título es obligatorio'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000 },
    technique: { type: String, required: [true, 'La técnica es obligatoria'], trim: true, maxlength: 80, index: true },
    category: { type: String, trim: true, maxlength: 60, index: true },
    dimensions: {
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
      depth: { type: Number, min: 0 },
      unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
    },
    // Regla de negocio: toda obra publicada debe tener un precio explícito y válido (> 0)
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      validate: { validator: (v) => typeof v === 'number' && v > 0, message: 'El precio debe ser mayor que 0' },
      index: true,
    },
    currency: { type: String, enum: ['USD'], default: 'USD' },
    city: { type: String, trim: true, index: true }, // filtros geográficos
    images: {
      type: [imageSchema],
      validate: { validator: (a) => Array.isArray(a) && a.length > 0, message: 'La obra debe tener al menos una imagen' },
    },
    status: {
      type: String,
      enum: { values: ['available', 'reserved', 'sold', 'hidden'], message: 'Estado no válido: {VALUE}' },
      default: 'available',
      index: true,
    },
  },
  { timestamps: true, collection: 'artworks' }
);

// Si ninguna imagen está marcada como portada, la primera lo será
artworkSchema.pre('validate', function () {
  if (this.images && this.images.length && !this.images.some((i) => i.isCover)) {
    this.images[0].isCover = true;
  }
});

// Índices para búsquedas y filtros del catálogo (precio, técnica, categoría, ciudad)
artworkSchema.index({ status: 1, technique: 1, category: 1, price: 1 });
artworkSchema.index({ status: 1, city: 1 });
artworkSchema.index({ title: 'text', description: 'text' });

module.exports = model('Artwork', artworkSchema);
