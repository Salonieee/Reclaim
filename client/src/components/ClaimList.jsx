import { Link } from 'react-router';

// Shows claims; passing onDecide adds approve/reject buttons for the poster.
export default function ClaimList({ claims, onDecide, showItem = false }) {
  return (
    <ul className="claims">
      {claims.map((claim) => {
        const posterEmail = claim.item?.postedBy?.email;
        return (
          <li key={claim._id} className="card">
            {showItem && claim.item && (
              <h3>
                <Link to={`/items/${claim.item._id}`}>{claim.item.title}</Link>
              </h3>
            )}
            <p>
              <strong>{claim.claimant.name}</strong> <span className={`badge ${claim.status}`}>{claim.status}</span>
            </p>
            <p>{claim.message}</p>
            {claim.claimant.email && <p>Contact: {claim.claimant.email}</p>}
            {posterEmail && <p>Contact the poster: {posterEmail}</p>}
            {onDecide && claim.status === 'pending' && (
              <div className="actions">
                <button onClick={() => onDecide(claim._id, 'approved')}>Approve</button>
                <button className="secondary" onClick={() => onDecide(claim._id, 'rejected')}>
                  Reject
                </button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
