export default function PageHero({ crumb, title, lead, meta = [], children }) {
  return (
    <section className="page-hero grid-field">
      <div className="container">
        {crumb ? (
          <p className="mono-label page-hero__crumb">
            <span>INDEX</span> / {crumb}
          </p>
        ) : null}
        <h1>{title}</h1>
        {lead ? <p className="page-hero__lead">{lead}</p> : null}
        {meta.length > 0 ? (
          <div className="page-hero__meta">
            {meta.map((item) => (
              <div key={item.label}>
                {item.label}
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
