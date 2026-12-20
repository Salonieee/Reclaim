import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import { Badges, formatDate } from '../components/ItemCard.jsx';
import ClaimList from '../components/ClaimList.jsx';

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const item = useApi(`/items/${id}`);

  if (item.error) return <p className="error">{item.error}</p>;
  if (!item.data) return <p>Loading…</p>;

  const { title, description, category, location, date, postedBy } = item.data;
  const isOwner = user?.id === postedBy?._id;

  return (
    <>
      <Badges item={item.data} />
      <h1>{title}</h1>
      <p className="muted">
        {category} · {location} · {formatDate(date)} · posted by {postedBy?.name}
      </p>
      <p className="description">{description}</p>
      {user ? (
        <Claims item={item.data} isOwner={isOwner} onChange={item.reload} />
      ) : (
        <p>
          <Link to="/login" state={{ from: `/items/${id}` }}>
            Log in
          </Link>{' '}
          to claim this item.
        </p>
      )}
    </>
  );
}

function Claims({ item, isOwner, onChange }) {
  const navigate = useNavigate();
  const claims = useApi(`/items/${item._id}/claims`);
  const [error, setError] = useState('');

  // Runs an API action and shows its error message if it fails.
  async function run(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  const submitClaim = (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    run(async () => {
      await api(`/items/${item._id}/claims`, { method: 'POST', body });
      claims.reload();
    });
  };

  const decide = (claimId, status) =>
    run(async () => {
      await api(`/claims/${claimId}`, { method: 'PATCH', body: { status } });
      claims.reload();
      onChange();
    });

  const remove = () => {
    if (!window.confirm('Delete this post and all its claims?')) return;
    run(async () => {
      await api(`/items/${item._id}`, { method: 'DELETE' });
      navigate('/');
    });
  };

  const canClaim = !isOwner && item.status === 'open' && claims.data?.length === 0;

  return (
    <>
      {isOwner && (
        <div className="actions">
          <Link to={`/items/${item._id}/edit`} className="button secondary">
            Edit
          </Link>
          <button className="danger" onClick={remove}>
            Delete
          </button>
        </div>
      )}
      {(error || claims.error) && <p className="error">{error || claims.error}</p>}

      {canClaim && (
        <form className="form" onSubmit={submitClaim}>
          <label>
            {item.type === 'found' ? 'Is this yours? Describe a detail only the owner would know.' : 'Found it? Say where and how.'}
            <textarea name="message" required minLength={10} maxLength={500} rows={3} />
          </label>
          <button>Send claim</button>
        </form>
      )}

      <h2>{isOwner ? 'Claims on your post' : 'Your claim'}</h2>
      {claims.data?.length === 0 && <p className="muted">No claims yet.</p>}
      {claims.data && <ClaimList claims={claims.data} onDecide={isOwner ? decide : undefined} />}
    </>
  );
}
