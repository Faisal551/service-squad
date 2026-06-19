import { useEffect, useState } from 'react';

import { api } from '../api';

import { AlertBanner } from '../components/AlertBanner';

import { useDialog } from '../components/DialogProvider';

import { Pagination } from '../components/Pagination';
import { TableSkeleton } from '../components/Loader';

import { useToast } from '../components/ToastProvider';

import { EMPTY_PAGINATION_META, PaginationMeta } from '../types/pagination';

import { getApiErrorMessage } from '../utils/errors';

import { fetchPaginated } from '../utils/pagination';



interface Review {

  _id: string;

  rating: number;

  comment: string;

  status: string;

  userId?: { name: string };

  providerId?: { businessName: string };

}



export function ReviewsPage() {

  const { confirm } = useDialog();

  const { showToast } = useToast();

  const [reviews, setReviews] = useState<Review[]>([]);

  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_PAGINATION_META);

  const [page, setPage] = useState(1);

  const [error, setError] = useState('');

  const [loading, setLoading] = useState(true);

  const [actionId, setActionId] = useState<string | null>(null);



  const load = async (requestedPage = page) => {

    setLoading(true);

    setError('');

    try {

      const result = await fetchPaginated<Review>('/admin/reviews', requestedPage);



      if (result.data.length === 0 && result.meta.page > 1) {

        setPage(1);

        return;

      }



      setReviews(result.data);

      setMeta(result.meta);

      setPage(result.meta.page);

    } catch (err) {

      setError(getApiErrorMessage(err, 'Failed to load reviews'));

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    void load(page);

  }, [page]);



  const updateStatus = async (review: Review, status: 'published' | 'hidden') => {

    setActionId(review._id);

    try {

      await api.patch(`/admin/reviews/${review._id}/status`, { status });

      showToast(status === 'published' ? 'Review published' : 'Review hidden');

      await load();

    } catch (err) {

      showToast(getApiErrorMessage(err, 'Failed to update review'), 'error');

    } finally {

      setActionId(null);

    }

  };



  const remove = async (review: Review) => {

    const confirmed = await confirm({

      title: 'Delete review?',

      message: `Remove this review from ${review.providerId?.businessName ?? 'provider'} permanently.`,

      confirmText: 'Delete',

      variant: 'danger',

    });

    if (!confirmed) return;



    setActionId(review._id);

    try {

      await api.delete(`/admin/reviews/${review._id}`);

      showToast('Review deleted');

      await load();

    } catch (err) {

      showToast(getApiErrorMessage(err, 'Failed to delete review'), 'error');

    } finally {

      setActionId(null);

    }

  };



  return (

    <div>

      <h2>Reviews</h2>

      <p className="page-subtitle">Moderate customer reviews across all providers</p>



      <AlertBanner type="error" message={error} onClose={() => setError('')} />



      <div className="card table-card">

        {loading ? <TableSkeleton rows={6} columns={6} /> : null}

        {!loading && reviews.length === 0 ? (

          <p className="empty-state">No reviews yet.</p>

        ) : null}

        {!loading && reviews.length > 0 ? (

          <table>

            <thead>

              <tr>

                <th>Provider</th>

                <th>User</th>

                <th>Rating</th>

                <th>Comment</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {reviews.map((review) => (

                <tr key={review._id}>

                  <td>{review.providerId?.businessName ?? '—'}</td>

                  <td>{review.userId?.name ?? '—'}</td>

                  <td>{review.rating} ★</td>

                  <td className="comment-cell">{review.comment || '—'}</td>

                  <td>

                    <span className={`status-pill status-${review.status}`}>

                      {review.status}

                    </span>

                  </td>

                  <td className="table-actions">

                    {review.status === 'published' ? (

                      <button

                        type="button"

                        className="secondary"

                        disabled={actionId === review._id}

                        onClick={() => updateStatus(review, 'hidden')}

                      >

                        Hide

                      </button>

                    ) : (

                      <button

                        type="button"

                        disabled={actionId === review._id}

                        onClick={() => updateStatus(review, 'published')}

                      >

                        Publish

                      </button>

                    )}

                    <button

                      type="button"

                      className="danger"

                      disabled={actionId === review._id}

                      onClick={() => remove(review)}

                    >

                      Delete

                    </button>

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


