import { useEffect, useState } from 'react';
import { api } from '../api';
import { AlertBanner } from '../components/AlertBanner';
import { StatsSkeleton } from '../components/Loader';
import { getApiErrorMessage } from '../utils/errors';

export function DashboardPage() {
  const [stats, setStats] = useState({ pendingProviders: 0, approvedProviders: 0, totalReviews: 0 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      <p className="page-subtitle">Overview of marketplace activity</p>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      {loading ? <StatsSkeleton /> : null}

      {!loading ? (
        <div className="stats">
          <div className="card stat-card">
            <h3>{stats.pendingProviders}</h3>
            <p>Pending providers</p>
          </div>
          <div className="card stat-card">
            <h3>{stats.approvedProviders}</h3>
            <p>Approved providers</p>
          </div>
          <div className="card stat-card">
            <h3>{stats.totalReviews}</h3>
            <p>Total reviews</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
