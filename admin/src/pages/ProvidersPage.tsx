import { useEffect, useState } from 'react';

import { api } from '../api';

import { AlertBanner } from '../components/AlertBanner';

import { useDialog } from '../components/DialogProvider';

import { SelectField } from '../components/FormField';

import { Pagination } from '../components/Pagination';
import { TableSkeleton } from '../components/Loader';

import { useToast } from '../components/ToastProvider';

import { EMPTY_PAGINATION_META, PaginationMeta } from '../types/pagination';

import { getApiErrorMessage } from '../utils/errors';

import { fetchPaginated } from '../utils/pagination';

import { validateRejectionReason } from '../utils/validation';



interface Provider {

  _id: string;

  businessName: string;

  city: string;

  status: string;

  rejectionReason?: string;

  categoryId?: { name: string };

}



const STATUS_LABELS: Record<string, string> = {

  pending: 'Pending',

  approved: 'Approved',

  rejected: 'Rejected',

  suspended: 'Suspended',

};



export function ProvidersPage() {

  const { confirm, prompt } = useDialog();

  const { showToast } = useToast();

  const [providers, setProviders] = useState<Provider[]>([]);

  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_PAGINATION_META);

  const [page, setPage] = useState(1);

  const [status, setStatus] = useState('');

  const [error, setError] = useState('');

  const [loading, setLoading] = useState(true);

  const [actionId, setActionId] = useState<string | null>(null);



  const load = async (requestedPage = page) => {

    setLoading(true);

    setError('');

    try {

      const result = await fetchPaginated<Provider>('/admin/providers', requestedPage, undefined, {

        status,

      });



      if (result.data.length === 0 && result.meta.page > 1) {

        setPage(1);

        return;

      }



      setProviders(result.data);

      setMeta(result.meta);

      setPage(result.meta.page);

    } catch (err) {

      setError(getApiErrorMessage(err, 'Failed to load providers'));

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    void load(page);

  }, [status, page]);



  const approve = async (provider: Provider) => {

    const confirmed = await confirm({

      title: 'Approve provider?',

      message: `Approve "${provider.businessName}" and make them visible to customers.`,

      confirmText: 'Approve',

    });

    if (!confirmed) return;



    setActionId(provider._id);

    try {

      await api.patch(`/admin/providers/${provider._id}/approve`);

      showToast(`${provider.businessName} approved`);

      await load();

    } catch (err) {

      showToast(getApiErrorMessage(err, 'Failed to approve provider'), 'error');

    } finally {

      setActionId(null);

    }

  };



  const reject = async (provider: Provider) => {

    const reason = await prompt({

      title: 'Reject provider',

      message: `Tell ${provider.businessName} why their profile was rejected.`,

      placeholder: 'e.g. Incomplete business details or invalid contact info',

      confirmText: 'Reject provider',

      cancelText: 'Cancel',

      variant: 'danger',

      multiline: true,

      validate: validateRejectionReason,

    });

    if (!reason) return;



    setActionId(provider._id);

    try {

      await api.patch(`/admin/providers/${provider._id}/reject`, { reason });

      showToast('Provider rejected');

      await load();

    } catch (err) {

      showToast(getApiErrorMessage(err, 'Failed to reject provider'), 'error');

    } finally {

      setActionId(null);

    }

  };



  const suspend = async (provider: Provider) => {

    const confirmed = await confirm({

      title: 'Suspend provider?',

      message: `"${provider.businessName}" will be hidden from customers until re-approved.`,

      confirmText: 'Suspend',

      variant: 'danger',

    });

    if (!confirmed) return;



    setActionId(provider._id);

    try {

      await api.patch(`/admin/providers/${provider._id}/suspend`);

      showToast('Provider suspended');

      await load();

    } catch (err) {

      showToast(getApiErrorMessage(err, 'Failed to suspend provider'), 'error');

    } finally {

      setActionId(null);

    }

  };



  return (

    <div>

      <h2>Providers</h2>

      <p className="page-subtitle">Review, approve, reject, or suspend service providers</p>



      <AlertBanner type="error" message={error} onClose={() => setError('')} />



      <div className="card filter-card">

        <SelectField

          label="Filter by status"

          value={status}

          onChange={(e) => {

            setStatus(e.target.value);

            setPage(1);

          }}

        >

          <option value="">All statuses</option>

          <option value="pending">Pending</option>

          <option value="approved">Approved</option>

          <option value="rejected">Rejected</option>

          <option value="suspended">Suspended</option>

        </SelectField>

      </div>



      <div className="card table-card">

        {loading ? <TableSkeleton rows={6} columns={5} /> : null}

        {!loading && providers.length === 0 ? (

          <p className="empty-state">No providers found for this filter.</p>

        ) : null}

        {!loading && providers.length > 0 ? (

          <table>

            <thead>

              <tr>

                <th>Business</th>

                <th>Category</th>

                <th>City</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {providers.map((provider) => (

                <tr key={provider._id}>

                  <td>

                    <strong>{provider.businessName}</strong>

                    {provider.rejectionReason ? (

                      <p className="table-note">Reason: {provider.rejectionReason}</p>

                    ) : null}

                  </td>

                  <td>{provider.categoryId?.name ?? '—'}</td>

                  <td>{provider.city}</td>

                  <td>

                    <span className={`status-pill status-${provider.status}`}>

                      {STATUS_LABELS[provider.status] ?? provider.status}

                    </span>

                  </td>

                  <td className="table-actions">

                    {provider.status === 'pending' ? (

                      <>

                        <button

                          type="button"

                          disabled={actionId === provider._id}

                          onClick={() => approve(provider)}

                        >

                          Approve

                        </button>

                        <button

                          type="button"

                          className="danger"

                          disabled={actionId === provider._id}

                          onClick={() => reject(provider)}

                        >

                          Reject

                        </button>

                      </>

                    ) : null}

                    {provider.status === 'approved' ? (

                      <button

                        type="button"

                        className="secondary"

                        disabled={actionId === provider._id}

                        onClick={() => suspend(provider)}

                      >

                        Suspend

                      </button>

                    ) : null}

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        ) : null}

        <Pagination meta={meta} onPageChange={setPage} disabled={loading || !!actionId} />

      </div>

    </div>

  );

}


