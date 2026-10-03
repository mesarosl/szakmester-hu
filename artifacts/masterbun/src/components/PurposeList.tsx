import copy from '../data/coming-soon-copy.json';

export function PurposeList() {
  return (
    <div className="purpose-list">
      {copy.purposes.map((purpose) => (
        <article className="purpose-row" key={purpose.number}>
          <span className="purpose-number">{purpose.number}</span>
          <h3>{purpose.title}</h3>
          <p>{purpose.description}</p>
        </article>
      ))}
    </div>
  );
}