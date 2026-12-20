import { Link } from 'react-router';

export const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export function Badges({ item }) {
  return (
    <p className="badges">
      <span className={`badge ${item.type}`}>{item.type}</span>
      {item.status === 'returned' && <span className="badge returned">returned</span>}
    </p>
  );
}

export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item._id}`} className="card">
      <Badges item={item} />
      <h3>{item.title}</h3>
      <p className="muted">
        {item.category} · {item.location} · {formatDate(item.date)}
      </p>
    </Link>
  );
}
