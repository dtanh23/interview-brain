import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { createClient } from '@supabase/supabase-js';
import { POPULAR_QUESTIONS_CONFIG } from '@/config/popularQuestions';

const VAULT_PATH = process.env.OBSIDIAN_VAULT_PATH || '';

// Updated paths to match actual folder structure
const INTERVIEW_PATHS = [
    { path: '30_Wiki/01_Tech/01_Java_Core/Interview', category: 'Java Core' },
    { path: '30_Wiki/01_Tech/02_Spring_Boot/Interview', category: 'Spring Boot' },
    { path: '30_Wiki/01_Tech/03_Database/Interview', category: 'Database' },
];

interface Question {
    category: string;
    topic: string;
    question: string;
    answer: string;
    source_file: string;
    order_index: number;
    is_popular: boolean;
}

// Extract question number from text like "1. What is Java?" or "34. String trong Java là gì?"
function extractOrderIndex(questionText: string): number {
    const match = questionText.match(/^(\d+)\./);
    if (match) {
        return parseInt(match[1], 10);
    }
    return 0;
}

// Check if question is popular based on config
function isPopularQuestion(topicName: string, questionNumber: number): boolean {
    const config = POPULAR_QUESTIONS_CONFIG[topicName];
    if (!config) return false;
    return config.includes(questionNumber);
}

function getAllQuestionsFromVault(): Question[] {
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

            sections.forEach((section, sectionIndex) => {
                const lines = section.split('\n');
                const questionText = lines[0].trim();
                const answerText = lines.slice(1).join('\n').trim();

                if (questionText && answerText && questionText.length > 5) {
                    // Extract number from question or use section index
                    const orderIndex = extractOrderIndex(questionText) || sectionIndex;

                    // Check if this question is popular based on topic and question number
                    const isPopular = isPopularQuestion(topic, orderIndex);

                    allQuestions.push({
                        category: category,
                        topic: topic,
                        question: questionText,
                        answer: answerText,
                        source_file: file,
                        order_index: orderIndex,
                        is_popular: isPopular,
                    });
                }
            });
        }
    }

    return allQuestions;
}

export async function GET() {
    try {
        // Get questions from Obsidian vault
        const questions = getAllQuestionsFromVault();

        if (questions.length === 0) {
            return NextResponse.json({
                error: 'No questions found. Check OBSIDIAN_VAULT_PATH in .env.local'
            }, { status: 400 });
        }

        // Create Supabase admin client
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        // Clear existing questions
        await supabase.from('questions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

        // Insert questions in batches of 100
        const batchSize = 100;
        let inserted = 0;

        for (let i = 0; i < questions.length; i += batchSize) {
            const batch = questions.slice(i, i + batchSize);
            const { error } = await supabase.from('questions').insert(batch);

            if (error) {
                console.error('Insert error:', error);
                return NextResponse.json({
                    error: `Failed to insert batch ${i / batchSize + 1}: ${error.message}`
                }, { status: 500 });
            }

            inserted += batch.length;
        }

        // Count popular questions
        const popularCount = questions.filter(q => q.is_popular).length;

        // Group popular questions by topic for logging
        const popularByTopic: Record<string, number> = {};
        questions.filter(q => q.is_popular).forEach(q => {
            popularByTopic[q.topic] = (popularByTopic[q.topic] || 0) + 1;
        });

        return NextResponse.json({
            success: true,
            message: `Successfully seeded ${inserted} questions to Supabase`,
            totalQuestions: questions.length,
            popularQuestions: popularCount,
            popularByTopic: popularByTopic,
            categories: [...new Set(questions.map(q => q.category))]
        });

    } catch (error) {
        console.error('Seed error:', error);
        return NextResponse.json({
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
