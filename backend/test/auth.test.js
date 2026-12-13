const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const db = require('./helpers/db');
const config = require('../src/config/env');
const { User, ArtistProfile } = require('../src/models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

const valid = { name: 'Camila Andrade', email: 'camila@example.com', password: 'Pintura2026', role: 'artist', acceptTerms: true };
const register = (body = valid) => request(app).post('/api/auth/register').send(body);

describe('FPA-8 · Registro con roles', () => {
  test('registra a un artista, cifra la contraseña y crea su perfil', async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Camila Andrade', email: 'camila@example.com', role: 'artist' });
    expect(res.body.user.passwordHash).toBeUndefined();

    const saved = await User.findOne({ email: valid.email }).select('+passwordHash');
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/);          // hash bcrypt
    expect(saved.passwordHash).not.toContain(valid.password);   // nunca texto plano
    const profile = await ArtistProfile.findOne({ userId: saved._id });
    expect(profile.displayName).toBe('Camila Andrade');
  });

  test('registra a un comprador sin crear perfil de artista', async () => {
    const res = await register({ ...valid, email: 'comprador@example.com', role: 'buyer' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('buyer');
    expect(await ArtistProfile.countDocuments()).toBe(0);
  });

  test('guarda la fecha y hora del consentimiento (LOPDP)', async () => {
    const before = Date.now();
    await register();
    const saved = await User.findOne({ email: valid.email });
    expect(saved.consentAcceptedAt.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(saved.consentAcceptedAt.getTime()).toBeLessThanOrEqual(Date.now() + 1000);
  });

  test('rechaza un correo repetido (sin distinguir mayúsculas)', async () => {
    await register();
    const res = await register({ ...valid, email: 'CAMILA@example.com' });
    expect(res.status).toBe(409);
    expect(res.body.errors.email).toBeDefined();
    expect(await User.countDocuments()).toBe(1);
  });

  test.each([
    ['muy corta', 'Ab1'],
    ['sin números', 'SoloLetrasAqui'],
    ['sin letras', '123456789'],
    ['demasiado larga', 'A1' + 'x'.repeat(80)],
  ])('rechaza contraseña %s', async (_, password) => {
    const res = await register({ ...valid, password });
    expect(res.status).toBe(400);
    expect(res.body.errors.password).toBeDefined();
  });

  test('rechaza correo inválido, nombre vacío y rol inexistente', async () => {
    expect((await register({ ...valid, email: 'no-es-correo' })).body.errors.email).toBeDefined();
    expect((await register({ ...valid, name: ' ' })).body.errors.name).toBeDefined();
    expect((await register({ ...valid, role: 'superuser' })).body.errors.role).toBeDefined();
  });

  test('no permite registrarse como administrador', async () => {
    const res = await register({ ...valid, role: 'admin' });
    expect(res.status).toBe(400);
    expect(await User.countDocuments()).toBe(0);
  });

  test('exige aceptar los términos y la política de privacidad', async () => {
    for (const acceptTerms of [false, undefined, 'true', 1]) {
      const res = await register({ ...valid, acceptTerms });
      expect(res.status).toBe(400);
      expect(res.body.errors.acceptTerms).toBeDefined();
    }
    expect(await User.countDocuments()).toBe(0);
  });

  test('rechaza objetos en lugar de textos (inyección NoSQL)', async () => {
    const res = await register({ ...valid, email: { $gt: '' } });
    expect(res.status).toBe(400);
  });
});

