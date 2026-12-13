// Validaciones del modelo de datos (no requieren base de datos)
const { Types } = require('mongoose');
const { User, ArtistProfile, Artwork, Commission, Transaction, Review } = require('../src/models');
const { calculateFees } = require('../src/services/finance');
const { reviewEligibilityError } = require('../src/services/integrity');

const id = () => new Types.ObjectId();
const valid = async (doc) => { try { await doc.validate(); return true; } catch { return false; } };

describe('Modelo de datos (Mongoose)', () => {
  test('users: válido, correo en minúsculas, rol y consentimiento obligatorios', async () => {
    const u = new User({ name: 'Ana', email: 'ANA@mail.com', passwordHash: 'x', role: 'artist', consentAcceptedAt: new Date() });
    expect(await valid(u)).toBe(true);
    expect(u.email).toBe('ana@mail.com');
    expect(await valid(new User({ name: 'A', email: 'a@a.com', passwordHash: 'x', role: 'hacker', consentAcceptedAt: new Date() }))).toBe(false);
    expect(await valid(new User({ name: 'A', email: 'a@a.com', passwordHash: 'x' }))).toBe(false);
  });

  test('artistProfiles: biografía máxima de 500 caracteres', async () => {
    expect(await valid(new ArtistProfile({ userId: id(), displayName: 'Ana', specialties: ['óleo'], city: 'Quito' }))).toBe(true);
    expect(await valid(new ArtistProfile({ userId: id(), displayName: 'Ana', bio: 'x'.repeat(501) }))).toBe(false);
  });

  test('artworks: precio > 0, al menos una imagen y portada automática', async () => {
    const aw = new Artwork({ artistId: id(), title: 'Atardecer', technique: 'Óleo', price: 120, images: [{ url: 'https://x/y.jpg' }] });
    expect(await valid(aw)).toBe(true);
    expect(aw.images[0].isCover).toBe(true);
    const base = { artistId: id(), title: 'X', technique: 'Y', images: [{ url: 'u' }] };
    expect(await valid(new Artwork({ ...base, price: 0 }))).toBe(false);
    expect(await valid(new Artwork({ ...base }))).toBe(false);
    expect(await valid(new Artwork({ ...base, price: 10, images: [] }))).toBe(false);
    expect(await valid(new Artwork({ ...base, price: 10, status: 'vendido' }))).toBe(false);
  });

  test('commissions: estado inicial pending y comprador distinto del artista', async () => {
    const b = id();
    const c = new Commission({ buyerId: b, artistId: id(), title: 'Retrato', description: 'Retrato familiar' });
    expect(await valid(c)).toBe(true);
    expect(c.status).toBe('pending');
    expect(await valid(new Commission({ buyerId: b, artistId: b, title: 'T', description: 'd' }))).toBe(false);
  });

  test('transactions: comisión 7.5 %, coherencia de referencias y compra propia', async () => {
    const b = id(), a = id();
    const t = new Transaction({ referenceType: 'artwork', artworkId: id(), buyerId: b, sellerId: a, grossAmount: 100 });
    expect(await valid(t)).toBe(true);
    expect([t.platformFee, t.sellerNetAmount, t.status]).toEqual([7.5, 92.5, 'pending_payment']);
    expect(calculateFees(180)).toEqual({ platformFee: 13.5, sellerNetAmount: 166.5 });
    expect(await valid(new Transaction({ referenceType: 'artwork', buyerId: b, sellerId: a, grossAmount: 10 }))).toBe(false);
    expect(await valid(new Transaction({ referenceType: 'commission', commissionId: id(), artworkId: id(), buyerId: b, sellerId: a, grossAmount: 10 }))).toBe(false);
    expect(await valid(new Transaction({ referenceType: 'artwork', artworkId: id(), buyerId: b, sellerId: b, grossAmount: 10 }))).toBe(false);
  });

  describe('máquina de estados de transacciones', () => {
    const base = (status) => Transaction.hydrate({ _id: id(), referenceType: 'artwork', artworkId: id(), buyerId: id(), sellerId: id(), grossAmount: 100, commissionRate: 0.075, platformFee: 7.5, sellerNetAmount: 92.5, status });
    test.each([
      ['pending_payment', 'held_escrow', true], ['pending_payment', 'failed', true], ['pending_payment', 'released', false],
      ['held_escrow', 'released', true], ['held_escrow', 'disputed', true], ['held_escrow', 'refunded', false],
      ['disputed', 'released', true], ['disputed', 'refunded', true], ['released', 'held_escrow', false], ['refunded', 'disputed', false],
    ])('%s → %s permitido: %s', async (from, to, ok) => {
      const d = base(from); d.status = to;
      expect(await valid(d)).toBe(ok);
    });
    test('released y refunded son inmutables en sus montos', async () => {
      const a = base('released'); a.grossAmount = 999;
      const b = base('refunded'); b.sellerNetAmount = 1;
      expect(await valid(a)).toBe(false);
      expect(await valid(b)).toBe(false);
    });
  });

  test('reviews: calificación 1 a 5 entera, sin autovaloración y solo transacciones released', async () => {
    const b = id(), a = id();
    expect(await valid(new Review({ transactionId: id(), reviewerId: b, artistId: a, rating: 5 }))).toBe(true);
    expect(await valid(new Review({ transactionId: id(), reviewerId: b, artistId: a, rating: 6 }))).toBe(false);
    expect(await valid(new Review({ transactionId: id(), reviewerId: b, artistId: a, rating: 4.5 }))).toBe(false);
    expect(await valid(new Review({ transactionId: id(), reviewerId: a, artistId: a, rating: 5 }))).toBe(false);
    expect(reviewEligibilityError({ status: 'held_escrow', buyerId: b }, b)).not.toBeNull();
    expect(reviewEligibilityError({ status: 'released', buyerId: b }, a)).not.toBeNull();
    expect(reviewEligibilityError({ status: 'released', buyerId: b }, b)).toBeNull();
  });
});
