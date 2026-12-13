const { z } = require('zod');

const str = (required) => z.string({ required_error: required, invalid_type_error: required });

// Contraseña segura: 8 a 72 caracteres (límite de bcrypt), con letras y números
const passwordRule = str('Ingresa una contraseña')
  .min(8, 'Usa al menos 8 caracteres')
  .max(72, 'Usa máximo 72 caracteres')
  .regex(/[A-Za-z]/, 'Incluye al menos una letra')
  .regex(/\d/, 'Incluye al menos un número');

const emailRule = str('Ingresa tu correo').trim().toLowerCase().email('Ingresa un correo válido').max(120, 'Correo demasiado largo');

const registerSchema = z.object({
  name: str('Ingresa tu nombre').trim().min(2, 'Ingresa tu nombre completo').max(80, 'Máximo 80 caracteres'),
  email: emailRule,
  password: passwordRule,
  // El rol admin nunca se puede elegir al registrarse
  role: z.enum(['artist', 'buyer'], { errorMap: () => ({ message: 'Elige si eres artista o comprador' }) }),
  // Consentimiento informado (LOPDP): obligatorio para crear la cuenta
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'Debes aceptar los términos y la política de privacidad' }) }),
});

const loginSchema = z.object({
  email: emailRule,
  password: str('Ingresa tu contraseña').min(1, 'Ingresa tu contraseña').max(72, 'Contraseña no válida'),
});

module.exports = {
  passwordRule, emailRule, str,
  registerSchema,
  loginSchema,
};
