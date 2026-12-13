import { useEffect } from 'react';
import { SITE_NAME } from '../config/site.js';

// Actualiza el título de la pestaña en cada página (útil para accesibilidad)
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  }, [title]);
}
