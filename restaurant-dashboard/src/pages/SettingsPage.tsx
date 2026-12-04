import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, SecondaryButton } from '../components/common/ui';

export function SettingsPage() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-neutral-500">Account and session management.</p>
      </div>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Account</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-neutral-500">Email</dt>
            <dd className="font-medium">{session?.email ?? '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Role</dt>
            <dd className="font-medium capitalize">{session?.role ?? '—'}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Session</h2>
        <p className="mb-3 text-sm text-neutral-600">
          Sign out of the restaurant dashboard. You can sign back in anytime.
        </p>
        <SecondaryButton danger onClick={handleSignOut}>
          Log out
        </SecondaryButton>
      </Card>
    </div>
  );
}
