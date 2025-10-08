-- auto_profile.sql
-- Creates a profile automatically when a new user is added to auth.users
-- Run with: execute in Supabase SQL editor after initial schema

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles(id, full_name)
    values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
    on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Ensure trigger exists
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

grant execute on function public.handle_new_user() to authenticated;