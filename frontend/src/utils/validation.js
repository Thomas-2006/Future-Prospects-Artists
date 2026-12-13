// Validaciones del lado del cliente (el servidor siempre vuelve a validar).
const EMAIL = /^\S+@\S+\.\S+$/;

export function passwordIssues(password) {
  const issues = [];
  if (password.length < 8) issues.push('Usa al menos 8 caracteres');
  if (password.length > 72) issues.push('Usa máximo 72 caracteres');
  if (!/[A-Za-z]/.test(password)) issues.push('Incluye al menos una letra');
  if (!/\d/.test(password)) issues.push('Incluye al menos un número');
  return issues;
}

export function validateRegister(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Ingresa tu nombre completo';
  if (!EMAIL.test(v.email.trim())) e.email = 'Ingresa un correo válido';
  const issues = passwordIssues(v.password);
  if (issues.length) e.password = issues[0];
  if (!['artist', 'buyer'].includes(v.role)) e.role = 'Elige si eres artista o comprador';
  if (!v.acceptTerms) e.acceptTerms = 'Debes aceptar los términos y la política de privacidad';
  return e;
}

export function validateLogin(v) {
  const e = {};
  if (!EMAIL.test(v.email.trim())) e.email = 'Ingresa un correo válido';
  if (!v.password) e.password = 'Ingresa tu contraseña';
  return e;
}

// La URL debe usar https y pertenecer al dominio indicado
export function isUrlOf(value, domain) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return false;
    if (!domain) return true;
    return url.hostname === domain || url.hostname.endsWith('.' + domain);
  } catch {
    return false;
  }
}

const LINKS = [
  ['instagram', 'Instagram', 'instagram.com'],
  ['behance', 'Behance', 'behance.net'],
  ['tiktok', 'TikTok', 'tiktok.com'],
  ['website', 'sitio web', null],
];

export function parseSpecialties(text) {
  const seen = new Set();
  return text.split(',').map((s) => s.trim()).filter((s) => {
    const k = s.toLowerCase();
    if (!s || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function validateProfile(v, bioMax = 500) {
  const e = {};
  if (v.displayName.trim().length < 2) e.displayName = 'Ingresa tu nombre artístico';
  if (v.bio.length > bioMax) e.bio = `La biografía admite máximo ${bioMax} caracteres`;
  if (parseSpecialties(v.specialtiesText).length > 8) e.specialtiesText = 'Indica máximo 8 técnicas';
  for (const [key, label, domain] of LINKS) {
    const value = (v.socialLinks[key] || '').trim();
    if (value && !isUrlOf(value, domain)) {
      e[`socialLinks.${key}`] = domain ? `Ingresa una URL de ${label} que empiece con https://${domain}/` : 'Ingresa una URL válida que empiece con https://';
    }
  }
  return e;
}
