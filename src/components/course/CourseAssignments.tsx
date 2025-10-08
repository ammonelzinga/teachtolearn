import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Assignment, Submission } from '../../domain/types';

interface Buckets { past: Assignment[]; overdue: Assignment[]; upcoming: Assignment[] }

export function CourseAssignments({ courseId }: { courseId: string }) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    (async () => {
      const { data: aRows } = await supabase.from('assignments').select('*').eq('course_id', courseId).order('due_at');
      setAssignments((aRows||[]) as Assignment[]);
      const { data: sRows } = await supabase.from('submissions').select('*');
      setSubmissions((sRows||[]) as Submission[]);
    })();
  }, [courseId]);

  const buckets: Buckets = useMemo(() => {
    const now = Date.now();
    const subsByAssign = new Map<string, Submission>();
    submissions.forEach(s => subsByAssign.set(s.assignment_id, s));
    const past: Assignment[] = []; const overdue: Assignment[] = []; const upcoming: Assignment[] = [];
    assignments.forEach(a => {
      const due = a.due_at ? new Date(a.due_at).getTime() : null;
      const sub = subsByAssign.get(a.id);
      if (sub && sub.status !== 'draft') past.push(a);
      else if (due && due < now) overdue.push(a); else upcoming.push(a);
    });
    return { past, overdue, upcoming };
  }, [assignments, submissions]);

  return (
    <div className="space-y-8 max-w-3xl">
      <AccordionSection title="Past" defaultOpen={false} items={buckets.past} variant="past" />
      <AccordionSection title="Overdue" defaultOpen={true} items={buckets.overdue} variant="overdue" />
      <AccordionSection title="Upcoming" defaultOpen={true} items={buckets.upcoming} variant="upcoming" />
    </div>
  );
}

function AccordionSection({ title, defaultOpen, items, variant }: { title: string; defaultOpen: boolean; items: Assignment[]; variant: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-neutral-200 rounded-lg bg-white overflow-hidden">
      <button onClick={()=>setOpen(o=>!o)} className="w-full flex items-center justify-between px-4 py-2 text-left font-medium bg-neutral-50 hover:bg-neutral-100">
        <span>{title} ({items.length})</span>
        <span className="text-xs text-neutral-500">{open? 'Hide':'Show'}</span>
      </button>
      {open && (
        <div className="divide-y">
          {items.map(a => <AssignmentRow key={a.id} assignment={a} variant={variant} />)}
          {items.length === 0 && <div className="text-sm text-neutral-500 px-4 py-3">No {title.toLowerCase()} assignments</div>}
        </div>
      )}
    </div>
  );
}

function AssignmentRow({ assignment, variant }: { assignment: Assignment; variant: string }) {
  return (
    <div className="px-4 py-3 flex items-center justify-between text-sm">
      <div>
        <div className="font-medium">{assignment.title}</div>
        {assignment.due_at && <div className="text-xs text-neutral-500">Due {new Date(assignment.due_at).toLocaleString()}</div>}
      </div>
      <div className="text-xs uppercase tracking-wide font-semibold rounded px-2 py-1 bg-neutral-100 text-neutral-600">{variant}</div>
    </div>
  );
}
