// Script to export Obsidian questions to JSON
// Run with: npx ts-node --esm scripts/export-questions.ts

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const VAULT_PATH = process.env.OBSIDIAN_VAULT_PATH || '/Users/tatanh/Documents/ChangeMe';

interface Question {
    id: string;
    topic: string;
    question: string;
    answer: string;
    sourceFile: string;
    category: string;
}

const INTERVIEW_PATHS = [
    { path: '30_Wiki/01_Java_Core/Interview', category: 'Java Core' },
    { path: '30_Wiki/02_Spring_Boot/Interview', category: 'Spring Boot' },
    { path: '30_Wiki/03_Database/Interview', category: 'Database' },
];

function getAllQuestions(): Question[] {
    const allQuestions: Question[] = [];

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

// Export to JSON
const questions = getAllQuestions();
const outputPath = path.join(process.cwd(), 'data', 'questions.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(outputPath))) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
}

fs.writeFileSync(outputPath, JSON.stringify(questions, null, 2));
console.log(`Exported ${questions.length} questions to ${outputPath}`);
