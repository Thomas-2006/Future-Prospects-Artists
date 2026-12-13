const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const db = require('./helpers/db');
const config = require('../src/config/env');
const { User, ArtistProfile } = require('../src/models');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(async () => { await db.disconnect(); fs.rmSync(config.uploadDir, { recursive: true, force: true }); });

async function agentFor(role) {
  const agent = request.agent(app);
  const body = { name: 'Camila Andrade', email: `${role}@example.com`, password: 'Pintura2026', role, acceptTerms: true };
  await agent.post('/api/auth/register').send(body);
  const login = await agent.post('/api/auth/login').send({ email: body.email, password: body.password });
  return { agent, user: login.body.user };
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP'), Buffer.alloc(32)]);

const full = {
  displayName: 'Camila Andrade', bio: 'Pintora quiteña de paisajes andinos.', specialties: ['Óleo', 'paisaje'],
  city: 'Quito', country: 'Ecuador', acceptsCommissions: true, portfolioUrl: '',
  socialLinks: { instagram: 'https://www.instagram.com/camila.art', behance: 'https://www.behance.net/camila', tiktok: 'https://www.tiktok.com/@camila', website: 'https://camila.example.com' },
};

describe('FPA-11 · Perfil artístico', () => {
  test('solo los artistas acceden a su perfil editable', async () => {
    const buyer = await agentFor('buyer');
    expect((await buyer.agent.get('/api/artists/me')).status).toBe(403);
    expect((await buyer.agent.put('/api/artists/me').send(full)).status).toBe(403);
    expect((await request(app).get('/api/artists/me')).status).toBe(401);
  });

  test('el artista edita su perfil y los cambios se ven de inmediato en la vista pública', async () => {
    const { agent, user } = await agentFor('artist');
    const put = await agent.put('/api/artists/me').send(full);
    expect(put.status).toBe(200);
    // La vista pública no requiere sesión
    const pub = await request(app).get(`/api/artists/${user.profileId}`);
    expect(pub.status).toBe(200);
    expect(pub.body.profile).toMatchObject({ displayName: 'Camila Andrade', city: 'Quito', specialties: ['Óleo', 'paisaje'] });
    expect(pub.body.profile.socialLinks.instagram).toContain('instagram.com');
    expect(pub.body.profile.userId).toBeUndefined();
  });

  test('la biografía admite máximo 500 caracteres', async () => {
    const { agent } = await agentFor('artist');
    expect((await agent.put('/api/artists/me').send({ ...full, bio: 'x'.repeat(500) })).status).toBe(200);
    const res = await agent.put('/api/artists/me').send({ ...full, bio: 'x'.repeat(501) });
    expect(res.status).toBe(400);
    expect(res.body.errors.bio).toBeDefined();
  });

  test.each([
    ['instagram', 'https://www.facebook.com/camila'],
    ['instagram', 'http://instagram.com/camila'],
    ['instagram', 'instagram.com/camila'],
    ['instagram', 'https://instagram.com.malicioso.com/camila'],
    ['behance', 'https://www.instagram.com/camila'],
    ['tiktok', 'javascript:alert(1)'],
    ['website', 'ftp://camila.example.com'],
  ])('rechaza el enlace %s inválido: %s', async (network, url) => {
    const { agent } = await agentFor('artist');
    const res = await agent.put('/api/artists/me').send({ ...full, socialLinks: { ...full.socialLinks, [network]: url } });
    expect(res.status).toBe(400);
    expect(res.body.errors[`socialLinks.${network}`]).toBeDefined();
  });

  test('acepta enlaces vacíos y limpia técnicas repetidas', async () => {
    const { agent } = await agentFor('artist');
    const res = await agent.put('/api/artists/me').send({ ...full, socialLinks: {}, specialties: ['Óleo', 'óleo', ' Acuarela '] });
    expect(res.status).toBe(200);
    expect(res.body.profile.specialties).toEqual(['Óleo', 'Acuarela']);
    expect(res.body.profile.socialLinks.instagram).toBe('');
  });

  test('máximo 8 técnicas', async () => {
    const { agent } = await agentFor('artist');
    const res = await agent.put('/api/artists/me').send({ ...full, specialties: Array.from({ length: 9 }, (_, i) => `t${i}`) });
    expect(res.status).toBe(400);
  });

  test('ignora campos no permitidos (ratingAvg, userId)', async () => {
    const { agent, user } = await agentFor('artist');
    await agent.put('/api/artists/me').send({ ...full, ratingAvg: 5, ratingCount: 99, userId: '000000000000000000000000' });
    const profile = await ArtistProfile.findById(user.profileId);
    expect(profile.ratingAvg).toBe(0);
    expect(profile.ratingCount).toBe(0);
    expect(String(profile.userId)).toBe(user.id);
  });

  test('perfil público inexistente, con id inválido o de cuenta suspendida devuelve 404', async () => {
    const { user } = await agentFor('artist');
    expect((await request(app).get('/api/artists/no-es-un-id')).status).toBe(404);
    expect((await request(app).get('/api/artists/000000000000000000000000')).status).toBe(404);
    await User.updateOne({ _id: user.id }, { isActive: false });
    expect((await request(app).get(`/api/artists/${user.profileId}`)).status).toBe(404);
  });

  describe('imágenes de perfil y banner', () => {
    test.each([['avatar', 'avatars', PNG, 'image/png', '.png'], ['banner', 'banners', JPG, 'image/jpeg', '.jpg'], ['avatar', 'avatars', WEBP, 'image/webp', '.webp']])(
      'sube %s (%s) y queda disponible públicamente', async (kind, folder, buf, mime, ext) => {
        const { agent, user } = await agentFor('artist');
        const res = await agent.post(`/api/artists/me/${kind}`).attach('image', buf, { filename: `foto${ext}`, contentType: mime });
        expect(res.status).toBe(200);
        const url = res.body.profile[kind === 'avatar' ? 'avatarUrl' : 'bannerUrl'];
        expect(url).toMatch(new RegExp(`^/uploads/${folder}/[a-f0-9]{32}\\${ext}$`));
        const file = await request(app).get(url);
        expect(file.status).toBe(200);
        expect(file.headers['x-content-type-options']).toBe('nosniff');
        const pub = await request(app).get(`/api/artists/${user.profileId}`);
        expect(pub.body.profile[kind === 'avatar' ? 'avatarUrl' : 'bannerUrl']).toBe(url);
      });

    test('reemplazar la imagen elimina el archivo anterior', async () => {
      const { agent } = await agentFor('artist');
      const first = await agent.post('/api/artists/me/avatar').attach('image', PNG, { filename: 'a.png', contentType: 'image/png' });
      const oldFile = path.join(config.uploadDir, first.body.profile.avatarUrl.replace('/uploads/', ''));
      expect(fs.existsSync(oldFile)).toBe(true);
      await agent.post('/api/artists/me/avatar').attach('image', PNG, { filename: 'b.png', contentType: 'image/png' });
      expect(fs.existsSync(oldFile)).toBe(false);
    });

    test('rechaza un archivo que dice ser PNG pero no lo es (verifica los bytes)', async () => {
      const { agent } = await agentFor('artist');
      const res = await agent.post('/api/artists/me/avatar').attach('image', Buffer.from('<script>alert(1)</script>'), { filename: 'x.png', contentType: 'image/png' });
      expect(res.status).toBe(400);
    });

    test('rechaza formatos no permitidos (GIF, PDF)', async () => {
      const { agent } = await agentFor('artist');
      for (const [name, type] of [['x.gif', 'image/gif'], ['x.pdf', 'application/pdf']]) {
        const res = await agent.post('/api/artists/me/avatar').attach('image', PNG, { filename: name, contentType: type });
        expect(res.status).toBe(400);
      }
    });

    test('rechaza imágenes de más de 5 MB (413)', async () => {
      const { agent } = await agentFor('artist');
      const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024 + 10)]);
      const res = await agent.post('/api/artists/me/avatar').attach('image', big, { filename: 'big.png', contentType: 'image/png' });
      expect(res.status).toBe(413);
    });

    test('exige elegir un archivo y estar autenticado como artista', async () => {
      const { agent } = await agentFor('artist');
      expect((await agent.post('/api/artists/me/avatar')).status).toBe(400);
      expect((await request(app).post('/api/artists/me/avatar').attach('image', PNG, { filename: 'a.png', contentType: 'image/png' })).status).toBe(401);
      const buyer = await agentFor('buyer');
      expect((await buyer.agent.post('/api/artists/me/avatar').attach('image', PNG, { filename: 'a.png', contentType: 'image/png' })).status).toBe(403);
    });
  });
});
