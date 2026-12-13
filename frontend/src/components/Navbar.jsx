import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate('/');
  }
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link to="/" className="brand" onClick={close}>Future Prospects Artists</Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Cerrar' : 'Menú'}
        </button>
        <nav id="main-nav" className={`nav${open ? ' is-open' : ''}`} aria-label="Principal">
          {user ? (
            <>
              <NavLink to="/panel" end onClick={close}>Mi panel</NavLink>
              {user.role === 'artist' && <NavLink to="/panel/perfil" onClick={close}>Mi perfil</NavLink>}
              <NavLink to="/cuenta" onClick={close}>Mi cuenta</NavLink>
              <button type="button" className="link-button" onClick={handleLogout}>Salir</button>
            </>
          ) : (
            <>
              <NavLink to="/ingresar" onClick={close}>Ingresar</NavLink>
              <NavLink to="/registro" className="btn btn--primary" onClick={close}>Crear cuenta</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
