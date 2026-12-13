// Error con código HTTP y mensaje seguro para el cliente
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // detalle por campo (opcional)
  }
}
module.exports = HttpError;
