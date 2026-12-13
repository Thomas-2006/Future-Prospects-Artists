// Colección: commissions — Encargos de obras personalizadas
const { Schema, model } = require('mongoose');

const progressNoteSchema = new Schema(
  {
    note: { type: String, required: true, trim: true, maxlength: 1000 },
    imageUrl: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const commissionSchema = new Schema(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    artistId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Describe lo que necesitas'], trim: true, maxlength: 3000 },
    technique: { type: String, trim: true, maxlength: 80 },
    dimensions: {
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 },
      depth: { type: Number, min: 0 },
      unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
    },
    proposedBudget: { type: Number, min: 0 },
    agreedPrice: { type: Number, min: 0 }, // opcional hasta que haya acuerdo
    dueDate: { type: Date },
    progressNotes: { type: [progressNoteSchema], default: [] }, // hitos y fotos de avance
    status: {
      type: String,
      enum: {
        values: ['pending', 'quoted', 'accepted', 'in_progress', 'delivered', 'completed', 'cancelled', 'rejected'],
        message: 'Estado no válido: {VALUE}',
      },
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true, collection: 'commissions' }
);

// Un usuario no puede encargarse una obra a sí mismo
commissionSchema.pre('validate', function () {
  if (this.buyerId && this.artistId && String(this.buyerId) === String(this.artistId)) {
    this.invalidate('artistId', 'El comprador y el artista deben ser usuarios distintos');
  }
});

module.exports = model('Commission', commissionSchema);
