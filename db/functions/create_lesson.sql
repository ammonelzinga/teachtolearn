-- create_lesson.sql
-- SECURITY DEFINER function to create a lesson with created_by=auth.uid() after validating instructor membership.
create or replace function public.create_lesson(
  p_course_id uuid,
  p_title text,
  p_lesson_date date,
  p_content text default ''
) returns public.lessons as $$
declare
  new_lesson public.lessons%rowtype;
begin
  -- ensure profile exists (defensive)
  insert into public.profiles(id) values (auth.uid()) on conflict (id) do nothing;

  -- membership/instructor check
  if not exists (
    select 1 from public.course_members m
    where m.course_id = p_course_id and m.user_id = auth.uid() and m.role = 'instructor'
  ) then
    raise exception 'permission denied: not an instructor in this course';
  end if;

  insert into public.lessons(course_id, title, lesson_date, content, created_by)
    values (p_course_id, p_title, p_lesson_date, p_content, auth.uid())
    returning * into new_lesson;

  return new_lesson;
end;
$$ language plpgsql security definer;

grant execute on function public.create_lesson(uuid, text, date, text) to authenticated;