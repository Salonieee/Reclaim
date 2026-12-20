import { useState } from 'react';
import { CATEGORIES } from '../api.js';
import { useApi } from '../useApi.js';
import ItemCard from '../components/ItemCard.jsx';

const initialFilters = { q: '', type: '', category: '', status: 'open' };

export default function Home() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApi(`/items?${new URLSearchParams({ ...filters, page })}`);

  function updateFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
    setPage(1);
  }

  return (
    <>
      <h1>Lost something on campus?</h1>
      <div className="filters">
        <input name="q" type="search" placeholder="Search title, description or place" aria-label="Search" value={filters.q} onChange={updateFilter} />
        <select name="type" aria-label="Type" value={filters.type} onChange={updateFilter}>
          <option value="">Lost and found</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>
        <select name="category" aria-label="Category" value={filters.category} onChange={updateFilter}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <select name="status" aria-label="Status" value={filters.status} onChange={updateFilter}>
          <option value="open">Open</option>
          <option value="returned">Returned</option>
          <option value="">Any status</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading…</p>}
      {data && data.items.length === 0 && <p>No items match your search.</p>}

      <div className="grid">
        {data?.items.map((item) => (
          <ItemCard key={item._id} item={item} />
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="actions">
          <button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {data.totalPages}
          </span>
          <button className="secondary" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
