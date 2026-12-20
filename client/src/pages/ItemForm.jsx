import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api, CATEGORIES } from '../api.js';
import { useApi } from '../useApi.js';

// One form for both creating and editing a post.
export default function ItemForm() {
  const { id } = useParams();
  return id ? <EditItem id={id} /> : <Fields key="new" item={{}} />;
}

function EditItem({ id }) {
  const { data, error, loading } = useApi(`/items/${id}`);
  if (error) return <p className="error">{error}</p>;
  if (loading || !data) return <p>Loading…</p>;
  return <Fields item={data} />;
}

function Fields({ item }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const saved = await api(item._id ? `/items/${item._id}` : '/items', {
        method: item._id ? 'PUT' : 'POST',
        body: Object.fromEntries(new FormData(event.target)),
      });
      navigate(`/items/${saved._id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>{item._id ? 'Edit post' : 'Post an item'}</h1>
      <label>
        I have
        <select name="type" defaultValue={item.type ?? 'lost'}>
          <option value="lost">lost this item</option>
          <option value="found">found this item</option>
        </select>
      </label>
      <label>
        Title
        <input name="title" required maxLength={80} defaultValue={item.title} />
      </label>
      <label>
        Description
        <textarea name="description" required maxLength={1000} rows={4} defaultValue={item.description} />
      </label>
      <label>
        Category
        <select name="category" required defaultValue={item.category ?? ''}>
          <option value="" disabled>
            Choose one
          </option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Location
        <input name="location" required maxLength={100} defaultValue={item.location} />
      </label>
      <label>
        Date
        <input name="date" type="date" required max={today} defaultValue={item.date?.slice(0, 10)} />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{item._id ? 'Save changes' : 'Post'}</button>
    </form>
  );
}
