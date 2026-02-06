import { createClient } from '@/lib/supabase/server';

export interface Question {
    id: string;
    topic: string;
    question: string;
    answer: string;
    source_file: string;
    category: string;
    order_index?: number;
    is_popular?: boolean;
}

// Get all questions from Supabase
export async function getAllQuestions(): Promise<Question[]> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('category', { ascending: true })
        .order('topic', { ascending: true })
        .order('order_index', { ascending: true });

    if (error) {
        console.error('Error fetching questions:', error);
        return [];
    }

    return data || [];
}

// Get all unique categories
export async function getCategories(): Promise<string[]> {
    const supabase = await createClient();

    const { data, error } = await supabase
        .from('questions')
        .select('category')
        .order('category');

    if (error) {
        console.error('Error fetching categories:', error);
        return [];
    }

    const categories = [...new Set(data?.map((q: { category: string }) => q.category) || [])];
    return categories;
}

// Get topics for a specific category
export function getTopicsForCategory(questions: Question[], category: string | null): string[] {
    const filtered = category ? questions.filter(q => q.category === category) : questions;
    const topics = [...new Set(filtered.map(q => q.topic))];
    return topics.sort();
}
