-- Additional SQL to allow seeding questions
-- Run this in Supabase SQL Editor

-- Allow anyone to insert questions (for initial seeding)
CREATE POLICY "Allow insert for seeding" 
  ON questions FOR INSERT 
  WITH CHECK (true);

-- Allow anyone to delete questions (for re-seeding)
CREATE POLICY "Allow delete for re-seeding" 
  ON questions FOR DELETE 
  USING (true);
