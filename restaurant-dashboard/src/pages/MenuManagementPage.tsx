import { useState, type ChangeEvent, type FormEvent } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import type { MenuItem } from '../types/domain';
import { useDashboardData } from '../hooks/useDashboardData';
import {
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SuccessBanner,
} from '../components/common/ui';
import { formatIdr } from '../utils/format';
import { uploadFoodImage } from '../services/restaurantService';

interface MenuForm {
  name: string;
  description: string;
  price: string;
  image_url: string | null;
  is_available: boolean;
}

const EMPTY_FORM: MenuForm = {
  name: '',
  description: '',
  price: '',
  image_url: null,
  is_available: true,
};

export function MenuManagementPage() {
  const { restaurant, menu, loading, error, addMenuItem, editMenuItem, removeMenuItem } =
    useDashboardData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<MenuForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      image_url: item.image_url,
      is_available: item.is_available,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !restaurant) return;
    setUploading(true);
    setFormError(null);
    try {
      const url = await uploadFoodImage(restaurant.id, file);
      setForm((f) => ({ ...f, image_url: url }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const name = form.name.trim();
    const price = Number(form.price);
    if (!name) {
      setFormError('Name is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Price must be a positive number.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await editMenuItem(editing.id, {
          name,
          description: form.description.trim(),
          price,
          image_url: form.image_url,
          is_available: form.is_available,
        });
        showToast('Menu item updated.');
      } else if (restaurant) {
        await addMenuItem({
          restaurant_id: restaurant.id,
          name,
          description: form.description.trim(),
          price,
          image_url: form.image_url,
          is_available: form.is_available,
        });
        showToast('Menu item added.');
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save menu item.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-neutral-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Menu Management</h1>
          <p className="text-sm text-neutral-500">
            {menu.length} item{menu.length === 1 ? '' : 's'}
          </p>
        </div>
        <PrimaryButton onClick={openAdd}>+ Add menu item</PrimaryButton>
      </div>

      {toast && <SuccessBanner message={toast} />}
      {error && <ErrorBanner message={error} />}

      {menu.length === 0 ? (
        <EmptyState title="No menu items" message="Add your first dish to start receiving orders." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {menu.map((item) => (
            <Card key={item.id} className="flex flex-col">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="mb-3 h-36 w-full rounded-lg object-cover"
                />
              ) : (
                <div className="mb-3 flex h-36 w-full items-center justify-center rounded-lg bg-neutral-100 text-neutral-300">
                  <UtensilsCrossed className="h-8 w-8" aria-hidden="true" />
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">{item.description}</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-brand-solid">
                  {formatIdr(item.price)}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    editMenuItem(item.id, { is_available: !item.is_available })
                  }
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    item.is_available
                      ? 'bg-brand-muted text-brand-strong'
                      : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {item.is_available ? 'Available' : 'Sold out'}
                </button>
                <div className="ml-auto flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit menu item' : 'Add menu item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <ErrorBanner message={formError} />}

          <label className="block text-sm font-medium text-neutral-700">
            Name
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              placeholder="e.g. Grilled Chicken Bowl"
            />
          </label>

          <label className="block text-sm font-medium text-neutral-700">
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              placeholder="Ingredients and preparation"
            />
          </label>

          <label className="block text-sm font-medium text-neutral-700">
            Price (IDR)
            <input
              type="number"
              min="0"
              step="1000"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              placeholder="35000"
            />
          </label>

          <div>
            <label className="block text-sm font-medium text-neutral-700">Food image</label>
            <div className="mt-1 flex items-center gap-3">
              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="h-16 w-16 rounded-lg object-cover"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
              />
              {uploading && <span className="text-xs text-neutral-500">Uploading…</span>}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm((f) => ({ ...f, is_available: e.target.checked }))}
              className="h-4 w-4 rounded border-neutral-300"
            />
            Available for ordering
          </label>

          <div className="flex justify-end gap-2">
            <SecondaryButton onClick={() => setFormOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add item'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this menu item?"
        message="This item will be removed from your menu. Past orders keep a snapshot of the item name and price."
        confirmLabel="Delete"
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) {
            await removeMenuItem(deleting.id);
            setDeleting(null);
            showToast('Menu item deleted.');
          }
        }}
      />
    </div>
  );
}