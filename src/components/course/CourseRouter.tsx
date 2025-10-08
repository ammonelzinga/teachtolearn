import { Routes, Route, NavLink, useParams } from 'react-router-dom';
import { CourseAbout } from './CourseAbout';
import { CourseLessons } from './CourseLessons';
import { CourseAssignments } from './CourseAssignments';
import { CourseGrades } from './CourseGrades';
import { InstructorPanel } from './InstructorPanel';

export function CourseRouter() {
  const { courseId } = useParams();
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r border-neutral-200 bg-white/70 backdrop-blur p-4 space-y-4">
        <div className="text-sm font-semibold tracking-wide text-neutral-700">Course</div>
        <nav className="flex flex-col gap-1 text-sm">
          <NavItem to="about" label="About" />
          <NavItem to="lessons" label="Lessons" />
          <NavItem to="assignments" label="Assignments" />
          <NavItem to="grades" label="Grades" />
          <NavItem to="instructor" label="Instructor" />
        </nav>
      </aside>
      <main className="flex-1 p-6">
        <Routes>
          <Route path="about" element={<CourseAbout courseId={courseId!} />} />
          <Route path="lessons" element={<CourseLessons courseId={courseId!} />} />
            <Route path="assignments" element={<CourseAssignments courseId={courseId!} />} />
          <Route path="grades" element={<CourseGrades courseId={courseId!} />} />
          <Route path="instructor" element={<InstructorPanel courseId={courseId!} />} />
          <Route path="*" element={<CourseAbout courseId={courseId!} />} />
        </Routes>
      </main>
    </div>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink to={to} className={({ isActive }) => `px-3 py-1.5 rounded hover:bg-brand-50 transition ${isActive ? 'bg-brand-100 font-medium text-brand-800' : 'text-neutral-700'}`}>{label}</NavLink>
  );
}
