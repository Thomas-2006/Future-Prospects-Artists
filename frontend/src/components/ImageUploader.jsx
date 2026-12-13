import { useId, useRef, useState } from 'react';
import Alert from './Alert.jsx';
import { MAX_IMAGE_MB } from '../config/site.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Sube la imagen apenas se elige. Muestra la vista previa y valida tipo y tamaño antes de enviar.
export default function ImageUploader({ label, hint, value, variant, onUpload }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleChange(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (!TYPES.includes(file.type)) return setError('Formato no permitido. Usa JPG, PNG o WEBP.');
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setError(`La imagen supera el máximo de ${MAX_IMAGE_MB} MB.`);
    setBusy(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`uploader uploader--${variant}`}>
      <span className="label" style={{ fontWeight: 600 }}>{label}</span>
      <div className="uploader__preview">
        {value ? <img src={value} alt={`Vista previa: ${label}`} /> : <span>Sin imagen</span>}
      </div>
      <div>
        <input ref={inputRef} id={inputId} type="file" accept={TYPES.join(',')} className="sr-only" onChange={handleChange} />
        <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => inputRef.current.click()}>
          {busy ? 'Subiendo…' : value ? 'Cambiar imagen' : 'Elegir imagen'}
        </button>
      </div>
      {hint && <p className="hint muted small" style={{ margin: 0 }}>{hint}</p>}
      <Alert type="error">{error}</Alert>
    </div>
  );
}
