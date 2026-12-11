export default function SectionHead({ title, lead, align = 'split', id }) {
  return (
    <div className={`section-head ${align === 'center' ? 'section-head--center' : ''}`}>
      <h2 id={id}>{title}</h2>
      {lead ? <p className="section-head__lead">{lead}</p> : null}
    </div>
  );
}
