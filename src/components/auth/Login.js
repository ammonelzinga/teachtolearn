import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Navigate } from 'react-router-dom';
import { useSession } from './useSession';
export function Login() {
    const { session, loading } = useSession();
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState(null);
    if (!loading && session)
        return _jsx(Navigate, { to: "/", replace: true });
    async function handleMagicLink(e) {
        e.preventDefault();
        setError(null);
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
        if (error)
            setError(error.message);
        else
            setSent(true);
    }
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white p-4", children: _jsxs("form", { onSubmit: handleMagicLink, className: "w-full max-w-md bg-white/70 backdrop-blur shadow-sm rounded-lg p-8 space-y-4 border border-neutral-200", children: [_jsx("h1", { className: "text-2xl font-semibold text-neutral-800", children: "TeachToLearn" }), _jsx("p", { className: "text-sm text-neutral-500", children: "Sign in with your email. We'll send you a magic link." }), _jsx("input", { type: "email", required: true, value: email, onChange: e => setEmail(e.target.value), placeholder: "you@example.com", className: "w-full rounded-md border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400" }), _jsx("button", { disabled: sent, className: "w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-medium py-2 rounded-md transition-colors", children: sent ? 'Link sent! Check inbox' : 'Send magic link' }), error && _jsx("div", { className: "text-sm text-red-600", children: error })] }) }));
}
