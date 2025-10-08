-- add_instructor.sql
-- SECURITY DEFINER function to allow course creators or existing instructors to add another instructor
create or replace function public.add_instructor_to_course(p_course_id uuid, p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  -- ensure the course exists
  if not exists (select 1 from public.courses where id = p_course_id) then
    raise exception 'course not found';
  end if;

  -- allow if caller is course creator
  if exists (select 1 from public.courses c where c.id = p_course_id and c.created_by = auth.uid()) then
    insert into public.course_members(course_id, user_id, role) values (p_course_id, p_user_id, 'instructor') on conflict do nothing;
    return;
  end if;

  -- or allow if caller is already an instructor
  if exists (select 1 from public.course_members m where m.course_id = p_course_id and m.user_id = auth.uid() and m.role = 'instructor') then
    insert into public.course_members(course_id, user_id, role) values (p_course_id, p_user_id, 'instructor') on conflict do nothing;
    return;
  end if;

  raise exception 'permission denied';
end$$;

-- grant execute to authenticated role (for supabase use)
grant execute on function public.add_instructor_to_course(uuid, uuid) to authenticated;
