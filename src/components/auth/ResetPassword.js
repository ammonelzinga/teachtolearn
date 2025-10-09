import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSession } from './useSession';
import { Eye, EyeOff } from 'lucide-react';
export function ResetPassword() {
    const { session, loading } = useSession();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    // Check if user came from a password reset link
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        if (accessToken && refreshToken) {
            // User clicked password reset link, set the session
            supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
            });
        }
    }, []);
    if (!loading && !session) {
        return _jsx(Navigate, { to: "/login", replace: true });
    }
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setMessage(null);
        setIsLoading(true);
        try {
            if (password !== confirmPassword) {
                setError('Passwords do not match');
                return;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters');
                return;
            }
            const { error } = await supabase.auth.updateUser({
                password: password
            });
            if (error) {
                setError(error.message);
            }
            else {
                setMessage('Password updated successfully! Redirecting...');
                setTimeout(() => {
                    navigate('/');
                }, 2000);
            }
        }
        catch (err) {
            setError(err.message || 'An unexpected error occurred');
        }
        finally {
            setIsLoading(false);
        }
    }
    if (loading) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600 mx-auto" }), _jsx("p", { className: "mt-2 text-neutral-600", children: "Loading..." })] }) }));
    }
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white p-4", children: _jsxs("form", { onSubmit: handleSubmit, className: "w-full max-w-md bg-white/70 backdrop-blur shadow-sm rounded-lg p-8 space-y-6 border border-neutral-200", children: [_jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-2xl font-semibold text-neutral-800", children: "Reset Password" }), _jsx("p", { className: "text-sm text-neutral-500 mt-2", children: "Enter your new password below" })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "password", className: "block text-sm font-medium text-neutral-700 mb-1", children: "New Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "password", type: showPassword ? 'text' : 'password', required: true, value: password, onChange: e => setPassword(e.target.value), placeholder: "Enter your new password", className: "w-full rounded-md border border-neutral-300 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-brand-400", disabled: isLoading, minLength: 6 }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600", disabled: isLoading, children: showPassword ? _jsx(EyeOff, { size: 18 }) : _jsx(Eye, { size: 18 }) })] }), _jsx("p", { className: "text-xs text-neutral-500 mt-1", children: "Must be at least 6 characters" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "confirmPassword", className: "block text-sm font-medium text-neutral-700 mb-1", children: "Confirm New Password" }), _jsx("input", { id: "confirmPassword", type: showPassword ? 'text' : 'password', required: true, value: confirmPassword, onChange: e => setConfirmPassword(e.target.value), placeholder: "Confirm your new password", className: "w-full rounded-md border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400", disabled: isLoading, minLength: 6 })] })] }), _jsx("button", { type: "submit", disabled: isLoading || !password || !confirmPassword, className: "w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-medium py-2 rounded-md transition-colors", children: isLoading ? 'Updating...' : 'Update Password' }), error && _jsx("div", { className: "text-sm text-red-600 text-center", children: error }), message && _jsx("div", { className: "text-sm text-green-600 text-center", children: message })] }) }));
}
