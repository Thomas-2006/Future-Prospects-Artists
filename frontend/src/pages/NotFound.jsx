import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Página no encontrada');
  return (
    <div className="page">
      <div className="container container--read">
        <h1>No encontramos esta página</h1>
        <p className="page-lead">Puede que el enlace esté roto o que la página ya no exista.</p>
        <Link className="btn btn--primary" to="/">Volver al inicio</Link>
      </div>
    </div>
  );
}
