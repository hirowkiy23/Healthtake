import { Check, MapPin, Plus, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { SERVICE_RADIUS_KM, UMN_LOCATION } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import { computeDeliveryFee, formatIdr } from '@/utils/format';

interface AddressPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddressPickerModal({ isOpen, onClose }: AddressPickerModalProps) {
  const { savedAddresses, selectedAddress, selectAddress, addSavedAddress } =
    useApp();
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [distanceKm, setDistanceKm] = useState('0.8');

  if (!isOpen) return null;

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !address.trim()) return;
    addSavedAddress(label, address, Number(distanceKm) || 0.8);
    setLabel('');
    setAddress('');
    setShowForm(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Select delivery location around UMN"
    >
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Fixed top header + service area notice */}
        <div className="shrink-0 border-b border-brand-ink/10 bg-white px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-brand-ink">
                Delivery Location
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Service area: within {SERVICE_RADIUS_KM} km of {UMN_LOCATION.shortName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close address picker"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-subtle text-brand-ink hover:bg-neutral-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl bg-brand-cream px-3 py-2 text-xs text-brand-accent">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" />
            <span>
              Only locations within 1–2 km of UMN Gading Serpong are supported for fast, fresh delivery.
            </span>
          </div>
        </div>

        {/* Scrollable address list + custom address form */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:pb-6">
          <div className="space-y-2">
          {savedAddresses.map((addr) => {
            const active = addr.id === selectedAddress.id;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  selectAddress(addr.id);
                  onClose();
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-brand-primary bg-brand-primary/5'
                    : 'border-brand-ink/10 bg-white hover:bg-brand-subtle/60'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      active ? 'text-brand-primary' : 'text-neutral-400'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-brand-ink">
                      {addr.label}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {addr.address}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-brand-primary">
                      {addr.distanceKm} km from UMN · Est. fee{' '}
                      {formatIdr(computeDeliveryFee(addr.distanceKm, 'delivery'))}
                    </p>
                  </div>
                </div>
                {active && (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!showForm ? (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-subtle py-3 text-xs font-semibold text-brand-ink transition hover:bg-neutral-200"
          >
            <Plus className="h-4 w-4" />
            Add Custom UMN-Area Address
          </button>
        ) : (
          <form onSubmit={handleSaveNew} className="mt-4 space-y-3 rounded-2xl bg-brand-surface p-4">
            <p className="text-xs font-semibold text-brand-ink">
              New Address (max {SERVICE_RADIUS_KM} km from UMN)
            </p>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label (e.g., Kos Lavender)"
              className="w-full rounded-xl bg-white px-3 py-2 text-xs text-brand-ink ring-1 ring-brand-ink/10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full street & drop-off note"
              className="w-full rounded-xl bg-white px-3 py-2 text-xs text-brand-ink ring-1 ring-brand-ink/10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs text-neutral-600">
                Distance from UMN (km):
              </label>
              <input
                type="number"
                min="0.1"
                max="2.0"
                step="0.1"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="w-24 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink ring-1 ring-brand-ink/10"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-full bg-brand-primary py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
              >
                Save & Select
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-ink ring-1 ring-brand-ink/10"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
