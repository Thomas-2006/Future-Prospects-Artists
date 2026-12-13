import { Link } from 'react-router-dom';
import Cartela from '../components/Cartela.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Home() {
  usePageTitle('');
  return (
    <div className="container">
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <h1 id="hero-title">Tu portafolio, tus precios, tus encargos.</h1>
          <p className="lead">
            Future Prospects Artists reúne a artistas visuales emergentes de Ecuador con personas que buscan obra original.
            Aquí nadie decide por un algoritmo quién merece ser visto.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/registro">Crear mi perfil de artista</Link>
            <Link className="btn btn--secondary" to="/ingresar">Ya tengo cuenta</Link>
          </div>
        </div>
        <div className="wall" role="img" aria-label="Ejemplo de una obra con su cartela">
          <div className="sample-art" />
          <Cartela
            title="Obra de ejemplo"
            subtitle="Nombre del artista"
            rows={[['Técnica', 'Óleo sobre lienzo'], ['Medidas', '60 × 80 cm'], ['Precio', 'USD 180']]}
            caption="Así se verá la ficha de cada obra, con el precio siempre visible."
          />
        </div>
      </section>

      <section className="principles" aria-label="Qué ofrece la plataforma">
        <div>
          <h2>Un portafolio propio</h2>
          <p>Reúne tu obra en un solo lugar, con imágenes en alta calidad y fichas técnicas precisas.</p>
        </div>
        <div>
          <h2>Precios a la vista</h2>
          <p>Cada obra publica su precio. Sin “precio por interno” ni regateos a escondidas.</p>
        </div>
        <div>
          <h2>Encargos con seguimiento</h2>
          <p>Recibe solicitudes de obra personalizada y acuerda precio y plazos dentro de la plataforma.</p>
        </div>
      </section>
    </div>
  );
}
