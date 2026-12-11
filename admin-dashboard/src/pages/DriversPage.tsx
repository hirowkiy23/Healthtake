import { useCallback, useEffect, useState } from 'react';
import type { DriverProfile } from '../types/domain';
import { listDrivers, updateDriver } from '../services/adminService';
import { AccountBadge, ApprovalBadge, Card, EmptyState, ErrorBanner, SuccessBanner } from '../components/common/ui';

export function DriversPage() {
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setDrivers(await listDrivers());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load drivers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const intervalId = window.setInterval(() => {
      void load();
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [load]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const setApproval = async (d: DriverProfile, status: 'approved' | 'rejected') => {
    await updateDriver(d.id, { approval_status: status });
    showToast(`${d.profiles?.full_name ?? 'Driver'} ${status}.`);
    void load();
  };

  const toggleAvailability = async (d: DriverProfile) => {
    await updateDriver(d.id, { is_available: !d.is_available });
    void load();
  };

  const availabilityLabel = (d: DriverProfile) => (d.is_available ? 'Available' : 'Offline');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Drivers</h1>
        <p className="text-sm text-ink-muted">Approve registrations, monitor availability, and manage driver accounts.</p>
      </div>

      {toast && <SuccessBanner message={toast} />}
      {error && <ErrorBanner message={error} />}

      <Card>
        {loading ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : drivers.length === 0 ? (
          <EmptyState title="No drivers" message="Driver accounts appear here once registered." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-2 pr-3">Driver</th>
                  <th className="py-2 pr-3">Approval</th>
                  <th className="py-2 pr-3">Availability</th>
                  <th className="py-2 pr-3">Account</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {drivers.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 pr-3">
                      <p className="font-medium">{d.profiles?.full_name ?? '—'}</p>
                      <p className="text-xs text-ink-muted">{d.profiles?.phone ?? '—'}</p>
                    </td>
                    <td className="py-3 pr-3"><ApprovalBadge status={d.approval_status} /></td>
                    <td className="py-3 pr-3">
                      <span className={`text-xs font-semibold ${d.is_available ? 'text-brand-solid' : 'text-ink-muted'}`}>{availabilityLabel(d)}</span>
                    </td>
                    <td className="py-3 pr-3"><AccountBadge status={d.profiles?.account_status ?? 'active'} /></td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {d.approval_status !== 'approved' && (
                          <button type="button" onClick={() => setApproval(d, 'approved')} className="rounded-md px-2 py-1 text-xs font-medium text-brand-solid hover:bg-canvas">Approve</button>
                        )}
                        {d.approval_status !== 'rejected' && (
                          <button type="button" onClick={() => setApproval(d, 'rejected')} className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-canvas">Reject</button>
                        )}
                        <button type="button" onClick={() => toggleAvailability(d)} className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-canvas">
                          {d.is_available ? 'Set offline' : 'Set online'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
