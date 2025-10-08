-- create_course.sql
-- Creates a course and adds the creator as instructor in a single SECURITY DEFINER transaction.
create or replace function public.create_course(p_title text, p_code text)
returns public.courses as $$
declare
  new_course public.courses%rowtype;
begin
  -- ensure a profile row exists for the current user to satisfy FK on courses.created_by
  insert into public.profiles(id)
    values (auth.uid())
    on conflict (id) do nothing;

  insert into public.courses(title, code, created_by)
    values (p_title, p_code, auth.uid())
    returning * into new_course;

  -- ensure creator membership as instructor
  insert into public.course_members(course_id, user_id, role)
    values (new_course.id, auth.uid(), 'instructor')
    on conflict do nothing;

  return new_course;
end;
$$ language plpgsql security definer;

grant execute on function public.create_course(text, text) to authenticated;