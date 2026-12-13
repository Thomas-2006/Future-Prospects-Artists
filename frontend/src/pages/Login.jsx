import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { validateLogin } from '../utils/validation.js';

export default function Login() {
  usePageTitle('Iniciar sesión');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};
  const [values, setValues] = useState({ email: state.email || '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/panel" replace />;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const clientErrors = validateLogin(values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      document.getElementById(Object.keys(clientErrors)[0])?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
      navigate(state.from || '/panel', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth">
      <div className="container container--narrow">
        <h1>Inicia sesión</h1>
        {state.registered && <Alert type="success">¡Tu cuenta fue creada! Inicia sesión para continuar.</Alert>}
        {state.reason === 'protected' && !state.registered && <Alert type="info">Inicia sesión para acceder a esa página.</Alert>}
        <form className="form panel" onSubmit={handleSubmit} noValidate>
          <Alert type="error">{serverError}</Alert>
          <Field id="email" label="Correo electrónico" error={errors.email}>
            {(p) => <input className="input" type="email" autoComplete="email" value={values.email} onChange={set('email')} {...p} />}
          </Field>
          <Field id="password" label="Contraseña" error={errors.password}>
            {(p) => <input className="input" type="password" autoComplete="current-password" value={values.password} onChange={set('password')} {...p} />}
          </Field>
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
        <p className="auth__alt">¿Aún no tienes cuenta? <Link to="/registro">Crea una</Link></p>
      </div>
    </div>
  );
}
