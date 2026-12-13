const request = require('supertest');
const app = require('../src/app');
const db = require('./helpers/db');
const bcrypt = require('bcryptjs');
const { User, ArtistProfile } = require('../src/models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

async function loggedAgent(overrides = {}) {
  const agent = request.agent(app);
  const body = { name: 'Camila Andrade', email: 'camila@example.com', password: 'Pintura2026', role: 'artist', acceptTerms: true, ...overrides };
  await agent.post('/api/auth/register').send(body);
  await agent.post('/api/auth/login').send({ email: body.email, password: body.password });
  return agent;
}

describe('FPA-10 · Privacidad y datos personales (LOPDP)', () => {
  test('exportar datos requiere sesión', async () => {
    expect((await request(app).get('/api/users/me/export')).status).toBe(401);
  });

  test('el titular descarga sus datos sin información sensible', async () => {
    const agent = await loggedAgent();
    const res = await agent.get('/api/users/me/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toMatch(/attachment/);
    expect(res.body.user.email).toBe('camila@example.com');
    expect(res.body.user.consentAcceptedAt).toBeDefined();
    expect(res.body.artistProfile.displayName).toBe('Camila Andrade');
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|\$2[aby]\$/);
  });

  test('eliminar la cuenta exige la contraseña correcta', async () => {
    const agent = await loggedAgent();
    const res = await agent.delete('/api/users/me').send({ password: 'Incorrecta1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.password).toBeDefined();
    expect(await User.countDocuments()).toBe(1);
  });

  test('eliminar la cuenta borra usuario y perfil y cierra la sesión', async () => {
    const agent = await loggedAgent();
    const res = await agent.delete('/api/users/me').send({ password: 'Pintura2026' });
    expect(res.status).toBe(200);
    expect(await User.countDocuments()).toBe(0);
    expect(await ArtistProfile.countDocuments()).toBe(0);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  test('las cuentas de administrador no se eliminan desde este endpoint', async () => {
    await User.create({ name: 'Admin', email: 'admin@example.com', role: 'admin', consentAcceptedAt: new Date(), passwordHash: await bcrypt.hash('Admin12345', 4) });
    const agent = request.agent(app);
    await agent.post('/api/auth/login').send({ email: 'admin@example.com', password: 'Admin12345' });
    const res = await agent.delete('/api/users/me').send({ password: 'Admin12345' });
    expect(res.status).toBe(403);
    expect(await User.countDocuments()).toBe(1);
  });
});
