create or replace function public.submit_quiz_answers(
  p_assignment_id uuid,
  p_answers jsonb
)
returns public.submissions
language plpgsql security definer set search_path = public
as $$
declare
  v_sub public.submissions;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  update submissions
    set content = p_answers, status = 'submitted', submitted_at = now()
  where assignment_id = p_assignment_id and user_id = v_uid
  returning * into v_sub;
  if not found then raise exception 'Submission not found'; end if;
  return v_sub;
end;$$;

revoke all on function public.submit_quiz_answers(uuid,jsonb) from public;
grant execute on function public.submit_quiz_answers(uuid,jsonb) to authenticated;
