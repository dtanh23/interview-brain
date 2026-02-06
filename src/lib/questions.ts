// Client-safe utilities for questions - no Node.js dependencies

export interface Question {
    id: string;
    topic: string;
    question: string;
    answer: string;
    source_file?: string;  // Supabase uses snake_case
    sourceFile?: string;   // Legacy support
    category: string;
    order_index?: number;
    is_popular?: boolean;
}

export const CATEGORIES = ['Java Core', 'Spring Boot', 'Database'];

export function getCategories(): string[] {
    return CATEGORIES;
}

export function getTopicsForCategory(questions: Question[], category: string | null): string[] {
    const filtered = category ? questions.filter(q => q.category === category) : questions;
    const topics = [...new Set(filtered.map(q => q.topic))];
    return topics.sort();
}
