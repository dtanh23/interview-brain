-- Add is_popular column to questions table
-- Run this in Supabase SQL Editor

ALTER TABLE questions ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false;

-- Create index for filtering popular questions
CREATE INDEX IF NOT EXISTS idx_questions_popular ON questions(is_popular);
