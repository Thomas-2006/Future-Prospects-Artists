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

describe('FPA-9 · Inicio de sesión con JWT en cookie HTTP-only', () => {
  beforeEach(async () => { await register(); });
  const login = (body = { email: valid.email, password: valid.password }) => request(app).post('/api/auth/login').send(body);

  test('login correcto: cookie HttpOnly + SameSite=Strict y sin hash en la respuesta', async () => {
    const res = await login();
    expect(res.status).toBe(200);
    const cookie = res.headers['set-cookie'].find((c) => c.startsWith(`${config.cookieName}=`));
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(res.body.user.email).toBe(valid.email);
    expect(res.body.user.profileId).toBeDefined(); // el artista recibe el id de su perfil público
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|\$2[aby]\$/);
    expect(JSON.stringify(res.body)).not.toContain('token'); // el token solo viaja en la cookie
  });

  test('el token es un JWT HS256 firmado que expira', async () => {
    const res = await login();
    const token = res.headers['set-cookie'][0].split(';')[0].split('=')[1];
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    expect(payload.sub).toBeDefined();
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  test('el login no distingue entre correo inexistente y contraseña errónea', async () => {
    const a = await login({ email: valid.email, password: 'Incorrecta1' });
    const b = await login({ email: 'nadie@example.com', password: 'Incorrecta1' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.message).toBe(b.body.message);
    expect(a.headers['set-cookie']).toBeUndefined();
  });

  test('rechaza el login con objetos en lugar de textos (inyección NoSQL)', async () => {
    const res = await login({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  test('una cuenta suspendida no puede iniciar sesión', async () => {
    await User.updateOne({ email: valid.email }, { isActive: false });
    const res = await login();
    expect(res.status).toBe(403);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  test('GET /me con sesión devuelve al usuario; sin sesión devuelve 401', async () => {
    const agent = request.agent(app);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
    await agent.post('/api/auth/login').send({ email: valid.email, password: valid.password });
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(valid.email);
  });

  test('bloquea rutas privadas con token inválido, firmado con otro secreto o expirado', async () => {
    const user = await User.findOne({ email: valid.email });
    const bad = [
      'esto-no-es-un-jwt',
      jwt.sign({}, 'otro-secreto-distinto-otro-secreto-distinto', { subject: String(user._id) }),
      jwt.sign({}, config.jwtSecret, { subject: String(user._id), expiresIn: -10 }),
      jwt.sign({}, config.jwtSecret, { subject: String(user._id), algorithm: 'HS512' }),
    ];
    for (const token of bad) {
      const res = await request(app).get('/api/auth/me').set('Cookie', `${config.cookieName}=${token}`);
      expect(res.status).toBe(401);
    }
  });

  test('un token de una cuenta eliminada o suspendida deja de funcionar', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: valid.email, password: valid.password });
    await User.updateOne({ email: valid.email }, { isActive: false });
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  test('logout elimina la cookie y cierra la sesión', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: valid.email, password: valid.password });
    const out = await agent.post('/api/auth/logout');
    expect(out.status).toBe(200);
    expect(out.headers['set-cookie'][0]).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });
});
