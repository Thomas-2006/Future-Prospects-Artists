// Cálculo de comisión de la plataforma (7.5 % por defecto, ver FPA-18)
const DEFAULT_COMMISSION_RATE = 0.075;
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function calculateFees(grossAmount, commissionRate = DEFAULT_COMMISSION_RATE) {
  const platformFee = round2(grossAmount * commissionRate);
  const sellerNetAmount = round2(grossAmount - platformFee);
  return { platformFee, sellerNetAmount };
}

module.exports = { DEFAULT_COMMISSION_RATE, round2, calculateFees };
