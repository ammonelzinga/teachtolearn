import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { format } from 'date-fns';
export function CourseLessons({ courseId }) {
    const [lessons, setLessons] = useState([]);
    const [assignments, setAssignments] = useState([]);
    useEffect(() => {
        (async () => {
            const { data: lessonRows } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('lesson_date');
            const { data: assignmentRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
            setLessons((lessonRows || []));
            setAssignments((assignmentRows || []));
        })();
    }, [courseId]);
    const grouped = useMemo(() => {
        const map = new Map();
        lessons.forEach(l => {
            if (!map.has(l.lesson_date))
                map.set(l.lesson_date, { date: l.lesson_date, lessons: [], assignments: [] });
            map.get(l.lesson_date).lessons.push(l);
        });
        assignments.forEach(a => {
            if (!a.due_at)
                return;
            const date = a.due_at.substring(0, 10);
            if (!map.has(date))
                map.set(date, { date, lessons: [], assignments: [] });
            map.get(date).assignments.push(a);
        });
        return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
    }, [lessons, assignments]);
    return (_jsx("div", { className: "space-y-6", children: grouped.map(group => (_jsxs("div", { className: "space-y-3", children: [_jsx("div", { className: "text-sm font-semibold text-neutral-500 tracking-wide", children: format(new Date(group.date), 'EEEE, MMM d') }), _jsxs("div", { className: "grid gap-3", children: [group.lessons.map(l => _jsx(LessonCard, { lesson: l }, l.id)), group.assignments.map(a => _jsx(AssignmentPill, { assignment: a }, a.id))] })] }, group.date))) }));
}
function LessonCard({ lesson }) {
    return (_jsxs("div", { className: "rounded border border-neutral-200 bg-white p-4", children: [_jsx("div", { className: "font-medium mb-1", children: lesson.title }), lesson.content && _jsx("div", { className: "prose prose-sm max-w-none text-neutral-700 whitespace-pre-line", children: lesson.content })] }));
}
function AssignmentPill({ assignment }) {
    return (_jsxs("div", { className: "rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm flex items-center justify-between", children: [_jsx("div", { className: "font-medium text-brand-800", children: assignment.title }), assignment.due_at && _jsxs("div", { className: "text-xs text-brand-700", children: ["Due ", new Date(assignment.due_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })] })] }));
}
