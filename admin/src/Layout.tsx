import { Link, Outlet, useNavigate } from 'react-router-dom';
import { logout } from './api';
import { useDialog } from './components/DialogProvider';

export function Layout() {
  const navigate = useNavigate();
  const { confirm } = useDialog();

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Sign out?',
      message: 'You will need to sign in again to access the admin panel.',
      confirmText: 'Sign out',
      variant: 'danger',
    });
    if (!confirmed) return;

    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Service Squad</h1>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/providers">Providers</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/reviews">Reviews</Link>
        </nav>
        <button type="button" className="link-btn" onClick={() => void handleLogout()}>
          Logout
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
