// Cartela: rótulo de museo. Se usa en la portada (ejemplo de ficha de obra) y en el perfil del artista.
export default function Cartela({ title, subtitle, rows = [], caption }) {
  return (
    <aside className="cartela">
      <h2 className="cartela__title">{title}</h2>
      {subtitle && <p className="cartela__author">{subtitle}</p>}
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {caption && <p className="cartela__caption">{caption}</p>}
    </aside>
  );
}
