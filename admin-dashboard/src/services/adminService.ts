import { supabase } from './supabase';
import { api, AuthError } from './api';
import type {
  AdminOrder,
  AdminOrderDetail,
  AdminUser,
  AccountStatus,
  DriverApprovalStatus,
  DriverProfile,
  UserRole,
} from '../types/domain';

/**
 * Signs in as an admin. Supabase Auth verifies credentials; the backend
 * `/api/auth/me` profile is checked so only role='admin' proceeds.
 */
export async function signInAdmin(email: string, password: string): Promise<void> {
  if (!supabase) throw new AuthError('Supabase is not configured.');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new AuthError(error.message);

  // Confirm the business role is admin via the backend.
  const me = await api.request<{ profile?: { role?: string } }>('/api/auth/me');
  if (me.profile?.role !== 'admin') {
    await supabase.auth.signOut();
    throw new AuthError('This account is not an administrator.');
  }
}

export async function signOutAdmin(): Promise<void> {
  await supabase?.auth.signOut();
}

export async function currentAdminSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// ---- Users ----
export const listUsers = (query?: { role?: UserRole; status?: AccountStatus; search?: string }) =>
  api.request<AdminUser[]>('/api/admin/users' + buildQuery(query));

export const getUser = (id: string) => api.request<AdminUser>(`/api/admin/users/${id}`);

export const updateUser = (id: string, patch: { role?: UserRole; account_status?: AccountStatus }) =>
  api.request<AdminUser>(`/api/admin/users/${id}`, { method: 'PATCH', body: patch });

// ---- Drivers ----
export const listDrivers = () => api.request<DriverProfile[]>('/api/admin/drivers');

export const updateDriver = (
  id: string,
  patch: { is_available?: boolean; approval_status?: DriverApprovalStatus },
) => api.request<DriverProfile>(`/api/admin/drivers/${id}`, { method: 'PATCH', body: patch });

// ---- Orders ----
export const listOrders = (status?: string) =>
  api.request<AdminOrder[]>('/api/admin/orders' + (status ? `?status=${encodeURIComponent(status)}` : ''));

export const getOrder = (id: string) => api.request<AdminOrderDetail>(`/api/admin/orders/${id}`);

export const assignDriver = (orderId: string, driverId: string) =>
  api.request<AdminOrder>(`/api/admin/orders/${orderId}/assign-driver`, {
    method: 'PATCH',
    body: { driver_id: driverId },
  });

export const setOrderStatus = (orderId: string, status: string) =>
  api.request<AdminOrder>(`/api/admin/orders/${orderId}/status`, { method: 'PATCH', body: { status } });

export const simulateNextOrderStep = (orderId: string) =>
  api.request<AdminOrder>(`/api/orders/${orderId}/simulate-next`, { method: 'POST' });

function buildQuery(params?: Record<string, string | undefined>): string {
  if (!params) return '';
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}
