# TeachToLearn

A minimal classroom management web app (inspired by Google Classroom / Canvas) built with React + TypeScript, Vite, TailwindCSS, Supabase, and OpenAI (stubs). It supports student/instructor roles, courses, lessons with attachments, assignments (including quizzes & an AI "teach a younger student" mode), and basic AI generation stubs for lessons/quizzes.

## Features Implemented (MVP)
- Email magic-link authentication (Supabase Auth)
- Dashboard splitting courses you teach vs courses you are enrolled in
- Create & join courses via code
- Course sidebar navigation: About, Lessons (grouped by date + due assignments), Assignments (bucketed: past, overdue, upcoming), Grades (placeholder), Instructor tools
- Instructor tools: create lessons (title/date/content) and view assignments (creation UI stub for future)
- Quiz/assignment data model with multiple question types (MCQ, True/False, Fill Blank, Free Response)
- Teach-AI assignment type (schema + frontend AI utility stub)
- AI generation stubs for lessons & quizzes (replace with real OpenAI Edge Function)
- Zustand store for draft quiz editing (future UI integration)
- Strong Supabase row-level security policies for multi-tenant isolation

## Not Yet Implemented / Next Steps
- Full assignment & quiz creation UI (persisting questions)
- Submission workflow (answering quizzes, file uploads)
- AI-backed generation via Supabase Edge Functions hitting OpenAI API
- Gradebook aggregation & export
- Instructor collaboration (invite another instructor) UI (RLS supports it)
- File storage buckets & signed URL upload (lessons attachments, submissions)
- Rich text / markdown editor (currently plain textarea)
- Real-time updates (Supabase channel subscriptions)

## Tech Stack
- React 18 + TypeScript + Vite
- TailwindCSS + small Radix UI components (future expansion)
- Supabase (Auth, Postgres, Storage, RLS)
- Zustand (draft quiz state)
- date-fns (date formatting)

## Getting Started
### 1. Clone & Install
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project values:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=public_anon_key
VITE_OPENAI_API_KEY=sk-... (not used directly in the browser; plan to move to Edge Function)
```

### 3. Database Setup
Open Supabase SQL Editor, run `supabase-schema.sql` file (adjust `content markdown` to `content text` if the Markdown extension is unavailable in your project).

### 4. Storage Buckets (optional now)
Create buckets (private):
- `lessons`
- `submissions`
Add RLS policies to allow instructors of a course to upload/view, students to read if members.

### 5. Development
```bash
npm run dev
```
Visit: http://localhost:5173

### 6. Authentication
Enter your email, receive magic link, login. The first created course automatically makes you an instructor for that course.

## Data Model Overview
See `supabase-schema.sql` for full detail.
Core tables: `profiles`, `courses`, `course_members`, `lessons`, `assignments`, `quiz_questions`, `submissions`, `ai_generations`.

### Assignment Types
- `standard`: Generic assignment (text / file upload planned)
- `quiz`: Has questions in `quiz_questions`
- `teach_ai`: Student teaches an AI persona (younger learner) before submitting

### AI Generation Flow (Planned)
1. Instructor enters a topic.
2. Edge Function calls OpenAI to generate structured JSON.
3. Store JSON in `ai_generations` (for auditing) + pre-fill draft UI.
4. Instructor edits & publishes as `lessons` / `assignments`.

## OpenAI Integration (Future Secure Path)
Never expose the raw OpenAI API key directly to the client. Instead:
1. Create a Supabase Edge Function (Deno) e.g. `generate-lesson`.
2. Function validates instructor membership.
3. Calls OpenAI, returns structured data.
4. Client saves result and displays in draft editor.

## Security & RLS
RLS policies ensure that only course members can view course data, and only instructors can modify course/lesson/assignment structures or grade submissions.

## Draft Quiz Store
`src/state/useDraftStore.ts` demonstrates local state for building quizzes before persisting.

## Suggested Next Enhancements
- Add `AssignmentCreator` component with question builder & AI import
- Add `SubmissionView` & `QuizTaking` pages
- File uploads using Supabase Storage (images/videos for lessons & submission attachments)
- Markdown preview & toolbar
- Instructor invite flow (insert `course_members` with role = 'instructor')
- Real-time presence and announcements feed

## License
MIT (add a LICENSE file if distributing publicly)

## Disclaimer
This is an MVP scaffold. Review and harden security (Edge Functions, rate limiting, server-side validation) before production use.
