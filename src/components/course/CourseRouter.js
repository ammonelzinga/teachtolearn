import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, NavLink, useParams } from 'react-router-dom';
import { CourseAbout } from './CourseAbout';
import { CourseLessons } from './CourseLessons';
import { CourseAssignments } from './CourseAssignments';
import { CourseGrades } from './CourseGrades';
import { InstructorPanel } from './InstructorPanel';
export function CourseRouter() {
    const { courseId } = useParams();
    return (_jsxs("div", { className: "flex min-h-screen", children: [_jsxs("aside", { className: "w-56 border-r border-neutral-200 bg-white/70 backdrop-blur p-4 space-y-4", children: [_jsx("div", { className: "text-sm font-semibold tracking-wide text-neutral-700", children: "Course" }), _jsxs("nav", { className: "flex flex-col gap-1 text-sm", children: [_jsx(NavItem, { to: "about", label: "About" }), _jsx(NavItem, { to: "lessons", label: "Lessons" }), _jsx(NavItem, { to: "assignments", label: "Assignments" }), _jsx(NavItem, { to: "grades", label: "Grades" }), _jsx(NavItem, { to: "instructor", label: "Instructor" })] })] }), _jsx("main", { className: "flex-1 p-6", children: _jsxs(Routes, { children: [_jsx(Route, { path: "about", element: _jsx(CourseAbout, { courseId: courseId }) }), _jsx(Route, { path: "lessons", element: _jsx(CourseLessons, { courseId: courseId }) }), _jsx(Route, { path: "assignments", element: _jsx(CourseAssignments, { courseId: courseId }) }), _jsx(Route, { path: "grades", element: _jsx(CourseGrades, { courseId: courseId }) }), _jsx(Route, { path: "instructor", element: _jsx(InstructorPanel, { courseId: courseId }) }), _jsx(Route, { path: "*", element: _jsx(CourseAbout, { courseId: courseId }) })] }) })] }));
}
function NavItem({ to, label }) {
    return (_jsx(NavLink, { to: to, className: ({ isActive }) => `px-3 py-1.5 rounded hover:bg-brand-50 transition ${isActive ? 'bg-brand-100 font-medium text-brand-800' : 'text-neutral-700'}`, children: label }));
}
