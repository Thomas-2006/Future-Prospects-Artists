import { describe, expect, it } from 'vitest';
import { passwordIssues, validateRegister } from '../utils/validation.js';

describe('validación de contraseñas (FPA-8)', () => {
  it('acepta una contraseña segura', () => {
    expect(passwordIssues('Pintura2026')).toEqual([]);
  });
  it.each([['Ab1', 'al menos 8'], ['SoloLetrasAqui', 'número'], ['123456789', 'letra']])('rechaza %s', (pw, text) => {
    expect(passwordIssues(pw).join(' ')).toContain(text);
  });
});

describe('validación del registro (FPA-8 y FPA-10)', () => {
  const ok = { name: 'Camila Andrade', email: 'camila@example.com', password: 'Pintura2026', role: 'artist', acceptTerms: true };
  it('no marca errores con datos válidos', () => {
    expect(validateRegister(ok)).toEqual({});
  });
  it('exige aceptar los términos y la política de privacidad', () => {
    expect(validateRegister({ ...ok, acceptTerms: false }).acceptTerms).toBeDefined();
  });
  it('exige elegir un rol válido (admin no es elegible)', () => {
    expect(validateRegister({ ...ok, role: '' }).role).toBeDefined();
    expect(validateRegister({ ...ok, role: 'admin' }).role).toBeDefined();
  });
  it('valida nombre y correo', () => {
    const e = validateRegister({ ...ok, name: ' ', email: 'mal' });
    expect(e.name).toBeDefined();
    expect(e.email).toBeDefined();
  });
});

