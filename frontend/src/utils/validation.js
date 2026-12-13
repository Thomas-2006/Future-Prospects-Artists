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
