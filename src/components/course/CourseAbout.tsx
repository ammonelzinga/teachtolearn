import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Course } from '../../domain/types';

export function CourseAbout({ courseId }: { courseId: string }) {
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('courses').select('*').eq('id', courseId).single();
      if (data) setCourse(data as Course);
    })();
  }, [courseId]);

  if (!course) return <div>Loading...</div>;
  return (
    <div className="space-y-4 max-w-3xl">
      <h1 className="text-2xl font-semibold">{course.title}</h1>
      {course.description && <p className="text-neutral-700 leading-relaxed whitespace-pre-line">{course.description}</p>}
      <div className="text-sm text-neutral-500">Course code: {course.code}</div>
    </div>
  );
}
