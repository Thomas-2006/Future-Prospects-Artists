import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <span>Proyecto de titulación, PUCE TEC. Quito, Ecuador.</span>
        <span>
          <Link to="/privacidad">Política de privacidad</Link>
          {' '}
          <Link to="/terminos">Términos y condiciones</Link>
        </span>
      </div>
    </footer>
  );
}
