-- Interview Brain Database Schema
-- Run this in Supabase SQL Editor

-- Questions table (shared data for all users)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User mastery progress (per-user tracking)
CREATE TABLE IF NOT EXISTS mastery_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('mastered', 'review', 'unseen')) DEFAULT 'unseen',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic);
CREATE INDEX IF NOT EXISTS idx_mastery_user ON mastery_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_mastery_question ON mastery_progress(question_id);

-- Enable Row Level Security
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mastery_progress ENABLE ROW LEVEL SECURITY;

-- Policies for questions (everyone can read)
CREATE POLICY "Questions are viewable by authenticated users" 
  ON questions FOR SELECT 
  TO authenticated
  USING (true);

-- Policies for mastery_progress (users can only access their own data)
CREATE POLICY "Users can view own mastery progress" 
  ON mastery_progress FOR SELECT 
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own mastery progress" 
  ON mastery_progress FOR INSERT 
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mastery progress" 
  ON mastery_progress FOR UPDATE 
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mastery progress" 
  ON mastery_progress FOR DELETE 
  TO authenticated
  USING (auth.uid() = user_id);
