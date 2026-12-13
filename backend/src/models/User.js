// Colección: users — Usuarios del sistema (artist | buyer | admin)
const { Schema, model } = require('mongoose');

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      maxlength: [80, 'El nombre no puede superar 80 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true, // índice único
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Correo electrónico no válido'],
    },
    // Hash bcrypt. Nunca texto plano y no se devuelve en las consultas por defecto.
    passwordHash: { type: String, required: [true, 'La contraseña es obligatoria'], select: false },
    role: {
      type: String,
      required: true,
      enum: { values: ['artist', 'buyer', 'admin'], message: 'Rol no válido: {VALUE}' },
      default: 'buyer',
      index: true,
    },
    // Consentimiento informado (LOPDP): fecha y hora en que aceptó términos y política de privacidad
    consentAcceptedAt: { type: Date, required: [true, 'Debe aceptar la política de privacidad (LOPDP)'] },
    isActive: { type: Boolean, default: true, index: true }, // false = cuenta suspendida por moderación
  },
  { timestamps: true, collection: 'users' } // createdAt y updatedAt
);

module.exports = model('User', userSchema);
