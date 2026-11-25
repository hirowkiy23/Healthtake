import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PROMO_OFFERS } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import { formatIdr } from '@/utils/format';

export function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartRestaurant,
    cartSubtotalIdr,
    cartDeliveryFeeIdr,
    cartDiscountIdr,
    cartTotalIdr,
    appliedPromoCode,
    fulfillmentMode,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
  } = useApp();

  const [promoInput, setPromoInput] = useState(appliedPromoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res.message);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-brand-ink/10 bg-white p-10 text-center shadow-2xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-cream text-brand-primary">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-brand-ink">
          Your healthy cart is empty
        </h1>
        <p className="mt-1 text-xs text-neutral-500">
          Explore balanced warteg meals, protein rice bowls, and fresh salads around UMN.
        </p>
        <Link
          to="/browse"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-primary-hover"
        >
          Browse Healthy Kitchens
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Your Cart</h1>
          {cartRestaurant && (
            <Link
              to={`/restaurants/${cartRestaurant.id}`}
              className="text-xs font-semibold text-brand-primary hover:underline"
            >
              From {cartRestaurant.name} · Add more items
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-neutral-500 hover:text-rose-600"
        >
          Clear cart
        </button>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {cart.map((entry) => (
          <div
            key={entry.menuItem.id}
            className="flex items-center gap-3.5 rounded-2xl border border-brand-ink/10 bg-white p-3.5"
          >
            {entry.menuItem.imageUrl && (
              <img
                src={entry.menuItem.imageUrl}
                alt={entry.menuItem.name}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-bold text-brand-ink">
                {entry.menuItem.name}
              </h2>
              {entry.notes && (
                <p className="mt-0.5 text-xs text-neutral-500">
                  Note: {entry.notes}
                </p>
              )}
              <p className="mt-1 text-sm font-bold text-brand-primary">
                {formatIdr(entry.menuItem.priceIdr * entry.quantity)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-full bg-brand-subtle p-1">
                <button
                  type="button"
                  onClick={() => updateCartQty(entry.menuItem.id, -1)}
                  aria-label="Decrease quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-bold">
                  {entry.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQty(entry.menuItem.id, 1)}
                  aria-label="Increase quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-ink shadow-2xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeFromCart(entry.menuItem.id)}
                aria-label="Remove item"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Promo code */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-4">
        <form onSubmit={handlePromoSubmit} className="flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-brand-subtle px-3.5 py-2.5">
            <Tag className="h-4 w-4 text-brand-primary" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Enter promo code (e.g., UMNSEHAT)"
              className="w-full bg-transparent text-xs font-semibold text-brand-ink uppercase placeholder:normal-case placeholder:text-neutral-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-ink px-4 py-2.5 text-xs font-bold text-white hover:bg-neutral-800"
          >
            Apply
          </button>
        </form>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {PROMO_OFFERS.map((offer) => (
            <button
              key={offer.code}
              type="button"
              onClick={() => {
                setPromoInput(offer.code);
                const res = applyPromoCode(offer.code);
                setPromoFeedback(res.message);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                appliedPromoCode === offer.code
                  ? 'bg-brand-primary text-white'
                  : 'bg-brand-cream text-brand-accent hover:bg-brand-primary/15'
              }`}
            >
              {offer.code} · {offer.title}
            </button>
          ))}
        </div>

        {promoFeedback && (
          <p className="mt-2 text-xs font-medium text-brand-primary">{promoFeedback}</p>
        )}
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-brand-ink/10 bg-white p-5 space-y-2.5 text-sm">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal</span>
          <span>{formatIdr(cartSubtotalIdr)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>
            {fulfillmentMode === 'pickup' ? 'Self-Pickup Fee' : 'UMN Area Delivery Fee'}
          </span>
          <span>
            {cartDeliveryFeeIdr === 0 ? 'Free' : formatIdr(cartDeliveryFeeIdr)}
          </span>
        </div>
        {cartDiscountIdr > 0 && (
          <div className="flex justify-between font-semibold text-brand-primary">
            <span>Promo Discount ({appliedPromoCode})</span>
            <span>-{formatIdr(cartDiscountIdr)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-brand-ink/10 pt-3 text-base font-extrabold text-brand-ink">
          <span>Total Payment</span>
          <span>{formatIdr(cartTotalIdr)}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate('/checkout')}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-primary-hover"
        >
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
