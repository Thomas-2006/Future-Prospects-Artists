const config = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

async function main() {
  await connectDB(config.mongoUri);
  console.log('MongoDB conectado');
  const server = app.listen(config.port, () => {
    console.log(`API lista en http://localhost:${config.port}  (entorno: ${config.env})`);
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('No se pudo iniciar el servidor:', err.message);
  process.exit(1);
});
