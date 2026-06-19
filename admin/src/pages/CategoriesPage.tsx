import { FormEvent, useEffect, useState } from 'react';
import { api } from '../api';
import { AlertBanner } from '../components/AlertBanner';
import { useDialog } from '../components/DialogProvider';
import { InputField } from '../components/FormField';
import { IconPicker } from '../components/IconPicker';
import { Pagination } from '../components/Pagination';
import { TableSkeleton } from '../components/Loader';
import { useToast } from '../components/ToastProvider';
import { getCategoryIconLabel } from '../constants/categoryIcons';
import { EMPTY_PAGINATION_META, PaginationMeta } from '../types/pagination';
import { getApiErrorMessage } from '../utils/errors';
import { fetchPaginated } from '../utils/pagination';
import {
  FieldErrors,
  validateCategoryIcon,
  validateCategoryName,
} from '../utils/validation';

interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string | null;
  isActive: boolean;
  sortOrder: number;
}

export function CategoriesPage() {
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_PAGINATION_META);
  const [page, setPage] = useState(1);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [error, setError] = useState('');
  const [createErrors, setCreateErrors] = useState<FieldErrors>({});
  const [editErrors, setEditErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async (requestedPage = page) => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchPaginated<Category>('/categories/admin/all', requestedPage);

      if (result.data.length === 0 && result.meta.page > 1) {
        setPage(1);
        return;
      }

      setCategories(result.data);
      setMeta(result.meta);
      setPage(result.meta.page);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load categories'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(page);
  }, [page]);

  const validateCreate = () => {
    const errors: FieldErrors = {};
    const nameError = validateCategoryName(name);
    const iconError = validateCategoryIcon(icon);
    if (nameError) errors.name = nameError;
    if (iconError) errors.icon = iconError;
    setCreateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEdit = () => {
    const errors: FieldErrors = {};
    const nameError = validateCategoryName(editName);
    const iconError = validateCategoryIcon(editIcon);
    if (nameError) errors.name = nameError;
    if (iconError) errors.icon = iconError;
    setEditErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validateCreate()) return;

    setSaving(true);
    try {
      await api.post('/categories', { name: name.trim(), icon });
      setName('');
      setIcon('');
      setCreateErrors({});
      showToast('Category created successfully');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create category'));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat._id);
    setEditName(cat.name);
    setEditIcon(cat.icon ?? '');
    setEditErrors({});
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditIcon('');
    setEditErrors({});
  };

  const saveEdit = async (id: string) => {
    setError('');
    if (!validateEdit()) return;

    setSaving(true);
    try {
      await api.patch(`/categories/${id}`, { name: editName.trim(), icon: editIcon });
      cancelEdit();
      showToast('Category updated successfully');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update category'));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: Category) => {
    try {
      await api.patch(`/categories/${cat._id}`, { isActive: !cat.isActive });
      showToast(cat.isActive ? 'Category disabled' : 'Category enabled');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update category'), 'error');
    }
  };

  const remove = async (cat: Category) => {
    const confirmed = await confirm({
      title: 'Delete category?',
      message: `"${cat.name}" will be permanently removed. This cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.delete(`/categories/${cat._id}`);
      if (editingId === cat._id) cancelEdit();
      showToast('Category deleted');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete category'), 'error');
    }
  };

  return (
    <div>
      <h2>Categories</h2>
      <p className="page-subtitle">Manage service categories and icons shown in the mobile app</p>

      <AlertBanner type="error" message={error} onClose={() => setError('')} />

      <form className="card category-form" onSubmit={onCreate} noValidate>
        <h3>Add category</h3>
        <InputField
          label="Category name"
          placeholder="e.g. Electrician, Salon, Plumber"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (createErrors.name) setCreateErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={createErrors.name}
        />
        <div className={createErrors.icon ? 'has-error' : ''}>
          <IconPicker value={icon} onChange={(value) => {
            setIcon(value);
            if (createErrors.icon) setCreateErrors((prev) => ({ ...prev, icon: '' }));
          }} label="Choose service icon" />
          {createErrors.icon ? <p className="field-error">{createErrors.icon}</p> : null}
        </div>
        <button type="submit" disabled={saving}>
          {saving ? 'Creating...' : 'Create category'}
        </button>
      </form>

      <div className="card">
        <h3>All categories</h3>
        {loading ? <TableSkeleton rows={5} columns={5} /> : null}
        {!loading && categories.length === 0 ? (
          <p className="empty-state">No categories yet. Create your first category above.</p>
        ) : null}
        {!loading && categories.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Icon</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>
                    <span className="category-table-icon" title={getCategoryIconLabel(cat.icon)}>
                      {cat.icon ?? '—'}
                    </span>
                  </td>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>
                    <span className={`status-pill ${cat.isActive ? 'status-active' : 'status-inactive'}`}>
                      {cat.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="table-actions">
                    <button type="button" className="secondary" onClick={() => startEdit(cat)}>
                      Edit
                    </button>
                    <button type="button" className="secondary" onClick={() => toggleActive(cat)}>
                      {cat.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button type="button" className="danger" onClick={() => remove(cat)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        <Pagination meta={meta} onPageChange={setPage} disabled={loading || saving} />
      </div>

      {editingId ? (
        <div className="card category-edit-panel">
          <h3>Edit category</h3>
          <InputField
            label="Category name"
            placeholder="Category name"
            value={editName}
            onChange={(e) => {
              setEditName(e.target.value);
              if (editErrors.name) setEditErrors((prev) => ({ ...prev, name: '' }));
            }}
            error={editErrors.name}
          />
          <div className={editErrors.icon ? 'has-error' : ''}>
            <IconPicker value={editIcon} onChange={(value) => {
              setEditIcon(value);
              if (editErrors.icon) setEditErrors((prev) => ({ ...prev, icon: '' }));
            }} label="Change service icon" />
            {editErrors.icon ? <p className="field-error">{editErrors.icon}</p> : null}
          </div>
          <div className="category-edit-actions">
            <button type="button" onClick={() => saveEdit(editingId)} disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <button type="button" className="secondary" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
