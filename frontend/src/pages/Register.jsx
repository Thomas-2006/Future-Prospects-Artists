import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/index.js';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { validateRegister } from '../utils/validation.js';

const INITIAL = { name: '', email: '', password: '', role: '', acceptTerms: false };

export default function Register() {
  usePageTitle('Crear cuenta');
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const clientErrors = validateRegister(values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      const first = Object.keys(clientErrors)[0];
      document.getElementById(first === 'role' ? 'role-artist' : first)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await authApi.register({ ...values, name: values.name.trim(), email: values.email.trim() });
      // Confirmación y redirección automática al inicio de sesión
      navigate('/ingresar', { replace: true, state: { registered: true, email: values.email.trim() } });
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setServerError(err.errors ? '' : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <div className="container container--narrow">
        <h1>Crea tu cuenta</h1>
        <p className="page-lead">Elige cómo quieres usar la plataforma. Podrás cambiar los datos de tu perfil cuando quieras.</p>
        <form className="form panel" onSubmit={handleSubmit} noValidate>
          <Alert type="error">{serverError}</Alert>

          <fieldset className="choice-group" aria-describedby={errors.role ? 'role-error' : undefined}>
            <legend>¿Cómo vas a usar la plataforma?</legend>
            <label className="choice">
              <input type="radio" id="role-artist" name="role" value="artist" checked={values.role === 'artist'} onChange={set('role')} />
              <strong>Soy artista</strong>
              <span>Quiero mostrar mi obra y recibir encargos.</span>
            </label>
            <label className="choice">
              <input type="radio" id="role-buyer" name="role" value="buyer" checked={values.role === 'buyer'} onChange={set('role')} />
              <strong>Soy comprador</strong>
              <span>Busco obra original para comprar o encargar.</span>
            </label>
            {errors.role && <p id="role-error" className="error" style={{ gridColumn: '1 / -1', margin: 0 }}>{errors.role}</p>}
          </fieldset>

          <Field id="name" label="Nombre completo" error={errors.name}>
            {(p) => <input className="input" type="text" autoComplete="name" value={values.name} onChange={set('name')} {...p} />}
          </Field>

          <Field id="email" label="Correo electrónico" error={errors.email}>
            {(p) => <input className="input" type="email" autoComplete="email" value={values.email} onChange={set('email')} {...p} />}
          </Field>

          <Field id="password" label="Contraseña" hint="Mínimo 8 caracteres, con letras y números." error={errors.password}>
            {(p) => (
              <div className="input-row">
                <input className="input" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={set('password')} {...p} />
                <button type="button" className="btn btn--secondary" aria-pressed={showPassword} onClick={() => setShowPassword((s) => !s)}>
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            )}
          </Field>

          <div className="field">
            <div className="checkbox">
              <input type="checkbox" id="acceptTerms" checked={values.acceptTerms} onChange={set('acceptTerms')}
                aria-invalid={errors.acceptTerms ? 'true' : undefined} aria-describedby={errors.acceptTerms ? 'acceptTerms-error' : undefined} />
              <label htmlFor="acceptTerms" style={{ fontWeight: 400 }}>
                Acepto los{' '}
                <Link to="/terminos" target="_blank" rel="noopener">términos y condiciones</Link>
                {' '}y la{' '}
                <Link to="/privacidad" target="_blank" rel="noopener">política de privacidad</Link>
                , y autorizo el tratamiento de mis datos personales según la Ley Orgánica de Protección de Datos Personales.
              </label>
            </div>
            {errors.acceptTerms && <p id="acceptTerms-error" className="error">{errors.acceptTerms}</p>}
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>
        <p className="auth__alt">¿Ya tienes cuenta? <Link to="/ingresar">Inicia sesión</Link></p>
      </div>
    </div>
  );
}
