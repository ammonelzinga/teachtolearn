import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Course } from '../../domain/types';
import { Link } from 'react-router-dom';
import { useSession } from '../auth/useSession';
import { Plus } from 'lucide-react';

interface MembershipRow { course_id: string; role: 'student' | 'instructor'; courses: Course; }

export function Dashboard() {
  const { session } = useSession();
  const [studentCourses, setStudentCourses] = useState<Course[]>([]);
  const [instructorCourses, setInstructorCourses] = useState<Course[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const { data, error } = await supabase.from('course_members').select('course_id, role, courses(*)').order('joined_at');
      if (!error && data) {
        const student: Course[] = [];
        const instructor: Course[] = [];
        (data as any as MembershipRow[]).forEach(r => {
          if (r.role === 'student') student.push(r.courses);
          else instructor.push(r.courses);
        });
        setStudentCourses(student);
        setInstructorCourses(instructor);
      }
    })();
  }, [session]);

  async function handleJoin() {
    setError(null);
    const { data, error } = await supabase.from('courses').select('id').eq('code', joinCode).single();
    if (error || !data) { setError('Invalid code'); return; }
    const { error: insertErr } = await supabase.from('course_members').insert({ course_id: data.id, user_id: session!.user.id, role: 'student' });
    if (insertErr) setError(insertErr.message); else setJoinCode('');
  }

  async function handleCreateCourse() {
    if (!newTitle) return;
    setError(null);
    const code = Math.random().toString(36).substring(2,8).toUpperCase();
    const { data, error } = await supabase.rpc('create_course', { p_title: newTitle, p_code: code });
    if (error || !data) { setError(error?.message || 'Create failed'); return; }
    setCreating(false); setNewTitle('');
    setInstructorCourses(c => [...c, data as any]);
  }

  return (
    <div className="p-6 space-y-10 max-w-7xl mx-auto">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <input value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="Join code" className="px-3 py-1.5 rounded border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-400" />
            <button onClick={handleJoin} className="bg-neutral-800 text-white px-4 py-1.5 rounded hover:bg-neutral-700">Join</button>
          </div>
          <button onClick={()=>setCreating(true)} className="flex items-center gap-1 bg-brand-600 text-white px-4 py-1.5 rounded hover:bg-brand-500"><Plus size={16}/> New Course</button>
        </div>
      </header>
      {error && <div className="text-sm text-red-600">{error}</div>}

      <section className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-medium mb-3 text-neutral-700">Teaching</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {instructorCourses.map(c=> <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
        <div>
          <h2 className="font-medium mb-3 text-neutral-700">Enrolled</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {studentCourses.map(c=> <CourseCard key={c.id} course={c} />)}
            </div>
        </div>
      </section>

      {creating && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-lg">Create Course</h3>
            <input value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Course title" className="w-full px-3 py-2 rounded border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-brand-400" />
            <div className="flex justify-end gap-2">
              <button onClick={()=>setCreating(false)} className="px-4 py-1.5 rounded border border-neutral-300">Cancel</button>
              <button onClick={handleCreateCourse} className="px-4 py-1.5 rounded bg-brand-600 text-white">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Link to={`/course/${course.id}`} className="group block rounded-lg border border-neutral-200 bg-white hover:shadow-sm transition p-4">
      <div className="font-medium mb-1 group-hover:text-brand-600">{course.title}</div>
      <div className="text-xs text-neutral-500">Code: {course.code}</div>
    </Link>
  );
}
