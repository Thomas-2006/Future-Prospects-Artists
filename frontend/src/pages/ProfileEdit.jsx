import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { artistsApi } from '../api/index.js';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import ImageUploader from '../components/ImageUploader.jsx';
import { BIO_MAX, MAX_IMAGE_MB } from '../config/site.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { parseSpecialties, validateProfile } from '../utils/validation.js';

const toForm = (p) => ({
  displayName: p.displayName,
  bio: p.bio,
  specialtiesText: p.specialties.join(', '),
  city: p.city,
  country: p.country,
  acceptsCommissions: p.acceptsCommissions,
  socialLinks: { ...p.socialLinks },
});

export default function ProfileEdit() {
  usePageTitle('Editar mi perfil');
  const [profile, setProfile] = useState(null);
  const [values, setValues] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    artistsApi.getOwn()
      .then((d) => { if (alive) { setProfile(d.profile); setValues(toForm(d.profile)); } })
      .catch((err) => alive && setLoadError(err.message));
    return () => { alive = false; };
  }, []);

  if (loadError) return <div className="page"><div className="container"><Alert type="error">{loadError}</Alert></div></div>;
  if (!values) return <p className="loading" role="status">Cargando tu perfil…</p>;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setSaved(false);
  };
  const setLink = (key) => (e) => {
    setValues((v) => ({ ...v, socialLinks: { ...v.socialLinks, [key]: e.target.value } }));
    setErrors((er) => ({ ...er, [`socialLinks.${key}`]: undefined }));
    setSaved(false);
  };

  // Las imágenes se guardan al elegirlas; los textos, al presionar "Guardar cambios"
  const uploadImage = (kind) => async (file) => {
    const d = await (kind === 'avatar' ? artistsApi.uploadAvatar(file) : artistsApi.uploadBanner(file));
    setProfile(d.profile);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setSaved(false);
    const clientErrors = validateProfile(values, BIO_MAX);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      document.getElementById(Object.keys(clientErrors)[0].replace('.', '-'))?.focus();
      return;
    }
    setSaving(true);
    try {
      const d = await artistsApi.updateOwn({
        displayName: values.displayName.trim(),
        bio: values.bio.trim(),
        specialties: parseSpecialties(values.specialtiesText),
        city: values.city.trim(),
        country: values.country.trim() || 'Ecuador',
        acceptsCommissions: values.acceptsCommissions,
        socialLinks: values.socialLinks,
      });
      setProfile(d.profile);
      setValues(toForm(d.profile));
      setSaved(true);
    } catch (err) {
      if (err.errors) setErrors(err.errors);
      setServerError(err.errors ? 'Revisa los campos marcados.' : err.message);
    } finally {
      setSaving(false);
    }
  }

  const remaining = BIO_MAX - values.bio.length;

  return (
    <div className="page">
      <div className="container container--read">
        <h1>Editar mi perfil</h1>
        <p className="page-lead">Así te verán compradores y coleccionistas.</p>

        <div className="stack" style={{ marginTop: 'var(--space-5)' }}>
          <section className="panel" aria-labelledby="imagenes">
            <h2 id="imagenes">Imágenes</h2>
            <div className="stack">
              <ImageUploader variant="avatar" label="Foto de perfil" value={profile.avatarUrl} hint={`JPG, PNG o WEBP. Máximo ${MAX_IMAGE_MB} MB.`} onUpload={uploadImage('avatar')} />
              <ImageUploader variant="banner" label="Imagen de portada" value={profile.bannerUrl} hint={`Se recomienda una imagen horizontal. Máximo ${MAX_IMAGE_MB} MB.`} onUpload={uploadImage('banner')} />
            </div>
          </section>

          <form className="form panel" onSubmit={handleSubmit} noValidate>
            <Alert type="error">{serverError}</Alert>
            <Alert type="success">{saved ? <>Cambios guardados. <Link to={`/artistas/${profile.id}`}>Ver perfil público</Link></> : ''}</Alert>

            <fieldset className="fieldset">
              <legend>Información</legend>
              <Field id="displayName" label="Nombre artístico" error={errors.displayName}>
                {(p) => <input className="input" type="text" value={values.displayName} onChange={set('displayName')} {...p} />}
              </Field>
              <Field id="bio" label="Biografía" error={errors.bio}>
                {(p) => (
                  <>
                    <textarea className="textarea" value={values.bio} onChange={set('bio')} {...p} />
                    <div className={`counter${remaining < 0 ? ' is-over' : ''}`} aria-live="polite">{remaining} caracteres restantes</div>
                  </>
                )}
              </Field>
              <Field id="specialtiesText" label="Técnicas principales" hint="Sepáralas con comas. Por ejemplo: óleo, acuarela, ilustración digital." error={errors.specialtiesText}>
                {(p) => <input className="input" type="text" value={values.specialtiesText} onChange={set('specialtiesText')} {...p} />}
              </Field>
              <div className="grid-2">
                <Field id="city" label="Ciudad" error={errors.city}>
                  {(p) => <input className="input" type="text" autoComplete="address-level2" value={values.city} onChange={set('city')} {...p} />}
                </Field>
                <Field id="country" label="País" error={errors.country}>
                  {(p) => <input className="input" type="text" autoComplete="country-name" value={values.country} onChange={set('country')} {...p} />}
                </Field>
              </div>
              <div className="checkbox">
                <input type="checkbox" id="acceptsCommissions" checked={values.acceptsCommissions} onChange={set('acceptsCommissions')} />
                <label htmlFor="acceptsCommissions" style={{ fontWeight: 400 }}>Acepto recibir solicitudes de obra personalizada (encargos)</label>
              </div>
            </fieldset>

            <hr className="section-divider" />

            <fieldset className="fieldset">
              <legend>Redes y enlaces</legend>
              <Field id="socialLinks-instagram" label="Instagram" hint="https://www.instagram.com/tu-usuario" error={errors['socialLinks.instagram']}>
                {(p) => <input className="input" type="url" inputMode="url" value={values.socialLinks.instagram} onChange={setLink('instagram')} {...p} />}
              </Field>
              <Field id="socialLinks-behance" label="Behance" hint="https://www.behance.net/tu-usuario" error={errors['socialLinks.behance']}>
                {(p) => <input className="input" type="url" inputMode="url" value={values.socialLinks.behance} onChange={setLink('behance')} {...p} />}
              </Field>
              <Field id="socialLinks-tiktok" label="TikTok" hint="https://www.tiktok.com/@tu-usuario" error={errors['socialLinks.tiktok']}>
                {(p) => <input className="input" type="url" inputMode="url" value={values.socialLinks.tiktok} onChange={setLink('tiktok')} {...p} />}
              </Field>
              <Field id="socialLinks-website" label="Sitio web" error={errors['socialLinks.website']}>
                {(p) => <input className="input" type="url" inputMode="url" value={values.socialLinks.website} onChange={setLink('website')} {...p} />}
              </Field>
            </fieldset>

            <div className="actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
              <Link className="btn btn--secondary" to={`/artistas/${profile.id}`}>Ver perfil público</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
