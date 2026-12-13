// Reglas de integridad que se validan en la capa de servicio (controladores)
const mongoose = require('mongoose');

// Verifica que los usuarios referenciados existan (artistId, buyerId, sellerId, reviewerId)
async function assertUsersExist(...ids) {
  const found = await mongoose.model('User').countDocuments({ _id: { $in: ids } });
  if (found !== new Set(ids.map(String)).size) {
    throw new Error('Alguno de los usuarios referenciados no existe');
  }
}

// Una reseña solo la puede crear el comprador de una transacción liberada (completada)
function reviewEligibilityError(transaction, reviewerId) {
  if (!transaction) return 'La transacción no existe';
  if (transaction.status !== 'released') return 'Solo se puede valorar una transacción completada (released)';
  if (String(transaction.buyerId) !== String(reviewerId)) return 'Solo el comprador de la transacción puede valorar';
  return null;
}

module.exports = { assertUsersExist, reviewEligibilityError };
