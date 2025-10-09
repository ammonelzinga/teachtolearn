// Domain types for TeachToLearn
export type UserRole = 'student' | 'instructor';
export interface Profile {
  id: string;
  full_name?: string;
  avatar_url?: string;
  default_role: UserRole;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  code: string; // join code
  description?: string;
  section?: string;
  created_by: string;
  created_at: string;
}

export interface CourseMember {
  id: string;
  course_id: string;
  user_id: string;
  role: UserRole;
  joined_at: string;
}

export interface LessonAttachment {
  type: 'image' | 'video' | 'file';
  url: string;
  name?: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  lesson_date: string; // YYYY-MM-DD
  title: string;
  content?: string; // markdown
  attachments: LessonAttachment[];
  created_by: string;
  created_at: string;
}

export interface LessonOutline {
  id: string;
  course_id: string;
  title: string;
  topic: string;
  grade_level?: string;
  outline_content: {
    overview?: string;
    materials?: string;
    structure?: string;
    differentiation?: string;
    assessment?: string;
    extension?: string;
    teacherNotes?: string;
    fullOutline?: string;
  };
  created_by: string;
  created_at: string;
  updated_at: string;
}

export type AssignmentType = 'standard' | 'quiz' | 'teach_ai';

export interface Assignment {
  id: string;
  course_id: string;
  lesson_id?: string | null;
  title: string;
  description?: string;
  type: AssignmentType;
  due_at?: string | null; // ISO
  max_points: number;
  settings: Record<string, any>;
  created_by: string;
  created_at: string;
}

export type QuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'free_response';

export interface QuizQuestion {
  id: string;
  assignment_id: string;
  position: number;
  type: QuestionType;
  prompt: string;
  options?: {
    choices?: string[];
    allowMultiple?: boolean;
  };
  answer?: any; // canonical answer depending on type
  created_at: string;
}

export type SubmissionStatus = 'draft' | 'submitted' | 'graded';

export interface Submission {
  id: string;
  assignment_id: string;
  user_id: string;
  submitted_at?: string | null;
  status: SubmissionStatus;
  content: Record<string, any>; // answers keyed by question id
  grade?: number | null;
  feedback?: string | null;
  ai_variant?: any; // AI teaching interaction history
  created_at: string;
}

export type GenerationType = 'lesson' | 'quiz' | 'assignment';

export interface AIGeneration {
  id: string;
  course_id?: string;
  type: GenerationType;
  topic: string;
  prompt?: string;
  result?: any;
  created_by?: string;
  created_at: string;
}

export interface PaginatedResult<T> {
  data: T[];
  nextCursor?: string | null;
}

// UI helper types
export interface GroupedLessons {
  date: string; // YYYY-MM-DD
  lessons: Lesson[];
  assignmentsDue: Assignment[];
}

export interface AssignmentBuckets {
  past: Assignment[]; // already submitted
  overdue: Assignment[]; // due < now and not submitted
  upcoming: Assignment[]; // future
}
