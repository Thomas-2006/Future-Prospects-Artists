// Cliente HTTP mínimo. Las cookies de sesión (HTTP-only) se envían con credentials: 'include'.
export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || null; // errores por campo: { email: 'texto', ... }
  }
}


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
    throw new ApiError(res.status, (data && data.message) || 'Ocurrió un error. Inténtalo de nuevo.', data && data.errors);
  }
  return data;
}

