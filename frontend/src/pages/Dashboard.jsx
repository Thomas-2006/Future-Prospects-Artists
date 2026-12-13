import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { artistsApi } from '../api/index.js';

function ProfileProgress({ user }) {
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    let alive = true;
    artistsApi.getOwn().then((d) => alive && setProfile(d.profile)).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!profile) return <p className="muted">Cargando tu perfil…</p>;

  const checks = [
    ['Foto de perfil', !!profile.avatarUrl],
    ['Imagen de portada', !!profile.bannerUrl],
    ['Biografía', !!profile.bio],
    ['Técnicas principales', profile.specialties.length > 0],
    ['Ciudad', !!profile.city],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  const pct = Math.round((done / checks.length) * 100);
  return (
    <section className="panel" aria-labelledby="profile-progress">
      <h2 id="profile-progress">Tu perfil público</h2>
      <p className="muted">Un perfil completo se ve más profesional ante compradores y coleccionistas.</p>
      <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Perfil completado"><span style={{ width: `${pct}%` }} /></div>
      <p className="small muted" style={{ marginTop: 'var(--space-2)' }}>{pct}% completado</p>
      <ul className="checklist">
        {checks.map(([label, ok]) => <li key={label} className={ok ? 'is-done' : ''}>{label}</li>)}
      </ul>
      <div className="actions">
        <Link className="btn btn--primary" to="/panel/perfil">Editar mi perfil</Link>
        <Link className="btn btn--secondary" to={`/artistas/${profile.id}`}>Ver perfil público</Link>
      </div>
    </section>
  );
}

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
        {user.role === 'artist' && <ProfileProgress user={user} />}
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
