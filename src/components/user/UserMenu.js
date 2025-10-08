import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useSession } from '../auth/useSession';
export function UserMenu() {
    const { session } = useSession();
    const [profile, setProfile] = useState(null);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        let ignore = false;
        async function ensureProfile() {
            if (!session)
                return;
            const userId = session.user.id;
            // attempt to fetch profile
            const { data: existing } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
            if (!existing) {
                // upsert minimal profile (id only)
                await supabase.from('profiles').insert({ id: userId, full_name: session.user.email });
                setProfile({ id: userId, full_name: session.user.email || '' });
            }
            else if (!ignore) {
                setProfile(existing);
            }
        }
        ensureProfile();
        return () => { ignore = true; };
    }, [session]);
    if (!session)
        return null;
    const email = session.user.email || 'Unknown';
    const initials = (profile?.full_name || email).substring(0, 2).toUpperCase();
    return (_jsxs("div", { className: "relative", children: [_jsxs("button", { onClick: () => setOpen(o => !o), className: "flex items-center gap-2 rounded-full pl-2 pr-3 py-1 border border-neutral-300 bg-white hover:bg-neutral-100 transition", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center text-sm font-medium shadow-inner", children: initials }), _jsx("span", { className: "hidden sm:block text-sm text-neutral-700 max-w-[140px] truncate", children: profile?.full_name || email })] }), open && (_jsxs("div", { className: "absolute right-0 mt-2 w-56 rounded-lg border border-neutral-200 bg-white shadow-sm p-2 z-50", children: [_jsx("div", { className: "px-2 py-1.5 text-xs uppercase tracking-wide text-neutral-500", children: "Signed in as" }), _jsx("div", { className: "px-2 pb-2 text-sm text-neutral-800 break-words", children: email }), _jsx("hr", { className: "my-2 border-neutral-200" }), _jsx("button", { onClick: async () => { await supabase.auth.signOut(); window.location.href = '/login'; }, className: "w-full text-left px-3 py-2 rounded-md text-sm hover:bg-neutral-100 text-neutral-700", children: "Sign out" })] }))] }));
}
