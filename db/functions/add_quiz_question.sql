-- Adds a quiz question to an assignment (must be of type quiz) and returns the row
create or replace function public.add_quiz_question(
  p_assignment_id uuid,
  p_type text,
  p_prompt text,
  p_options jsonb default null,
  p_answer jsonb default null
)
returns public.quiz_questions
language plpgsql security definer set search_path = public
as $$
declare
  v_question public.quiz_questions;
  v_uid uuid := auth.uid();
  v_assignment public.assignments;
  v_position int;
  v_course uuid;
  v_role text;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_assignment from assignments where id = p_assignment_id;
  if not found then raise exception 'Assignment not found'; end if;
  if v_assignment.type <> 'quiz' then raise exception 'Assignment not a quiz'; end if;

  v_course := v_assignment.course_id;
  select role into v_role from course_members where course_id = v_course and user_id = v_uid;
  if v_role is null or v_role <> 'instructor' then
    raise exception 'Not an instructor';
  end if;

  select coalesce(max(position),0)+1 into v_position from quiz_questions where assignment_id = p_assignment_id;

  insert into quiz_questions(assignment_id, position, type, prompt, options, answer)
  values (p_assignment_id, v_position, p_type::question_type, p_prompt, p_options, p_answer)
  returning * into v_question;
  return v_question;
end;
$$;

revoke all on function public.add_quiz_question(uuid,text,text,jsonb,jsonb) from public;
grant execute on function public.add_quiz_question(uuid,text,text,jsonb,jsonb) to authenticated;
