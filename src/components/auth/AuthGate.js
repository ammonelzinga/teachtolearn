import { jsx as _jsx } from "react/jsx-runtime";
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useSession } from './useSession';
export function AuthGate() {
    const { session, loading } = useSession();
    const loc = useLocation();
    if (loading)
        return _jsx("div", { className: "p-6 text-neutral-500", children: "Loading..." });
    if (!session)
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: loc } });
    return _jsx(Outlet, {});
}
