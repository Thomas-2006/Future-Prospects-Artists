// Colección: reviews — Valoraciones verificadas (una por transacción completada)
const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const reviewSchema = new Schema(
  {
    // unique evita reseñas duplicadas por compra
    transactionId: { type: Schema.Types.ObjectId, ref: 'Transaction', required: true, unique: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    artistId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'La calificación debe ser un entero de 1 a 5' },
    },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'reviews' }
);

// Nadie puede autovalorarse
reviewSchema.pre('validate', function () {
  if (this.reviewerId && this.artistId && String(this.reviewerId) === String(this.artistId)) {
    this.invalidate('reviewerId', 'Un usuario no puede valorarse a sí mismo');
  }
});

// Recalcula promedio y cantidad de reseñas del artista (se invoca tras crear una reseña)
reviewSchema.statics.recalculateArtistRating = async function (artistId) {
  const [agg] = await this.aggregate([
    { $match: { artistId: new mongoose.Types.ObjectId(String(artistId)) } },
    { $group: { _id: '$artistId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const ratingAvg = agg ? Math.round(agg.avg * 10) / 10 : 0;
  const ratingCount = agg ? agg.count : 0;
  await mongoose.model('ArtistProfile').updateOne({ userId: artistId }, { ratingAvg, ratingCount });
  return { ratingAvg, ratingCount };
};

module.exports = model('Review', reviewSchema);
