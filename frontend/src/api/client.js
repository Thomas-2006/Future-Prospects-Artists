// Cliente HTTP mínimo. Las cookies de sesión (HTTP-only) se envían con credentials: 'include'.
export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || null; // errores por campo: { email: 'texto', ... }
  }
}

let unauthorizedHandler = null;
// Permite cerrar la sesión en la interfaz cuando el servidor responde 401 (sesión expirada)
export const setUnauthorizedHandler = (fn) => { unauthorizedHandler = fn; };
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/me'];

async function parse(res) {
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  return isJson ? res.json().catch(() => null) : null;
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const options = { method, credentials: 'include', headers: {} };
  if (formData) {
    options.body = formData;
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
  }
  const data = await parse(res);
  if (!res.ok) {
    if (res.status === 401 && unauthorizedHandler && !PUBLIC_AUTH_PATHS.includes(path)) unauthorizedHandler();
    throw new ApiError(res.status, (data && data.message) || 'Ocurrió un error. Inténtalo de nuevo.', data && data.errors);
  }
  return data;
}

// Descarga un archivo devuelto por la API (p. ej. la exportación de datos personales)
export async function download(path, filename) {
  let res;
  try {
    res = await fetch(`/api${path}`, { credentials: 'include' });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.');
  }
  if (!res.ok) {
    const data = await parse(res);
    throw new ApiError(res.status, (data && data.message) || 'No se pudo descargar el archivo.');
  }
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
