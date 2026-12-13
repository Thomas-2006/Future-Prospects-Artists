import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { artistsApi } from '../api/index.js';
import Cartela from '../components/Cartela.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

const NETWORKS = [['instagram', 'Instagram'], ['behance', 'Behance'], ['tiktok', 'TikTok'], ['website', 'Sitio web']];

// Perfil público del artista: se puede ver sin iniciar sesión
export default function ArtistProfile() {
  const { id } = useParams();
  const [state, setState] = useState({ status: 'loading', profile: null });
  usePageTitle(state.profile ? state.profile.displayName : 'Artista');

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading', profile: null });
    artistsApi.getPublic(id)
      .then((d) => alive && setState({ status: 'ok', profile: d.profile }))
      .catch((err) => alive && setState({ status: err.status === 404 ? 'notfound' : 'error', profile: null }));
    return () => { alive = false; };
  }, [id]);

  if (state.status === 'loading') return <p className="loading" role="status">Cargando perfil…</p>;
  if (state.status !== 'ok') {
    return (
      <div className="page">
        <div className="container container--read">
          <h1>{state.status === 'notfound' ? 'No encontramos a este artista' : 'No pudimos cargar el perfil'}</h1>
          <p className="page-lead">{state.status === 'notfound' ? 'El enlace puede estar roto o el perfil ya no está disponible.' : 'Inténtalo de nuevo en unos minutos.'}</p>
          <Link className="btn btn--primary" to="/">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  const p = state.profile;
  const place = [p.city, p.country].filter(Boolean).join(', ');
  const links = NETWORKS.filter(([key]) => p.socialLinks[key]);

  return (
    <article>
      <div className="profile-banner">{p.bannerUrl && <img src={p.bannerUrl} alt="" />}</div>
      <div className="container">
        <header className="profile-head">
          <div className="avatar">{p.avatarUrl ? <img src={p.avatarUrl} alt={`Foto de ${p.displayName}`} /> : <span aria-hidden="true">{p.displayName.charAt(0).toUpperCase()}</span>}</div>
          <div>
            <h1 className="profile-name">{p.displayName}</h1>
            {place && <p className="muted" style={{ margin: 0 }}>{place}</p>}
          </div>
        </header>

        <div className="profile-body">
          <div className="stack">
            {p.bio ? <p className="profile-bio">{p.bio}</p> : <p className="muted">Este artista aún no ha escrito su biografía.</p>}
            {p.specialties.length > 0 && (
              <ul className="tags" aria-label="Técnicas">
                {p.specialties.map((s) => <li className="tag" key={s}>{s}</li>)}
              </ul>
            )}
            {links.length > 0 && (
              <ul className="link-list" aria-label="Redes y enlaces">
                {links.map(([key, label]) => (
                  <li key={key}><a href={p.socialLinks[key]} target="_blank" rel="noopener noreferrer">{label}</a></li>
                ))}
              </ul>
            )}
          </div>
          <Cartela
            title={p.displayName}
            subtitle="Artista emergente"
            rows={[
              ['Técnicas', p.specialties.length ? p.specialties.join(', ') : '—'],
              ['Ciudad', p.city || '—'],
              ['Encargos', p.acceptsCommissions ? 'Acepta' : 'No acepta por ahora'],
              ['Valoración', p.ratingCount ? `${p.ratingAvg.toFixed(1)} de 5 (${p.ratingCount})` : 'Sin valoraciones'],
            ]}
          />
        </div>
      </div>
    </article>
  );
}
