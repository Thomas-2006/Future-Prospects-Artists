const { z } = require('zod');

// La URL debe usar https y pertenecer al dominio indicado (p. ej. instagram.com)
function isUrlOf(value, domain) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    if (!domain) return true;
    return url.hostname === domain || url.hostname.endsWith('.' + domain);
  } catch {
    return false;
  }
}

const link = (label, domain) =>
  z.string({ invalid_type_error: `${label} no es válido` }).trim().max(200, 'Enlace demasiado largo')
    .refine((v) => v === '' || isUrlOf(v, domain), {
      message: domain ? `Ingresa una URL de ${label} que empiece con https://${domain}/` : `Ingresa una URL válida que empiece con https://`,
    })
    .default('');

const updateProfileSchema = z.object({
  displayName: z.string({ required_error: 'Ingresa tu nombre artístico', invalid_type_error: 'Nombre no válido' })
    .trim().min(2, 'Ingresa tu nombre artístico').max(80, 'Máximo 80 caracteres'),
  bio: z.string({ invalid_type_error: 'Biografía no válida' }).trim().max(500, 'La biografía admite máximo 500 caracteres').default(''),
  specialties: z.array(z.string().trim().min(1).max(40, 'Cada técnica admite máximo 40 caracteres'), { invalid_type_error: 'Técnicas no válidas' })
    .max(8, 'Indica máximo 8 técnicas')
    .default([])
    .transform((arr) => {
      const seen = new Set();
      return arr.filter((s) => { const k = s.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
    }),
  city: z.string({ invalid_type_error: 'Ciudad no válida' }).trim().max(60, 'Máximo 60 caracteres').default(''),
  country: z.string({ invalid_type_error: 'País no válido' }).trim().max(60, 'Máximo 60 caracteres').default('Ecuador'),
  acceptsCommissions: z.boolean({ invalid_type_error: 'Valor no válido' }).default(true),
  portfolioUrl: link('portafolio', null),
  socialLinks: z.object({
    instagram: link('Instagram', 'instagram.com'),
    behance: link('Behance', 'behance.net'),
    tiktok: link('TikTok', 'tiktok.com'),
    website: link('sitio web', null),
  }).default({}),
});

module.exports = { updateProfileSchema, isUrlOf };
