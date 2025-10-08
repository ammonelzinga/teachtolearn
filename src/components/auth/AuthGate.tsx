import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useSession } from './useSession';

export function AuthGate() {
  const { session, loading } = useSession();
  const loc = useLocation();
  if (loading) return <div className="p-6 text-neutral-500">Loading...</div>;
  if (!session) return <Navigate to="/login" replace state={{ from: loc }} />;
  return <Outlet />;
}
