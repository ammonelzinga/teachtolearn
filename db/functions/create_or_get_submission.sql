create or replace function public.create_or_get_submission(
  p_assignment_id uuid
)
returns public.submissions
language plpgsql security definer set search_path = public
as $$
declare
  v_sub public.submissions;
  v_uid uuid := auth.uid();
  v_assignment public.assignments;
begin
  if v_uid is null then raise exception 'Not authenticated'; end if;
  select * into v_assignment from assignments where id = p_assignment_id;
  if not found then raise exception 'Assignment not found'; end if;

  insert into submissions(assignment_id, user_id, status, content)
  values (p_assignment_id, v_uid, 'draft', '{}'::jsonb)
  on conflict (assignment_id, user_id) do nothing;

  select * into v_sub from submissions where assignment_id = p_assignment_id and user_id = v_uid;
  return v_sub;
end;$$;

revoke all on function public.create_or_get_submission(uuid) from public;
grant execute on function public.create_or_get_submission(uuid) to authenticated;
