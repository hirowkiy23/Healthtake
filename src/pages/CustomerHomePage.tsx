import { ArrowRight, ChefHat, ChevronDown, Clock, Heart, MapPin, Plus, Search, SlidersHorizontal, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressPickerModal } from '@/components/AddressPickerModal';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { useApp } from '@/context/AppContext';
import type { MenuItem } from '@/types/domain';
import { formatIdr } from '@/utils/format';

export function CustomerHomePage() {
  const navigate = useNavigate();
  const { fulfillmentMode, setFulfillmentMode, selectedAddress, restaurants, menuItems, favoriteRestaurantIds, toggleFavorite, addToCart } = useApp();
  const [query, setQuery] = useState('');
  const [addressOpen, setAddressOpen] = useState(false);
  const [dish, setDish] = useState<MenuItem | null>(null);
  const popular = useMemo(() => menuItems.filter(m => m.isAvailable).slice(0, 5), [menuItems]);
  const categories = [
    { name: 'Warteg', image: '/images/warteg-sehat.jpg', filter: 'Balanced Warteg' },
    { name: 'Salads', image: '/images/fresh-salad.jpg', filter: 'Fresh Salads' },
    { name: 'Soups', image: '/images/healthy-soup.jpg', filter: 'Healthy Soups' },
    { name: 'Cold Drinks', image: '/images/fruit-drinks.jpg', filter: 'Fresh Fruit & Low-Sugar' },
  ];
  return <div className="page-enter mx-auto max-w-5xl space-y-9 pb-8">
    <section className="flex flex-col items-center gap-3 pt-1">
      <div className="flex items-center gap-7 text-sm font-medium" role="tablist" aria-label="Order type">
        <button role="tab" aria-selected={fulfillmentMode === 'delivery'} onClick={() => setFulfillmentMode('delivery')} className={`rounded-full px-4 py-1.5 ${fulfillmentMode === 'delivery' ? 'bg-black text-white' : ''}`}>Delivery</button>
        <button role="tab" aria-selected={fulfillmentMode === 'pickup'} onClick={() => setFulfillmentMode('pickup')} className={`relative rounded-full px-4 py-1.5 ${fulfillmentMode === 'pickup' ? 'bg-black text-white' : ''}`}>Pickup<span className="absolute top-0 right-1 h-1.5 w-1.5 rounded-full bg-brand-dot" /></button>
      </div>
      <button onClick={() => setAddressOpen(true)} className="flex items-center gap-2 text-base tracking-[-.02em]">Now · {selectedAddress.label}<ChevronDown className="h-4 w-4" /></button>
    </section>
    <form onSubmit={e => { e.preventDefault(); navigate(`/browse${query ? `?q=${encodeURIComponent(query)}` : ''}`); }} className="flex h-[52px] items-center gap-3 rounded-full bg-brand-subtle px-4">
      <Search className="h-5 w-5" /><input aria-label="Search healthy food" value={query} onChange={e => setQuery(e.target.value)} placeholder="Healthy food, warteg, drinks, etc." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-500" />
      <span className="h-7 w-px bg-black/10" /><button type="button" onClick={() => navigate('/browse')} aria-label="Open filters"><SlidersHorizontal className="h-5 w-5" /></button>
    </form>
    <section className="grid grid-cols-2 gap-4">
      <Link to="/browse" className="group relative h-28 overflow-hidden rounded-xl bg-brand-subtle p-4 sm:h-36 sm:p-5"><span className="rounded-full bg-brand-primary px-2.5 py-1 text-[10px] font-medium text-white">Promo</span><h2 className="absolute bottom-4 left-4 text-lg font-semibold tracking-[-.035em] sm:text-2xl">Restaurants</h2><img src="/images/warteg-sehat.jpg" alt="" className="absolute top-0 right-0 h-full w-1/2 object-cover [mask-image:linear-gradient(to_right,transparent,black_55%)]" /></Link>
      <Link to="/build-meal" className="group relative h-28 overflow-hidden rounded-xl bg-brand-subtle p-4 sm:h-36 sm:p-5"><span className="rounded-full bg-brand-primary px-2.5 py-1 text-[10px] font-medium text-white">From Rp18k</span><h2 className="absolute bottom-4 left-4 text-lg font-semibold tracking-[-.035em] sm:text-2xl">Build a meal</h2><img src="/images/bowl-greens.jpg" alt="" className="absolute top-0 right-0 h-full w-1/2 object-cover [mask-image:linear-gradient(to_right,transparent,black_55%)]" /></Link>
    </section>
    <section aria-label="Food categories" className="grid grid-cols-4 gap-3 sm:gap-5">{categories.map(c => <Link key={c.name} to={`/browse?category=${encodeURIComponent(c.filter)}`} className="group text-center"><div className="overflow-hidden rounded-xl bg-brand-subtle"><img src={c.image} alt="" className="aspect-square w-full object-cover mix-blend-multiply transition duration-300 group-hover:scale-105" /></div><span className="mt-2 block text-[11px] font-semibold sm:text-sm">{c.name}</span></Link>)}</section>
    <section aria-label="Featured healthy kitchens" className="space-y-4">
      <div className="flex items-end justify-between"><div><p className="mb-1 text-xs font-medium text-brand-primary">Fresh near UMN</p><h2 className="section-title">Made for your day</h2></div><Link to="/browse" className="text-sm font-medium text-neutral-500 hover:text-black">See all</Link></div>
      <div className="grid gap-5 sm:grid-cols-2">{restaurants.slice(0, 4).map((r, i) => <article key={r.id}>
        <div className="relative overflow-hidden rounded-lg"><Link to={`/restaurants/${r.id}`}><img src={r.coverImageUrl} alt={r.name} className="aspect-[2.2/1] w-full object-cover transition duration-500 hover:scale-[1.025]" /></Link>{(r.promoTag || i === 0) && <span className="absolute top-0 left-0 rounded-br-lg bg-brand-primary px-3 py-2 text-xs font-medium text-white">{r.promoTag || 'Buy 1, Get 1 Free'}</span>}<button onClick={() => toggleFavorite(r.id)} aria-label={`${favoriteRestaurantIds.includes(r.id) ? 'Unsave' : 'Save'} ${r.name}`} className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/15 text-white backdrop-blur-sm"><Heart className={`h-5 w-5 ${favoriteRestaurantIds.includes(r.id) ? 'fill-white' : ''}`} /></button></div>
        <Link to={`/restaurants/${r.id}`} className="mt-3 block"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold tracking-[-.02em]">{r.name}</h3><span className="flex items-center gap-1 text-xs"><Star className="h-3.5 w-3.5 fill-black" />{r.rating.toFixed(1)}</span></div><div className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-neutral-500"><span>{r.estimatedDeliveryMinutes} min</span><span>·</span><span>{r.distanceFromUmnKm} km</span><span>·</span><span>{formatIdr(r.deliveryFeeIdr)} fee</span></div></Link>
      </article>)}</div>
    </section>
    <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white sm:p-8"><div className="relative z-10 max-w-sm"><span className="text-xs font-medium text-emerald-300">YOUR PLATE, YOUR RULES</span><h2 className="mt-2 text-2xl font-semibold tracking-[-.04em]">Build something good for you.</h2><p className="mt-2 text-sm text-white/60">Pick your base, protein, and vegetables. We’ll handle the macros.</p><Link to="/build-meal" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black">Start building <ArrowRight className="h-4 w-4" /></Link></div><ChefHat className="absolute -right-5 -bottom-8 h-44 w-44 text-white/5" /></section>
    <section className="space-y-4"><div><p className="mb-1 text-xs font-medium text-brand-primary">Balanced & delicious</p><h2 className="section-title">Popular right now</h2></div><div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">{popular.map(item => <div key={item.id} className="w-48 shrink-0 snap-start sm:w-auto"><button onClick={() => setDish(item)} className="w-full text-left"><img src={item.imageUrl} alt={item.name} className="aspect-square w-full rounded-xl object-cover" /><h3 className="mt-2.5 line-clamp-2 text-sm font-medium leading-snug">{item.name}</h3><p className="mt-1 text-xs text-neutral-500">{item.nutrition?.calories} kcal · {item.nutrition?.proteinGrams}g protein</p></button><div className="mt-2 flex items-center justify-between"><span className="text-sm font-semibold">{formatIdr(item.priceIdr)}</span><button onClick={() => { const res = addToCart(item); if (res.needsSwitchConfirm) setDish(item); }} aria-label={`Add ${item.name}`} className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white"><Plus className="h-4 w-4" /></button></div></div>)}</div></section>
    <section className="grid gap-2 sm:grid-cols-2">{restaurants.slice(4).map(r => <Link key={r.id} to={`/restaurants/${r.id}`} className="flex gap-3 rounded-xl p-2 transition hover:bg-brand-subtle"><img src={r.coverImageUrl} alt="" className="h-20 w-20 rounded-lg object-cover" /><div className="min-w-0 py-1"><h3 className="truncate font-medium">{r.name}</h3><p className="mt-1 text-xs text-neutral-500">{r.category}</p><p className="mt-2 flex items-center gap-1 text-xs text-neutral-500"><Clock className="h-3 w-3" />{r.estimatedDeliveryMinutes} min <MapPin className="ml-2 h-3 w-3" />{r.distanceFromUmnKm} km</p></div></Link>)}</section>
    <AddressPickerModal isOpen={addressOpen} onClose={() => setAddressOpen(false)} /><FoodDetailModal item={dish} restaurantName={dish ? restaurants.find(r => r.id === dish.restaurantId)?.name : undefined} onClose={() => setDish(null)} />
  </div>;
}

