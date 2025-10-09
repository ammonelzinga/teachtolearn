-- Add lesson_outlines table for instructor-only content
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS lesson_outlines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  grade_level TEXT,
  outline_content JSONB NOT NULL DEFAULT '{}', -- stores the AI-generated outline
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS policies for lesson_outlines
ALTER TABLE lesson_outlines ENABLE ROW LEVEL SECURITY;

-- Instructors can view/create/edit outlines for their courses
CREATE POLICY "lesson_outlines_instructor_access" ON lesson_outlines
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM course_members cm 
      WHERE cm.course_id = lesson_outlines.course_id 
      AND cm.user_id = auth.uid() 
      AND cm.role IN ('instructor')
    )
  );

-- Add RPC function to create lesson outlines
CREATE OR REPLACE FUNCTION create_lesson_outline(
  p_course_id UUID,
  p_title TEXT,
  p_topic TEXT,
  p_grade_level TEXT DEFAULT NULL,
  p_outline_content JSONB DEFAULT '{}'::jsonb
) RETURNS lesson_outlines AS $$
DECLARE
  new_outline lesson_outlines;
BEGIN
  -- Check if user is instructor of the course
  IF NOT EXISTS (
    SELECT 1 FROM course_members 
    WHERE course_id = p_course_id 
    AND user_id = auth.uid() 
    AND role = 'instructor'
  ) THEN
    RAISE EXCEPTION 'Not authorized to create outlines for this course';
  END IF;

  INSERT INTO lesson_outlines (
    course_id, title, topic, grade_level, outline_content, created_by
  ) VALUES (
    p_course_id, p_title, p_topic, p_grade_level, p_outline_content, auth.uid()
  ) RETURNING * INTO new_outline;

  RETURN new_outline;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION create_lesson_outline TO authenticated;