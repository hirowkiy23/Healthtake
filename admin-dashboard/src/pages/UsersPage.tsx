import { useCallback, useEffect, useState } from 'react';
import type { AdminUser, UserRole } from '../types/domain';
import { getUser, listUsers, updateUser } from '../services/adminService';
import { AccountBadge, Card, EmptyState, ErrorBanner, Modal, SecondaryButton, SuccessBanner } from '../components/common/ui';
import { formatDateTime, formatIdr } from '../utils/format';

const ROLE_FILTERS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All roles' },
  { value: 'customer', label: 'Customers' },
  { value: 'driver', label: 'Drivers' },
  { value: 'restaurant_owner', label: 'Owners' },
  { value: 'admin', label: 'Admins' },
];

export function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminUser | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await listUsers({ role: (role || undefined) as UserRole | undefined, search: search || undefined });
      setUsers(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [role, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleSuspend = async (u: AdminUser) => {
    const next = u.account_status === 'active' ? 'suspended' : 'active';
    await updateUser(u.id, { account_status: next });
    showToast(`${u.full_name ?? u.id.slice(0, 8)} ${next === 'suspended' ? 'suspended' : 'reactivated'}.`);
    void load();
  };

  const changeRole = async (u: AdminUser, newRole: UserRole) => {
    await updateUser(u.id, { role: newRole });
    showToast(`Role updated to ${newRole}.`);
    void load();
  };

  const openDetail = async (u: AdminUser) => {
    try {
      const d = await getUser(u.id);
      setDetail(d);
      setDetailOpen(true);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load user detail.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-ink-muted">Manage customer, driver, owner, and admin accounts.</p>
      </div>

      {toast && <SuccessBanner message={toast} />}
      {error && <ErrorBanner message={error} />}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-lg border border-line bg-surface p-1">
          {ROLE_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setRole(f.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${role === f.value ? 'bg-brand-solid text-white' : 'text-ink-muted hover:bg-canvas'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or phone…"
          className="rounded-lg border border-line px-3 py-1.5 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      <Card>
        {loading ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : users.length === 0 ? (
          <EmptyState title="No users found" message="Try a different role or search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Joined</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3 font-medium">{u.full_name || '—'}</td>
                    <td className="py-3 pr-3 capitalize">{u.role.replace('_', ' ')}</td>
                    <td className="py-3 pr-3"><AccountBadge status={u.account_status} /></td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">{formatDateTime(u.created_at)}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => openDetail(u)} className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-canvas">View</button>
                        <button
                          type="button"
                          onClick={() => toggleSuspend(u)}
                          className={`rounded-md px-2 py-1 text-xs font-medium hover:bg-canvas ${u.account_status === 'active' ? 'text-red-600' : 'text-brand-solid'}`}
                        >
                          {u.account_status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        {u.role !== 'admin' && (
                          <select
                            value={u.role}
                            onChange={(e) => changeRole(u, e.target.value as UserRole)}
                            className="rounded-md border border-line bg-surface px-1 py-1 text-xs"
                          >
                            <option value="customer">customer</option>
                            <option value="driver">driver</option>
                            <option value="restaurant_owner">restaurant_owner</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title={detail?.full_name ?? 'User detail'}>
        {detail && (
          <div className="space-y-3 text-sm">
            <dl className="grid grid-cols-2 gap-2">
              <div><dt className="text-xs text-ink-muted">Role</dt><dd className="font-medium capitalize">{detail.role.replace('_', ' ')}</dd></div>
              <div><dt className="text-xs text-ink-muted">Status</dt><dd><AccountBadge status={detail.account_status} /></dd></div>
              <div><dt className="text-xs text-ink-muted">Phone</dt><dd className="font-medium">{detail.phone ?? '—'}</dd></div>
              <div><dt className="text-xs text-ink-muted">Joined</dt><dd className="font-medium">{formatDateTime(detail.created_at)}</dd></div>
            </dl>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-ink-muted">Order history ({detail.orders?.length ?? 0})</h3>
              {!detail.orders?.length ? (
                <p className="text-sm text-ink-muted">No orders.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {detail.orders.map((o) => (
                    <li key={o.id} className="flex items-center justify-between py-2">
                      <span className="text-xs">#{o.id.slice(0, 8).toUpperCase()} · {o.restaurants?.name}</span>
                      <span className="text-sm font-semibold">{formatIdr(o.total_amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex justify-end">
              <SecondaryButton onClick={() => setDetailOpen(false)}>Close</SecondaryButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
