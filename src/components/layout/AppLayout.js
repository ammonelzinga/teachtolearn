import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet } from 'react-router-dom';
import { UserMenu } from '../user/UserMenu';
export function AppLayout() {
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-neutral-50", children: [_jsxs("header", { className: "h-14 px-4 flex items-center justify-between border-b border-neutral-200 bg-white/80 backdrop-blur", children: [_jsx("div", { className: "font-semibold tracking-tight text-neutral-800", children: "TeachToLearn" }), _jsx("div", { className: "flex items-center gap-4", children: _jsx(UserMenu, {}) })] }), _jsx("main", { className: "flex-1 min-h-0", children: _jsx(Outlet, {}) })] }));
}
