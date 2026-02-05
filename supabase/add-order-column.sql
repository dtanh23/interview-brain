-- Add order_index column to questions table
-- Run this in Supabase SQL Editor

ALTER TABLE questions ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;

-- Create index for ordering
CREATE INDEX IF NOT EXISTS idx_questions_order ON questions(order_index);
