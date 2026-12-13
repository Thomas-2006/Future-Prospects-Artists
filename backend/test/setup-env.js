// Variables de entorno para las pruebas (no usan tu base de datos real)
const os = require('os');
const path = require('path');
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'secreto-de-pruebas-secreto-de-pruebas-123456';
process.env.JWT_EXPIRES_IN = '2h';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.UPLOAD_DIR = path.join(os.tmpdir(), `fpa-test-uploads-${process.pid}`);
