import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Store } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import {
  Card,
  ErrorBanner,
  PrimaryButton,
  SecondaryButton,
  SuccessBanner,
} from '../components/common/ui';
import { uploadRestaurantImage } from '../services/restaurantService';

export function RestaurantProfilePage() {
  const { restaurant, loading, error, saveRestaurant, toggleOpen } = useDashboardData();
  const [name, setName] = useState(restaurant?.name ?? '');
  const [description, setDescription] = useState(restaurant?.description ?? '');
  const [address, setAddress] = useState(restaurant?.address ?? '');
  const [imageUrl, setImageUrl] = useState(restaurant?.image_url ?? '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync form once restaurant loads.
  if (restaurant && name === '' && description === '' && address === '' && imageUrl === '') {
    setName(restaurant.name);
    setDescription(restaurant.description);
    setAddress(restaurant.address);
    setImageUrl(restaurant.image_url ?? '');
  }

  if (loading) return <p className="text-sm text-neutral-500">Loading…</p>;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !restaurant) return;
    setUploading(true);
    setFormError(null);
    try {
      const url = await uploadRestaurantImage(restaurant.id, file);
      setImageUrl(url);
      await saveRestaurant({ image_url: url });
      showToast('Restaurant image updated.');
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
    if (!name.trim()) {
      setFormError('Name is required.');
      return;
    }
    setSaving(true);
    try {
      await saveRestaurant({
        name: name.trim(),
        description: description.trim(),
        address: address.trim(),
      });
      showToast('Profile saved.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restaurant Profile</h1>
          <p className="text-sm text-neutral-500">Manage your restaurant information.</p>
        </div>
        <button
          type="button"
          onClick={() => void toggleOpen()}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            restaurant?.is_open
              ? 'bg-brand-solid text-white hover:bg-brand-strong'
              : 'bg-neutral-300 text-neutral-800 hover:bg-neutral-400'
          }`}
        >
          {restaurant?.is_open ? 'Open — accepting orders' : 'Closed — not accepting orders'}
        </button>
      </div>

      {toast && <SuccessBanner message={toast} />}
      {error && <ErrorBanner message={error} />}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold">Restaurant details</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && <ErrorBanner message={formError} />}

            <label className="block text-sm font-medium text-neutral-700">
              Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-neutral-700">
              Description
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              />
            </label>

            <label className="block text-sm font-medium text-neutral-700">
              Address
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
              />
            </label>

            <PrimaryButton type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save profile'}
            </PrimaryButton>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold">Restaurant image</h2>
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Restaurant"
              className="mb-3 h-44 w-full rounded-lg object-cover"
            />
          ) : (
            <div className="mb-3 flex h-44 w-full items-center justify-center rounded-lg bg-neutral-100 text-neutral-300">
              <Store className="h-10 w-10" aria-hidden="true" />
            </div>
          )}
          <div className="flex items-center gap-3">
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
            />
            {uploading && <span className="text-xs text-neutral-500">Uploading…</span>}
          </div>
          <p className="mt-2 text-xs text-neutral-400">
            Images are stored in Supabase Storage and shown to customers browsing your restaurant.
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-2 text-base font-semibold">Availability</h2>
        <p className="text-sm text-neutral-600">
          When closed, customers cannot discover your restaurant or place new orders. Existing
          accepted orders remain accessible.
        </p>
        <div className="mt-3">
          <SecondaryButton onClick={() => void toggleOpen()}>
            {restaurant?.is_open ? 'Close restaurant' : 'Open restaurant'}
          </SecondaryButton>
        </div>
      </Card>
    </div>
  );
}