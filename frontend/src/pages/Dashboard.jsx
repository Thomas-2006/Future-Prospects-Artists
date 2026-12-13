import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';


export default function Dashboard() {
  usePageTitle('Mi panel');
  const { user } = useAuth();
  const roleText = { artist: 'artista', buyer: 'comprador', admin: 'administrador' }[user.role];
  return (
    <div className="page">
      <div className="container stack">
        <div>
          <h1>Hola, {user.name.split(' ')[0]}</h1>
          <p className="page-lead">Tu sesión está iniciada como {roleText}.</p>
        </div>
        {user.role === 'buyer' && (
          <section className="panel">
            <h2>Explora obra original</h2>
            <p className="muted">El catálogo de obras y los filtros llegarán muy pronto. Mientras tanto, tu cuenta ya está lista.</p>
          </section>
        )}
        {user.role === 'admin' && (
          <section className="panel">
            <h2>Administración</h2>
            <p className="muted">Las herramientas de moderación estarán disponibles en una próxima versión.</p>
          </section>
        )}
        <p className="muted">Puedes descargar o eliminar tus datos personales en <Link to="/cuenta">Mi cuenta</Link>.</p>
      </div>
    </div>
  );
}
