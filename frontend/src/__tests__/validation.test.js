import { describe, expect, it } from 'vitest';
import { passwordIssues, validateRegister } from '../utils/validation.js';
import { isUrlOf, parseSpecialties, validateProfile } from '../utils/validation.js';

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

describe('validación del perfil (FPA-11)', () => {
  const base = { displayName: 'Camila', bio: '', specialtiesText: 'óleo, acuarela', socialLinks: { instagram: '', behance: '', tiktok: '', website: '' } };
  it('acepta enlaces vacíos y válidos', () => {
    expect(validateProfile({ ...base, socialLinks: { ...base.socialLinks, instagram: 'https://www.instagram.com/camila' } })).toEqual({});
  });
  it.each([
    ['instagram', 'https://facebook.com/camila'],
    ['instagram', 'http://instagram.com/camila'],
    ['behance', 'https://instagram.com/camila'],
    ['tiktok', 'javascript:alert(1)'],
  ])('rechaza el enlace %s inválido: %s', (key, url) => {
    expect(validateProfile({ ...base, socialLinks: { ...base.socialLinks, [key]: url } })[`socialLinks.${key}`]).toBeDefined();
  });
  it('limita la biografía a 500 caracteres', () => {
    expect(validateProfile({ ...base, bio: 'x'.repeat(500) }).bio).toBeUndefined();
    expect(validateProfile({ ...base, bio: 'x'.repeat(501) }).bio).toBeDefined();
  });
  it('limpia técnicas repetidas y limita a 8', () => {
    expect(parseSpecialties('Óleo, óleo,  acuarela ,')).toEqual(['Óleo', 'acuarela']);
    expect(validateProfile({ ...base, specialtiesText: 'a,b,c,d,e,f,g,h,i' }).specialtiesText).toBeDefined();
  });
  it('isUrlOf no se deja engañar por dominios parecidos', () => {
    expect(isUrlOf('https://instagram.com.malicioso.com/x', 'instagram.com')).toBe(false);
    expect(isUrlOf('https://www.instagram.com/x', 'instagram.com')).toBe(true);
  });
});
