import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Assignment, Lesson } from '../../domain/types';
import { format } from 'date-fns';

interface Grouped { date: string; lessons: Lesson[]; assignments: Assignment[] }

export function CourseLessons({ courseId }: { courseId: string }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    (async () => {
      const { data: lessonRows } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('lesson_date');
      const { data: assignmentRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
      setLessons((lessonRows||[]) as Lesson[]);
      setAssignments((assignmentRows||[]) as Assignment[]);
    })();
  }, [courseId]);

  const grouped = useMemo(() => {
    const map = new Map<string, Grouped>();
    lessons.forEach(l => {
      if (!map.has(l.lesson_date)) map.set(l.lesson_date, { date: l.lesson_date, lessons: [], assignments: [] });
      map.get(l.lesson_date)!.lessons.push(l);
    });
    assignments.forEach(a => {
      if (!a.due_at) return;
      const date = a.due_at.substring(0,10);
      if (!map.has(date)) map.set(date, { date, lessons: [], assignments: [] });
      map.get(date)!.assignments.push(a);
    });
    return Array.from(map.values()).sort((a,b)=> a.date.localeCompare(b.date));
  }, [lessons, assignments]);

  return (
    <div className="space-y-6">
      {grouped.map(group => (
        <div key={group.date} className="space-y-3">
          <div className="text-sm font-semibold text-neutral-500 tracking-wide">{format(new Date(group.date), 'EEEE, MMM d')}</div>
          <div className="grid gap-3">
            {group.lessons.map(l => <LessonCard key={l.id} lesson={l} />)}
            {group.assignments.map(a => <AssignmentPill key={a.id} assignment={a} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <div className="rounded border border-neutral-200 bg-white p-4">
      <div className="font-medium mb-1">{lesson.title}</div>
      {lesson.content && <div className="prose prose-sm max-w-none text-neutral-700 whitespace-pre-line">{lesson.content}</div>}
    </div>
  );
}

function AssignmentPill({ assignment }: { assignment: Assignment }) {
  return (
    <div className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm flex items-center justify-between">
      <div className="font-medium text-brand-800">{assignment.title}</div>
      {assignment.due_at && <div className="text-xs text-brand-700">Due {new Date(assignment.due_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>}
    </div>
  );
}
