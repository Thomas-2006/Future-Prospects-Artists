import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link to="/" className="brand" onClick={close}>Future Prospects Artists</Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Cerrar' : 'Menú'}
        </button>
        <nav id="main-nav" className={`nav${open ? ' is-open' : ''}`} aria-label="Principal">
          <NavLink to="/registro" className="btn btn--primary" onClick={close}>Crear cuenta</NavLink>
        </nav>
      </div>
    </header>
  );
}
