import { Outlet } from 'react-router-dom';
import { UserMenu } from '../user/UserMenu';

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <header className="h-14 px-4 flex items-center justify-between border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="font-semibold tracking-tight text-neutral-800">TeachToLearn</div>
        <div className="flex items-center gap-4">
          <UserMenu />
        </div>
      </header>
      <main className="flex-1 min-h-0">
        <Outlet />
      </main>
    </div>
  );
}