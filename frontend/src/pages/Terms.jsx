import Alert from '../components/Alert.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Terms() {
  usePageTitle('Términos y condiciones');
  return (
    <div className="page legal">
      <div className="container container--read">
        <h1>Términos y condiciones</h1>
        <div className="draft-note">
          <Alert type="info">Versión de desarrollo: este texto es un borrador y debe ser revisado antes del lanzamiento público.</Alert>
        </div>
        <h2>Uso de la plataforma</h2>
        <p>Future Prospects Artists permite a artistas visuales emergentes mostrar su obra y a compradores conocerla. Te comprometes a entregar información verdadera y a mantener la confidencialidad de tu contraseña.</p>

        <h2>Contenido de los artistas</h2>
        <p>Cada artista conserva los derechos de autor sobre sus obras. Al subir una imagen declaras que eres su autor o que cuentas con la autorización para publicarla. Las obras que infrinjan derechos de terceros podrán ser ocultadas por el equipo de moderación.</p>

        <h2>Conducta</h2>
        <p>No está permitido suplantar identidades, publicar contenido ilegal u ofensivo ni intentar vulnerar la seguridad de la plataforma.</p>

        <h2>Cuentas</h2>
        <p>Puedes eliminar tu cuenta en cualquier momento desde la sección Mi cuenta. Las cuentas que incumplan estos términos podrán ser suspendidas.</p>

        <h2>Cambios</h2>
        <p>Estos términos pueden actualizarse. Cuando haya cambios importantes te lo informaremos en la plataforma.</p>
      </div>
    </div>
  );
}
