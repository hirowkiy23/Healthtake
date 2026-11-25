import { ArrowLeft, CreditCard, MapPin, QrCode, ShieldCheck, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressPickerModal } from '@/components/AddressPickerModal';
import { useApp } from '@/context/AppContext';
import type { PaymentMethod } from '@/types/domain';
import { formatIdr } from '@/utils/format';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartRestaurant,
    cartSubtotalIdr,
    cartDeliveryFeeIdr,
    cartDiscountIdr,
    cartTotalIdr,
    fulfillmentMode,
    setFulfillmentMode,
    selectedAddress,
    placeOrder,
  } = useApp();

  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  if (cart.length === 0 || !cartRestaurant) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-brand-ink">Nothing to checkout</h1>
        <Link
          to="/browse"
          className="mt-4 inline-block rounded-full bg-brand-primary px-5 py-2.5 text-xs font-bold text-white"
        >
          Browse Healthy Meals
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder({ notes, paymentMethod });
    if (order) {
      navigate(`/orders/${order.id}`);
    }
  };

  return (
    <form onSubmit={handlePlaceOrder} className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-subtle text-brand-ink"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Checkout</h1>
          <p className="text-xs text-neutral-500">
            Ordering from {cartRestaurant.name}
          </p>
        </div>
      </div>

      {/* Fulfillment mode */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-brand-ink">Fulfillment Mode</h2>
          <div className="flex rounded-full bg-brand-subtle p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFulfillmentMode('delivery')}
              className={`rounded-full px-4 py-1 transition ${
                fulfillmentMode === 'delivery' ? 'bg-brand-ink text-white' : 'text-neutral-600'
              }`}
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillmentMode('pickup')}
              className={`rounded-full px-4 py-1 transition ${
                fulfillmentMode === 'pickup' ? 'bg-brand-ink text-white' : 'text-neutral-600'
              }`}
            >
              Self-Pickup
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3 rounded-xl bg-brand-surface p-3.5">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
            <div>
              <p className="text-xs font-bold text-brand-ink">
                {fulfillmentMode === 'pickup'
                  ? `Pickup at ${cartRestaurant.name}`
                  : selectedAddress.label}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                {fulfillmentMode === 'pickup'
                  ? cartRestaurant.address
                  : selectedAddress.address}
              </p>
            </div>
          </div>
          {fulfillmentMode === 'delivery' && (
            <button
              type="button"
              onClick={() => setAddressModalOpen(true)}
              className="shrink-0 text-xs font-bold text-brand-primary hover:underline"
            >
              Change
            </button>
          )}
        </div>
      </div>

      {/* Order notes */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <label
          htmlFor="checkout-notes"
          className="block text-sm font-bold text-brand-ink"
        >
          Order &amp; Driver Notes
        </label>
        <textarea
          id="checkout-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g., Leave at Gedung B security desk, sauce on the side"
          className="mt-2 w-full rounded-xl bg-brand-subtle px-3.5 py-2.5 text-xs text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
        />
      </div>

      {/* Payment method */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h2 className="text-sm font-bold text-brand-ink">Payment Method</h2>
        <p className="text-[11px] text-neutral-500">
          Simulated payment selection for MVP demonstration
        </p>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {(
            [
              { id: 'QRIS', label: 'QRIS Instant', icon: QrCode },
              { id: 'E-Wallet', label: 'GoPay / OVO / Dana', icon: Wallet },
              { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: CreditCard },
            ] as const
          ).map((method) => {
            const Icon = method.icon;
            const active = paymentMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setPaymentMethod(method.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-bold transition ${
                  active
                    ? 'border-brand-primary bg-brand-primary/5 text-brand-accent'
                    : 'border-brand-ink/10 bg-white text-brand-ink hover:bg-brand-subtle'
                }`}
              >
                <Icon className="h-4 w-4 text-brand-primary" />
                <span>{method.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Order Summary */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-5">
        <h2 className="text-sm font-bold text-brand-ink">Order Summary</h2>
        <ul className="mt-3 space-y-2 border-b border-brand-ink/10 pb-3 text-xs">
          {cart.map((entry) => (
            <li key={entry.menuItem.id} className="flex justify-between">
              <span className="text-neutral-700">
                {entry.quantity}× {entry.menuItem.name}
              </span>
              <span className="font-semibold text-brand-ink">
                {formatIdr(entry.menuItem.priceIdr * entry.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-3 space-y-1.5 text-xs text-neutral-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatIdr(cartSubtotalIdr)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery Fee</span>
            <span>
              {cartDeliveryFeeIdr === 0 ? 'Free' : formatIdr(cartDeliveryFeeIdr)}
            </span>
          </div>
          {cartDiscountIdr > 0 && (
            <div className="flex justify-between font-semibold text-brand-primary">
              <span>Promo Discount</span>
              <span>-{formatIdr(cartDiscountIdr)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 text-base font-extrabold text-brand-ink">
            <span>Total</span>
            <span>{formatIdr(cartTotalIdr)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-cream px-3 py-2 text-[11px] text-brand-accent">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" />
          <span>
            Once placed, this order immediately appears in the Restaurant Partner Dashboard.
          </span>
        </div>

        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-brand-primary py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-primary-hover"
        >
          Place Order · {formatIdr(cartTotalIdr)}
        </button>
      </div>

      <AddressPickerModal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
      />
    </form>
  );
}
