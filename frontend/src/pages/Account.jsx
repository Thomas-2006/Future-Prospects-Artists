import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api/index.js';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import Modal from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

const ROLES = { artist: 'Artista', buyer: 'Comprador', admin: 'Administrador' };
const fmt = (d) => (d ? new Date(d).toLocaleString('es-EC', { dateStyle: 'long', timeStyle: 'short' }) : '—');

export default function Account() {
  usePageTitle('Mi cuenta');
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleExport() {
    setExportError('');
    setExporting(true);
    try {
      await usersApi.exportData();
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete(e) {
    e.preventDefault();
    setDeleteError('');
    if (!password) return setDeleteError('Ingresa tu contraseña para confirmar');
    setDeleting(true);
    try {
      await usersApi.deleteAccount(password);
      setUser(null);
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError((err.errors && err.errors.password) || err.message);
    } finally {
      setDeleting(false);
    }
  }

  function closeDialog() {
    setOpen(false);
    setPassword('');
    setDeleteError('');
  }

  return (
    <div className="page">
      <div className="container container--read stack">
        <div>
          <h1>Mi cuenta</h1>
          <p className="page-lead">Consulta tus datos y ejerce tus derechos de acceso y supresión de datos personales.</p>
        </div>

        <section className="panel" aria-labelledby="mis-datos">
          <h2 id="mis-datos">Tus datos</h2>
          <dl className="data-list">
            <div><dt>Nombre</dt><dd>{user.name}</dd></div>
            <div><dt>Correo</dt><dd>{user.email}</dd></div>
            <div><dt>Tipo de cuenta</dt><dd>{ROLES[user.role]}</dd></div>
            <div><dt>Aceptaste los términos y la política de privacidad</dt><dd>{fmt(user.consentAcceptedAt)}</dd></div>
          </dl>
        </section>

        <section className="panel" aria-labelledby="descargar">
          <h2 id="descargar">Descargar mis datos</h2>
          <p className="muted">Obtén una copia de tus datos personales en un archivo JSON.</p>
          <Alert type="error">{exportError}</Alert>
          <button type="button" className="btn btn--secondary" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Preparando archivo…' : 'Descargar mis datos'}
          </button>
        </section>

        {user.role !== 'admin' && (
          <section className="panel danger-zone" aria-labelledby="eliminar">
            <h2 id="eliminar">Eliminar mi cuenta</h2>
            <p className="muted">Se borrarán tu cuenta y tu perfil de forma permanente. Esta acción no se puede deshacer.</p>
            <button type="button" className="btn btn--danger" onClick={() => setOpen(true)}>Eliminar mi cuenta</button>
          </section>
        )}
      </div>

      <Modal open={open} onClose={closeDialog} title="¿Eliminar tu cuenta?">
        <form className="form" onSubmit={handleDelete} noValidate>
          <p style={{ margin: 0 }}>Para confirmar, ingresa tu contraseña. Perderás tu perfil y tus datos.</p>
          <Alert type="error">{deleteError}</Alert>
          <Field id="delete-password" label="Contraseña">
            {(p) => <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} {...p} />}
          </Field>
          <div className="dialog__actions">
            <button type="button" className="btn btn--secondary" onClick={closeDialog}>Cancelar</button>
            <button type="submit" className="btn btn--danger" disabled={deleting}>{deleting ? 'Eliminando…' : 'Eliminar definitivamente'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
