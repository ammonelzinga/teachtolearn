import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
export function CourseAssignments({ courseId }) {
    const [assignments, setAssignments] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    useEffect(() => {
        (async () => {
            const { data: aRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
            setAssignments((aRows || []));
            const { data: sRows } = await supabase.from('submissions').select('*');
            setSubmissions((sRows || []));
        })();
    }, [courseId]);
    const buckets = useMemo(() => {
        const now = Date.now();
        const subsByAssign = new Map();
        submissions.forEach(s => subsByAssign.set(s.assignment_id, s));
        const past = [];
        const overdue = [];
        const upcoming = [];
        assignments.forEach(a => {
            const due = a.due_at ? new Date(a.due_at).getTime() : null;
            const sub = subsByAssign.get(a.id);
            if (sub && sub.status !== 'draft')
                past.push(a);
            else if (due && due < now)
                overdue.push(a);
            else
                upcoming.push(a);
        });
        return { past, overdue, upcoming };
    }, [assignments, submissions]);
    return (_jsxs("div", { className: "space-y-8 max-w-3xl", children: [_jsx(AccordionSection, { title: "Past", defaultOpen: false, items: buckets.past, variant: "past" }), _jsx(AccordionSection, { title: "Overdue", defaultOpen: true, items: buckets.overdue, variant: "overdue" }), _jsx(AccordionSection, { title: "Upcoming", defaultOpen: true, items: buckets.upcoming, variant: "upcoming" })] }));
}
function AccordionSection({ title, defaultOpen, items, variant }) {
    const [open, setOpen] = useState(defaultOpen);
    return (_jsxs("div", { className: "border border-neutral-200 rounded-lg bg-white overflow-hidden", children: [_jsxs("button", { onClick: () => setOpen(o => !o), className: "w-full flex items-center justify-between px-4 py-2 text-left font-medium bg-neutral-50 hover:bg-neutral-100", children: [_jsxs("span", { children: [title, " (", items.length, ")"] }), _jsx("span", { className: "text-xs text-neutral-500", children: open ? 'Hide' : 'Show' })] }), open && (_jsxs("div", { className: "divide-y", children: [items.map(a => _jsx(AssignmentRow, { assignment: a, variant: variant }, a.id)), items.length === 0 && _jsxs("div", { className: "text-sm text-neutral-500 px-4 py-3", children: ["No ", title.toLowerCase(), " assignments"] })] }))] }));
}
function AssignmentRow({ assignment, variant }) {
    return (_jsxs("div", { className: "px-4 py-3 flex items-center justify-between text-sm", children: [_jsxs("div", { children: [_jsx("div", { className: "font-medium", children: assignment.title }), assignment.due_at && _jsxs("div", { className: "text-xs text-neutral-500", children: ["Due ", new Date(assignment.due_at).toLocaleString()] })] }), _jsx("div", { className: "text-xs uppercase tracking-wide font-semibold rounded px-2 py-1 bg-neutral-100 text-neutral-600", children: variant })] }));
}
