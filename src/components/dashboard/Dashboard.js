import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { useSession } from '../auth/useSession';
import { Plus } from 'lucide-react';
export function Dashboard() {
    const { session } = useSession();
    const [studentCourses, setStudentCourses] = useState([]);
    const [instructorCourses, setInstructorCourses] = useState([]);
    const [joinCode, setJoinCode] = useState('');
    const [creating, setCreating] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [error, setError] = useState(null);
    useEffect(() => {
        if (!session)
            return;
        (async () => {
            const { data, error } = await supabase.from('course_members').select('course_id, role, courses(*)').order('joined_at');
            if (!error && data) {
                const student = [];
                const instructor = [];
                data.forEach(r => {
                    if (r.role === 'student')
                        student.push(r.courses);
                    else
                        instructor.push(r.courses);
                });
                setStudentCourses(student);
                setInstructorCourses(instructor);
            }
        })();
    }, [session]);
    async function handleJoin() {
        setError(null);
        const { data, error } = await supabase.from('courses').select('id').eq('code', joinCode).single();
        if (error || !data) {
            setError('Invalid code');
            return;
        }
        const { error: insertErr } = await supabase.from('course_members').insert({ course_id: data.id, user_id: session.user.id, role: 'student' });
        if (insertErr)
            setError(insertErr.message);
        else
            setJoinCode('');
    }
    async function handleCreateCourse() {
        if (!newTitle)
            return;
        setError(null);
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        const { data, error } = await supabase.rpc('create_course', { p_title: newTitle, p_code: code });
        if (error || !data) {
            setError(error?.message || 'Create failed');
            return;
        }
        setCreating(false);
        setNewTitle('');
        setInstructorCourses(c => [...c, data]);
    }
    return (_jsxs("div", { className: "p-6 space-y-10 max-w-7xl mx-auto", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-semibold", children: "Dashboard" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("div", { className: "flex gap-2", children: [_jsx("input", { value: joinCode, onChange: e => setJoinCode(e.target.value.toUpperCase()), placeholder: "Join code", className: "px-3 py-1.5 rounded border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-400" }), _jsx("button", { onClick: handleJoin, className: "bg-neutral-800 text-white px-4 py-1.5 rounded hover:bg-neutral-700", children: "Join" })] }), _jsxs("button", { onClick: () => setCreating(true), className: "flex items-center gap-1 bg-brand-600 text-white px-4 py-1.5 rounded hover:bg-brand-500", children: [_jsx(Plus, { size: 16 }), " New Course"] })] })] }), error && _jsx("div", { className: "text-sm text-red-600", children: error }), _jsxs("section", { className: "grid md:grid-cols-2 gap-8", children: [_jsxs("div", { children: [_jsx("h2", { className: "font-medium mb-3 text-neutral-700", children: "Teaching" }), _jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4", children: instructorCourses.map(c => _jsx(CourseCard, { course: c }, c.id)) })] }), _jsxs("div", { children: [_jsx("h2", { className: "font-medium mb-3 text-neutral-700", children: "Enrolled" }), _jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4", children: studentCourses.map(c => _jsx(CourseCard, { course: c }, c.id)) })] })] }), creating && (_jsx("div", { className: "fixed inset-0 bg-black/30 flex items-center justify-center p-4", children: _jsxs("div", { className: "bg-white w-full max-w-md rounded-lg p-6 space-y-4", children: [_jsx("h3", { className: "font-semibold text-lg", children: "Create Course" }), _jsx("input", { value: newTitle, onChange: e => setNewTitle(e.target.value), placeholder: "Course title", className: "w-full px-3 py-2 rounded border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-400" }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { onClick: () => setCreating(false), className: "px-4 py-1.5 rounded border border-neutral-300", children: "Cancel" }), _jsx("button", { onClick: handleCreateCourse, className: "px-4 py-1.5 rounded bg-brand-600 text-white", children: "Create" })] })] }) }))] }));
}
function CourseCard({ course }) {
    return (_jsxs(Link, { to: `/course/${course.id}`, className: "group block rounded-lg border border-neutral-200 bg-white hover:shadow-sm transition p-4", children: [_jsx("div", { className: "font-medium mb-1 group-hover:text-brand-600", children: course.title }), _jsxs("div", { className: "text-xs text-neutral-500", children: ["Code: ", course.code] })] }));
}
