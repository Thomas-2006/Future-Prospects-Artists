import Alert from '../components/Alert.jsx';
import { CONTACT_EMAIL } from '../config/site.js';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Privacy() {
  usePageTitle('Política de privacidad');
  return (
    <div className="page legal">
      <div className="container container--read">
        <h1>Política de privacidad</h1>
        <div className="draft-note">
          <Alert type="info">Versión de desarrollo: este texto es un borrador y debe ser revisado antes del lanzamiento público.</Alert>
        </div>
        <p>
          Future Prospects Artists es un proyecto de titulación de la PUCE TEC. Esta política explica cómo se tratan tus datos personales
          conforme a la Ley Orgánica de Protección de Datos Personales (LOPDP) de Ecuador.
        </p>

        <h2>Datos que recopilamos</h2>
        <ul>
          <li>Datos de cuenta: nombre, correo electrónico, tipo de cuenta (artista o comprador) y contraseña, que se guarda cifrada.</li>
          <li>Datos del perfil de artista: nombre artístico, biografía, técnicas, ciudad, enlaces a redes sociales y las imágenes que subas.</li>
          <li>La fecha y hora en que aceptaste esta política y los términos de uso.</li>
        </ul>

        <h2>Para qué los usamos</h2>
        <ul>
          <li>Crear y administrar tu cuenta y mostrar tu perfil público, si eres artista.</li>
          <li>Permitir el inicio de sesión seguro y proteger la plataforma.</li>
        </ul>

        <h2>Base del tratamiento</h2>
        <p>Tratamos tus datos con tu consentimiento, que otorgas al marcar la casilla de aceptación al crear tu cuenta.</p>

        <h2>Tus derechos</h2>
        <p>Tienes derecho a acceder a tus datos, rectificarlos, actualizarlos y eliminarlos, y a oponerte a su tratamiento. En la sección <strong>Mi cuenta</strong> puedes descargar una copia de tus datos y eliminar tu cuenta. Para otros requerimientos, escríbenos a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

        <h2>Seguridad</h2>
        <p>Cifrado de contraseñas, sesiones mediante cookies protegidas y control de acceso por rol. No vendemos tus datos ni los compartimos con terceros con fines publicitarios.</p>

        <h2>Conservación</h2>
        <p>Conservamos tus datos mientras mantengas tu cuenta. Si la eliminas, tus datos personales y tu perfil se borran.</p>
      </div>
    </div>
  );
}
