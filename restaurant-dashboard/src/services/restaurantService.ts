import { supabase } from './supabase';
import { api } from './api';
import type { Restaurant, MenuItem, Order } from '../types/domain';

// ---- Auth ----

export interface OwnerSession {
  userId: string;
  email: string | undefined;
  role: string;
}

export async function signInOwner(email: string, password: string): Promise<OwnerSession> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  // Verify the account actually holds the restaurant_owner role before
  // allowing entry. A non-owner who signs in is rejected here.
  const me = await api.request<{ profile: { role: string; full_name: string } }>('/api/auth/me');
  if (me.profile.role !== 'restaurant_owner' && me.profile.role !== 'admin') {
    await signOutOwner();
    throw new Error('This account is not a restaurant owner.');
  }

  return {
    userId: data.user.id,
    email: data.user.email,
    role: me.profile.role,
  };
}

export async function signOutOwner(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function currentSession(): Promise<OwnerSession | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return null;
  try {
    const me = await api.request<{ profile: { role: string } }>('/api/auth/me');
    return { userId: data.session.user.id, email: data.session.user.email, role: me.profile.role };
  } catch {
    return null;
  }
}

// ---- Restaurant ----

export async function fetchMyRestaurant(): Promise<Restaurant | null> {
  const list = await api.request<Restaurant[]>('/api/restaurants/me');
  return list[0] ?? null;
}

export async function updateRestaurant(
  id: string,
  patch: Partial<Pick<Restaurant, 'name' | 'description' | 'address' | 'image_url' | 'is_open'>>,
): Promise<Restaurant> {
  return api.request<Restaurant>(`/api/restaurants/${id}`, { method: 'PATCH', body: patch });
}

// ---- Menu ----

export async function fetchMyMenu(): Promise<MenuItem[]> {
  return api.request<MenuItem[]>('/api/restaurants/me/menu');
}

export async function createMenuItem(
  input: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>,
): Promise<MenuItem> {
  return api.request<MenuItem>('/api/menu', { method: 'POST', body: input });
}

export async function updateMenuItem(
  id: string,
  patch: Partial<Pick<MenuItem, 'name' | 'description' | 'price' | 'image_url' | 'is_available'>>,
): Promise<MenuItem> {
  return api.request<MenuItem>(`/api/menu/${id}`, { method: 'PATCH', body: patch });
}

export async function deleteMenuItem(id: string): Promise<void> {
  await api.request<void>(`/api/menu/${id}`, { method: 'DELETE' });
}

// ---- Orders ----

export async function fetchMyOrders(): Promise<Order[]> {
  return api.request<Order[]>('/api/restaurants/me/orders');
}

export async function updateOrderStatus(orderId: string, status: string): Promise<Order> {
  return api.request<Order>(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: { status },
  });
}

export async function simulateNextOrderStep(orderId: string): Promise<Order> {
  return api.request<Order>(`/api/orders/${orderId}/simulate-next`, {
    method: 'POST',
  });
}

// ---- Images (Supabase Storage) ----

const FOOD_BUCKET = 'food-images';
const RESTAURANT_BUCKET = 'restaurant-images';
const MAX_BYTES = 5 * 1024 * 1024; // 5 MiB

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

export async function uploadFoodImage(restaurantId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (!isImageFile(file)) throw new Error('Only image files are allowed.');
  if (file.size > MAX_BYTES) throw new Error('Image must be smaller than 5 MB.');

  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${restaurantId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(FOOD_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(FOOD_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadRestaurantImage(restaurantId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  if (!isImageFile(file)) throw new Error('Only image files are allowed.');
  if (file.size > MAX_BYTES) throw new Error('Image must be smaller than 5 MB.');

  const ext = file.name.split('.').pop() ?? 'jpg';
  const path = `${restaurantId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(RESTAURANT_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(RESTAURANT_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
