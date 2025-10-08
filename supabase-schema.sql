-- Supabase Schema for TeachToLearn
-- Run these in the SQL editor after creating the project.
-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ENUM types
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('student','instructor');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'assignment_type') THEN
    CREATE TYPE assignment_type AS ENUM ('standard','quiz','teach_ai');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'question_type') THEN
    CREATE TYPE question_type AS ENUM ('mcq','true_false','fill_blank','free_response');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'submission_status') THEN
    CREATE TYPE submission_status AS ENUM ('draft','submitted','graded');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'generation_type') THEN
    CREATE TYPE generation_type AS ENUM ('lesson','quiz','assignment');
  END IF;
END$$;

-- Profiles table (mirrors auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  avatar_url text,
  default_role user_role default 'student',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p
    WHERE p.polname = 'Profiles are viewable by self' AND p.polrelid = 'public.profiles'::regclass
  ) THEN
    CREATE POLICY "Profiles are viewable by self" ON public.profiles
      FOR SELECT USING ( auth.uid() = id );
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p
    WHERE p.polname = 'Profiles can update self' AND p.polrelid = 'public.profiles'::regclass
  ) THEN
    CREATE POLICY "Profiles can update self" ON public.profiles
      FOR UPDATE USING ( auth.uid() = id );
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p
    WHERE p.polname = 'Insert own profile' AND p.polrelid = 'public.profiles'::regclass
  ) THEN
    CREATE POLICY "Insert own profile" ON public.profiles
      FOR INSERT WITH CHECK ( auth.uid() = id );
  END IF;
END$$;

-- Courses
create table if not exists public.courses (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  code text not null unique,
  description text,
  section text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.courses enable row level security;

-- Course Memberships
create table if not exists public.course_members (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role user_role not null,
  joined_at timestamptz default now(),
  unique(course_id,user_id)
);

alter table public.course_members enable row level security;
create policy "Members can see membership" on public.course_members
  for select using (
    user_id = auth.uid()
  );

create policy "Join as student" on public.course_members for insert with check (
  auth.uid() = user_id and role = 'student'
);

-- Note: instructor additions should be done via server-side functions or the dashboard
-- to avoid RLS recursion and keep client permissions simple.

-- Now that course_members exists, create policies on courses that reference it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p WHERE p.polname = 'Course readable to members' AND p.polrelid = 'public.courses'::regclass
  ) THEN
    CREATE POLICY "Course readable to members" ON public.courses
      FOR SELECT USING ( exists (
        select 1 from public.course_members m where m.course_id = courses.id and m.user_id = auth.uid()
      ));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p WHERE p.polname = 'Instructor can insert course' AND p.polrelid = 'public.courses'::regclass
  ) THEN
    CREATE POLICY "Instructor can insert course" ON public.courses
      FOR INSERT WITH CHECK ( auth.uid() = created_by );
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy p WHERE p.polname = 'Instructor can update course' AND p.polrelid = 'public.courses'::regclass
  ) THEN
    CREATE POLICY "Instructor can update course" ON public.courses
      FOR UPDATE USING (
        exists (select 1 from public.course_members m where m.course_id = courses.id and m.user_id = auth.uid() and m.role = 'instructor')
      );
  END IF;
END$$;

-- Lessons
create table if not exists public.lessons (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_date date not null,
  title text not null,
  -- Using text instead of markdown extension for portability. Store markdown content here.
  content text,
  attachments jsonb default '[]'::jsonb, -- [{type:"image|video|file", url:"...", name:"..."}]
  created_by uuid not null references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.lessons enable row level security;
create policy "Lesson readable to members" on public.lessons for select using (
  exists (select 1 from public.course_members m where m.course_id = lessons.course_id and m.user_id = auth.uid())
);
create policy "Instructor create lesson" on public.lessons for insert with check (
  exists (select 1 from public.course_members m where m.course_id = lessons.course_id and m.user_id = auth.uid() and m.role = 'instructor')
);
create policy "Instructor update lesson" on public.lessons for update using (
  exists (select 1 from public.course_members m where m.course_id = lessons.course_id and m.user_id = auth.uid() and m.role = 'instructor')
);

-- Assignments & Quizzes
create table if not exists public.assignments (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  description text,
  type assignment_type not null default 'standard',
  due_at timestamptz,
  max_points int default 100,
  settings jsonb default '{}'::jsonb, -- e.g. {shuffle: true, aiPersona:"grade below"}
  created_by uuid not null references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.assignments enable row level security;
create policy "Assignment readable to members" on public.assignments for select using (
  exists (select 1 from public.course_members m where m.course_id = assignments.course_id and m.user_id = auth.uid())
);
create policy "Instructor manage assignment" on public.assignments for all using (
  exists (select 1 from public.course_members m where m.course_id = assignments.course_id and m.user_id = auth.uid() and m.role = 'instructor')
) with check (
  exists (select 1 from public.course_members m where m.course_id = assignments.course_id and m.user_id = auth.uid() and m.role = 'instructor')
);

-- Quiz Questions
create table if not exists public.quiz_questions (
  id uuid primary key default uuid_generate_v4(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  position int not null,
  type question_type not null,
  prompt text not null,
  options jsonb, -- for mcq {choices:["A","B"], allowMultiple:false}
  answer jsonb,  -- canonical answer (vary by type)
  created_at timestamptz default now(),
  unique(assignment_id, position)
);

alter table public.quiz_questions enable row level security;
create policy "Questions readable to members" on public.quiz_questions for select using (
  exists (
    select 1 from public.assignments a join public.course_members m on a.course_id = m.course_id
    where a.id = quiz_questions.assignment_id and m.user_id = auth.uid()
  )
);
create policy "Instructor manage questions" on public.quiz_questions for all using (
  exists (
    select 1 from public.assignments a join public.course_members m on a.course_id = m.course_id
    where a.id = quiz_questions.assignment_id and m.user_id = auth.uid() and m.role = 'instructor'
  )
) with check (
  exists (
    select 1 from public.assignments a join public.course_members m on a.course_id = m.course_id
    where a.id = quiz_questions.assignment_id and m.user_id = auth.uid() and m.role = 'instructor'
  )
);

-- Submissions
create table if not exists public.submissions (
  id uuid primary key default uuid_generate_v4(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  submitted_at timestamptz,
  status submission_status not null default 'draft',
  content jsonb default '{}'::jsonb, -- answers keyed by question id or structured payload
  grade numeric,
  feedback text,
  ai_variant jsonb, -- history of AI tutoring/"teach AI" interaction
  created_at timestamptz default now(),
  unique(assignment_id, user_id)
);

alter table public.submissions enable row level security;
create policy "Own submission access" on public.submissions for select using ( user_id = auth.uid() );
create policy "Submit own work" on public.submissions for insert with check ( user_id = auth.uid() );
create policy "Update own until submitted" on public.submissions for update using (
  user_id = auth.uid() and status in ('draft')
);
create policy "Instructor grade access" on public.submissions for select using (
  exists (
    select 1 from public.assignments a join public.course_members m on a.course_id = m.course_id
    where a.id = submissions.assignment_id and m.user_id = auth.uid() and m.role = 'instructor'
  )
);
create policy "Instructor grade update" on public.submissions for update using (
  exists (
    select 1 from public.assignments a join public.course_members m on a.course_id = m.course_id
    where a.id = submissions.assignment_id and m.user_id = auth.uid() and m.role = 'instructor'
  )
);

-- AI Generations (history of content created via OpenAI)
create table if not exists public.ai_generations (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid references public.courses(id) on delete cascade,
  type generation_type not null,
  topic text not null,
  prompt text,
  result jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.ai_generations enable row level security;
create policy "Instructor view generations" on public.ai_generations for select using (
  exists (select 1 from public.course_members m where m.course_id = ai_generations.course_id and m.user_id = auth.uid() and m.role = 'instructor')
);
create policy "Instructor create generations" on public.ai_generations for insert with check (
  exists (select 1 from public.course_members m where m.course_id = ai_generations.course_id and m.user_id = auth.uid() and m.role = 'instructor')
);

-- Helpful indexes
create index if not exists idx_lessons_course_date on public.lessons(course_id, lesson_date);
create index if not exists idx_assignments_course_due on public.assignments(course_id, due_at);
create index if not exists idx_submissions_assignment on public.submissions(assignment_id);
create index if not exists idx_course_members_user on public.course_members(user_id);

-- Storage buckets (execute in Storage policies):
-- Create buckets: lessons, submissions
-- For each bucket set public = false and add RLS policies mapping to course membership.
-- Example storage policy (run via dashboard):
-- (Adjust path patterns to your structure like courseId/lessonId/filename)

-- NOTE: Replace `content markdown` with `content text` if markdown PG extension unavailable.
