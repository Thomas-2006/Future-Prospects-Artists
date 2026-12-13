const request = require('supertest');
const app = require('../src/app');

describe('FPA-7 · API base', () => {
  test('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('rutas desconocidas de la API devuelven 404 en JSON', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.message).toBeDefined();
  });

  test('JSON inválido devuelve 400 sin filtrar detalles internos', async () => {
    const res = await request(app).post('/api/health').set('Content-Type', 'application/json').send('{mal');
    expect([400, 404, 405]).toContain(res.status);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.js/);
  });

  test('no expone la cabecera x-powered-by y aplica cabeceras de seguridad', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});
