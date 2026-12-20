import { CATEGORIES } from '../api.js';

export default function FilterBar({ filters, onChange }) {
  return (
    <div className="filters">
      <input
        name="q"
        type="search"
        placeholder="Search title, description or place"
        aria-label="Search"
        value={filters.q}
        onChange={onChange}
      />
      <select name="type" aria-label="Type" value={filters.type} onChange={onChange}>
        <option value="">Lost and found</option>
        <option value="lost">Lost</option>
        <option value="found">Found</option>
      </select>
      <select name="category" aria-label="Category" value={filters.category} onChange={onChange}>
        <option value="">All categories</option>
        {CATEGORIES.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </select>
      <select name="status" aria-label="Status" value={filters.status} onChange={onChange}>
        <option value="open">Open</option>
        <option value="returned">Returned</option>
        <option value="">Any status</option>
      </select>
    </div>
  );
}
