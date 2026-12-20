import { useApi } from '../useApi.js';
import ItemCard from '../components/ItemCard.jsx';
import ClaimList from '../components/ClaimList.jsx';

export default function MyActivity() {
  const items = useApi('/items/mine');
  const claims = useApi('/claims/mine');

  return (
    <>
      <h1>My posts</h1>
      {items.error && <p className="error">{items.error}</p>}
      {items.data?.length === 0 && <p className="muted">You have not posted anything yet.</p>}
      <div className="grid">
        {items.data?.map((item) => (
          <ItemCard key={item._id} item={item} />
        ))}
      </div>

      <h1>My claims</h1>
      {claims.error && <p className="error">{claims.error}</p>}
      {claims.data?.length === 0 && <p className="muted">You have not claimed anything yet.</p>}
      {claims.data && <ClaimList claims={claims.data} showItem />}
    </>
  );
}
