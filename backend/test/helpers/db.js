// Base de datos para pruebas: usa MONGODB_TEST_URI si existe; si no, un MongoDB en memoria
const crypto = require('crypto');
const mongoose = require('mongoose');

let memory;

async function connect() {
  let uri = process.env.MONGODB_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memory = await MongoMemoryServer.create();
    uri = memory.getUri();
  }
  await mongoose.connect(uri, { dbName: `fpa_test_${crypto.randomBytes(4).toString('hex')}` });
  require('../../src/models');
  await Promise.all(Object.values(mongoose.models).map((m) => m.init().catch(() => {})));
}

async function clear() {
  for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({});
}

async function disconnect() {
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
  if (memory) await memory.stop();
}

module.exports = { connect, clear, disconnect };
