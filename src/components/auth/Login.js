import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Navigate } from 'react-router-dom';
import { useSession } from './useSession';
import { Eye, EyeOff } from 'lucide-react';
export function Login() {
    const { session, loading } = useSession();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    if (!loading && session)
        return _jsx(Navigate, { to: "/", replace: true });
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setMessage(null);
        setIsLoading(true);
        try {
            if (isForgotPassword) {
                // Password reset flow
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/reset-password`
                });
                if (error) {
                    setError(error.message);
                }
                else {
                    setMessage('Check your email for a password reset link.');
                }
            }
            else if (isSignUp) {
                // Sign up flow
                if (password !== confirmPassword) {
                    setError('Passwords do not match');
                    return;
                }
                if (password.length < 6) {
                    setError('Password must be at least 6 characters');
                    return;
                }
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: window.location.origin
                    }
                });
                if (error) {
                    setError(error.message);
                }
                else if (data.user && !data.session) {
                    setMessage('Check your email for a confirmation link to complete sign up.');
                }
            }
            else {
                // Sign in flow
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
                if (error) {
                    setError(error.message);
                }
            }
        }
        catch (err) {
            setError(err.message || 'An unexpected error occurred');
        }
        finally {
            setIsLoading(false);
        }
    }
    function resetForm() {
        setError(null);
        setMessage(null);
        setPassword('');
        setConfirmPassword('');
    }
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white p-4", children: _jsxs("form", { onSubmit: handleSubmit, className: "w-full max-w-md bg-white/70 backdrop-blur shadow-sm rounded-lg p-8 space-y-6 border border-neutral-200", children: [_jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-2xl font-semibold text-neutral-800", children: "TeachToLearn" }), _jsx("p", { className: "text-sm text-neutral-500 mt-2", children: isForgotPassword ? 'Reset your password' : (isSignUp ? 'Create your account' : 'Sign in to your account') })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "email", className: "block text-sm font-medium text-neutral-700 mb-1", children: "Email" }), _jsx("input", { id: "email", type: "email", required: true, value: email, onChange: e => setEmail(e.target.value), placeholder: "you@example.com", className: "w-full rounded-md border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400", disabled: isLoading })] }), !isForgotPassword && (_jsxs("div", { children: [_jsx("label", { htmlFor: "password", className: "block text-sm font-medium text-neutral-700 mb-1", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "password", type: showPassword ? 'text' : 'password', required: true, value: password, onChange: e => setPassword(e.target.value), placeholder: "Enter your password", className: "w-full rounded-md border border-neutral-300 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-brand-400", disabled: isLoading, minLength: 6 }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600", disabled: isLoading, children: showPassword ? _jsx(EyeOff, { size: 18 }) : _jsx(Eye, { size: 18 }) })] }), isSignUp && (_jsx("p", { className: "text-xs text-neutral-500 mt-1", children: "Must be at least 6 characters" }))] })), isSignUp && !isForgotPassword && (_jsxs("div", { children: [_jsx("label", { htmlFor: "confirmPassword", className: "block text-sm font-medium text-neutral-700 mb-1", children: "Confirm Password" }), _jsx("input", { id: "confirmPassword", type: showPassword ? 'text' : 'password', required: true, value: confirmPassword, onChange: e => setConfirmPassword(e.target.value), placeholder: "Confirm your password", className: "w-full rounded-md border border-neutral-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400", disabled: isLoading, minLength: 6 })] }))] }), _jsx("button", { type: "submit", disabled: isLoading || !email || (!isForgotPassword && (!password || (isSignUp && !confirmPassword))), className: "w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-medium py-2 rounded-md transition-colors", children: isLoading ? 'Loading...' : (isForgotPassword ? 'Send Reset Link' : (isSignUp ? 'Create Account' : 'Sign In')) }), _jsxs("div", { className: "space-y-2", children: [!isForgotPassword && (_jsx("div", { className: "text-center", children: _jsx("button", { type: "button", onClick: () => {
                                    setIsSignUp(!isSignUp);
                                    resetForm();
                                }, className: "text-sm text-brand-600 hover:text-brand-500 transition-colors", disabled: isLoading, children: isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up' }) })), _jsx("div", { className: "text-center", children: _jsx("button", { type: "button", onClick: () => {
                                    setIsForgotPassword(!isForgotPassword);
                                    resetForm();
                                }, className: "text-sm text-neutral-600 hover:text-neutral-500 transition-colors", disabled: isLoading, children: isForgotPassword ? 'Back to sign in' : 'Forgot your password?' }) })] }), error && _jsx("div", { className: "text-sm text-red-600 text-center", children: error }), message && _jsx("div", { className: "text-sm text-green-600 text-center", children: message })] }) }));
}
