// Colección: transactions — Transacciones y custodia (escrow)
const { Schema, model } = require('mongoose');
const { DEFAULT_COMMISSION_RATE, calculateFees } = require('../services/finance');

// Máquina de estados de la transacción
const TRANSITIONS = {
  pending_payment: ['held_escrow', 'failed'],
  held_escrow: ['released', 'disputed'],
  disputed: ['released', 'refunded'],
  released: [],  // inmutable
  refunded: [],  // inmutable
  failed: [],
};
const FINANCIAL_FIELDS = ['grossAmount', 'commissionRate', 'platformFee', 'sellerNetAmount'];

const transactionSchema = new Schema(
  {
    referenceType: { type: String, required: true, enum: ['artwork', 'commission'] },
    artworkId: { type: Schema.Types.ObjectId, ref: 'Artwork' },       // obligatorio si referenceType = 'artwork'
    commissionId: { type: Schema.Types.ObjectId, ref: 'Commission' }, // obligatorio si referenceType = 'commission'
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    grossAmount: { type: Number, required: true, min: [0.01, 'El monto debe ser mayor que 0'] },
    commissionRate: { type: Number, min: 0, max: 1, default: DEFAULT_COMMISSION_RATE },
    platformFee: { type: Number, min: 0 },
    sellerNetAmount: { type: Number, min: 0 },
    paymentProvider: { type: String, trim: true },        // p. ej. Payphone, Kushki, Stripe
    providerTransactionId: { type: String, trim: true },  // id devuelto por la pasarela
    status: {
      type: String,
      enum: ['pending_payment', 'held_escrow', 'released', 'refunded', 'disputed', 'failed'],
      default: 'pending_payment',
      index: true,
      // Guarda el estado anterior para validar la transición al guardar
      set: function (value, prior) {
        if (!this.isNew && this.$locals.prevStatus === undefined) this.$locals.prevStatus = prior;
        return value;
      },
    },
    releasedAt: { type: Date },
  },
  { timestamps: true, collection: 'transactions' }
);

transactionSchema.pre('validate', function () {
  // 1) Coherencia referenceType ↔ artworkId / commissionId
  if (this.referenceType === 'artwork' && (!this.artworkId || this.commissionId)) {
    this.invalidate('artworkId', "Con referenceType 'artwork' se requiere artworkId y no debe existir commissionId");
  }
  if (this.referenceType === 'commission' && (!this.commissionId || this.artworkId)) {
    this.invalidate('commissionId', "Con referenceType 'commission' se requiere commissionId y no debe existir artworkId");
  }
  // 2) Nadie compra su propia obra
  if (this.buyerId && this.sellerId && String(this.buyerId) === String(this.sellerId)) {
    this.invalidate('sellerId', 'El comprador y el vendedor deben ser usuarios distintos');
  }
  // 3) Cálculo automático de comisión y neto del artista
  if (this.isNew && typeof this.grossAmount === 'number') {
    const f = calculateFees(this.grossAmount, this.commissionRate);
    if (this.platformFee === undefined) this.platformFee = f.platformFee;
    if (this.sellerNetAmount === undefined) this.sellerNetAmount = f.sellerNetAmount;
  }
  // 4) Transiciones de estado permitidas e inmutabilidad financiera
  if (!this.isNew) {
    const prev = this.$locals.prevStatus !== undefined ? this.$locals.prevStatus : this.status;
    if (this.isModified('status') && this.$locals.prevStatus !== undefined) {
      if (!(TRANSITIONS[prev] || []).includes(this.status)) {
        this.invalidate('status', `Transición no permitida: ${prev} → ${this.status}`);
      }
    }
    if (['released', 'refunded'].includes(prev) && FINANCIAL_FIELDS.some((f) => this.isModified(f))) {
      this.invalidate('grossAmount', 'Una transacción released/refunded no admite cambios en sus montos');
    }
  }
  // 5) Fecha de liberación
  if (this.status === 'released' && !this.releasedAt) this.releasedAt = new Date();
});

transactionSchema.post('save', function () { this.$locals.prevStatus = undefined; });

transactionSchema.index({ buyerId: 1, createdAt: -1 });
transactionSchema.index({ sellerId: 1, createdAt: -1 });

const Transaction = model('Transaction', transactionSchema);
Transaction.TRANSITIONS = TRANSITIONS;
module.exports = Transaction;
