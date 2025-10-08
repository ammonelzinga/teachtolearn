-- Creates an assignment (including quiz or AI teach types) and returns the row
create or replace function public.create_assignment(
  p_course_id uuid,
  p_title text,
  p_type text,
  p_description text default null,
  p_due_at timestamptz default null,
  p_max_points int default 100,
  p_settings jsonb default '{}'
)
returns public.assignments
language plpgsql security definer set search_path = public
as $$
declare
  v_assignment public.assignments;
  v_uid uuid := auth.uid();
  v_role text;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- ensure profile exists
  insert into profiles(id, default_role)
  values (v_uid, 'instructor')
  on conflict (id) do nothing;

  -- ensure instructor membership
  select role into v_role from course_members where course_id = p_course_id and user_id = v_uid;
  if v_role is null or v_role <> 'instructor' then
    raise exception 'Not an instructor in course';
  end if;

  insert into assignments(course_id, title, type, description, due_at, max_points, settings, created_by)
  values (p_course_id, p_title, p_type::assignment_type, p_description, p_due_at, coalesce(p_max_points,100), coalesce(p_settings,'{}'::jsonb), v_uid)
  returning * into v_assignment;
  return v_assignment;
end;
$$;

revoke all on function public.create_assignment(uuid,text,text,text,timestamptz,int,jsonb) from public;
grant execute on function public.create_assignment(uuid,text,text,text,timestamptz,int,jsonb) to authenticated;
