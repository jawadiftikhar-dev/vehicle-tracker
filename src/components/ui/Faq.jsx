import Icon from './Icon.jsx';

export default function Faq({ items, idPrefix = 'faq' }) {
  return (
    <div className="faq-list">
      {items.map((item) => (
        <details className="faq-item" key={item.q} id={`${idPrefix}-${item.q.slice(0, 12)}`}>
          <summary>
            <span>{item.q}</span>
            <Icon name="plus" />
          </summary>
          <div className="faq-item__body">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
