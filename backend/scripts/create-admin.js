// Crea una cuenta de administrador (el rol admin no se puede elegir al registrarse).
// Uso:  npm run create-admin -w backend -- "Nombre Apellido" correo@ejemplo.com "ContraseñaSegura1"
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const config = require('../src/config/env');
const { connectDB } = require('../src/config/db');
const { User } = require('../src/models');
const { registerSchema } = require('../src/validators/auth.validators');

async function main() {
  const [name, email, password] = process.argv.slice(2);
  if (!name || !email || !password) {
    console.error('Uso: npm run create-admin -w backend -- "Nombre Apellido" correo@ejemplo.com "Contraseña1"');
    process.exit(1);
  }
  const data = registerSchema.parse({ name, email, password, role: 'buyer', acceptTerms: true });
  await connectDB(config.mongoUri);
  if (await User.exists({ email: data.email })) throw new Error('Ya existe un usuario con ese correo');
  await User.create({
    name: data.name, email: data.email, role: 'admin',
    passwordHash: await bcrypt.hash(data.password, config.bcryptRounds),
    consentAcceptedAt: new Date(),
  });
  console.log(`Administrador creado: ${data.email}`);
}

main()
  .catch((err) => { console.error('Error:', err.message || err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
