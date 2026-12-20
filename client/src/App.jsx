import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
import ItemDetail from './pages/ItemDetail.jsx';
import ItemForm from './pages/ItemForm.jsx';
import MyActivity from './pages/MyActivity.jsx';
import AuthPage from './pages/AuthPage.jsx';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  return user ? children : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <header>
        <Link to="/" className="brand">
          Reclaim
        </Link>
        <nav>
          <NavLink to="/" end>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to="/items/new">Post item</NavLink>
              <NavLink to="/activity">My activity</NavLink>
              <button className="link" onClick={logout}>
                Log out ({user.name})
              </button>
            </>
          ) : (
            <NavLink to="/login">Log in</NavLink>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/items/new" element={<RequireAuth><ItemForm /></RequireAuth>} />
          <Route path="/items/:id" element={<ItemDetail />} />
          <Route path="/items/:id/edit" element={<RequireAuth><ItemForm /></RequireAuth>} />
          <Route path="/activity" element={<RequireAuth><MyActivity /></RequireAuth>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
