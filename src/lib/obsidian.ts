import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Question, CATEGORIES } from './questions';

const VAULT_PATH = process.env.OBSIDIAN_VAULT_PATH || '';

const INTERVIEW_PATHS = [
  { path: '30_Wiki/01_Java_Core/Interview', category: 'Java Core' },
  { path: '30_Wiki/02_Spring_Boot/Interview', category: 'Spring Boot' },
  { path: '30_Wiki/03_Database/Interview', category: 'Database' },
];

// Re-export from questions.ts for convenience (server-side only)
export type { Question };
export { CATEGORIES };
export { getCategories, getTopicsForCategory } from './questions';

export async function getAllQuestions(): Promise<Question[]> {
  const allQuestions: Question[] = [];

  if (!VAULT_PATH) {
    console.error('OBSIDIAN_VAULT_PATH is not defined');
    return [];
  }

  for (const { path: interviewPath, category } of INTERVIEW_PATHS) {
    const fullPath = path.join(VAULT_PATH, interviewPath);
    if (!fs.existsSync(fullPath)) {
      console.warn(`Path not found: ${fullPath}`);
      continue;
    }

    const files = fs.readdirSync(fullPath).filter(f => f.endsWith('.md'));

    for (const file of files) {
      const filePath = path.join(fullPath, file);
      const fileContent = fs.readFileSync(filePath, 'utf8');
      const { content: markdownBody } = matter(fileContent);

      const topic = file.replace('.md', '');

      // Split by H3 (###) or H2 (##) headers
      const sections = markdownBody.split(/^#{2,3}\s+/m).filter(Boolean);

      sections.forEach((section, index) => {
        const lines = section.split('\n');
        const questionText = lines[0].trim();
        const answerText = lines.slice(1).join('\n').trim();

        if (questionText && answerText && questionText.length > 5) {
          allQuestions.push({
            id: `${topic}-${index}`,
            topic: topic,
            category: category,
            question: questionText,
            answer: answerText,
            sourceFile: file,
          });
        }
      });
    }
  }

  return allQuestions;
}
