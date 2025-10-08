import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useSession } from '../auth/useSession';

interface ProfileRow { id: string; full_name?: string | null; avatar_url?: string | null; }

export function UserMenu() {
  const { session } = useSession();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let ignore = false;
    async function ensureProfile() {
      if (!session) return;
      const userId = session.user.id;
      // attempt to fetch profile
      const { data: existing } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (!existing) {
        // upsert minimal profile (id only)
        await supabase.from('profiles').insert({ id: userId, full_name: session.user.email });
        setProfile({ id: userId, full_name: session.user.email || '' });
      } else if (!ignore) {
        setProfile(existing as ProfileRow);
      }
    }
    ensureProfile();
    return () => { ignore = true; };
  }, [session]);

  if (!session) return null;
  const email = session.user.email || 'Unknown';
  const initials = (profile?.full_name || email).substring(0,2).toUpperCase();

  return (
    <div className="relative">
      <button onClick={()=>setOpen(o=>!o)} className="flex items-center gap-2 rounded-full pl-2 pr-3 py-1 border border-neutral-300 bg-white hover:bg-neutral-100 transition">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center text-sm font-medium shadow-inner">
          {initials}
        </div>
        <span className="hidden sm:block text-sm text-neutral-700 max-w-[140px] truncate">{profile?.full_name || email}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg border border-neutral-200 bg-white shadow-sm p-2 z-50">
          <div className="px-2 py-1.5 text-xs uppercase tracking-wide text-neutral-500">Signed in as</div>
          <div className="px-2 pb-2 text-sm text-neutral-800 break-words">{email}</div>
          <hr className="my-2 border-neutral-200" />
          <button
            onClick={async ()=> { await supabase.auth.signOut(); window.location.href = '/login'; }}
            className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-neutral-100 text-neutral-700"
          >Sign out</button>
        </div>
      )}
    </div>
  );
}