// Hybrid storage - uses localStorage for immediate feedback + syncs to Supabase
'use client';

import { createClient } from '@/lib/supabase/client';

export type MasteryStatus = 'mastered' | 'review' | 'unseen';

export interface MasteryData {
    [questionId: string]: MasteryStatus;
}

const STORAGE_KEY = 'interview-brain-mastery';

// Get all mastery statuses from localStorage (instant)
export function getAllMasteryStatuses(): MasteryData {
    if (typeof window === 'undefined') return {};

    const data = localStorage.getItem(STORAGE_KEY);
    try {
        return data ? JSON.parse(data) : {};
    } catch {
        return {};
    }
}

// Get mastery status for a specific question
export function getMasteryStatus(questionId: string): MasteryStatus {
    const statuses = getAllMasteryStatuses();
    return statuses[questionId] || 'unseen';
}

// Set mastery status (localStorage + sync to Supabase)
export function setMasteryStatus(questionId: string, status: MasteryStatus): void {
    if (typeof window === 'undefined') return;

    // Immediate localStorage update
    const data = getAllMasteryStatuses();
    data[questionId] = status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    // Async sync to Supabase (fire and forget)
    syncToSupabase(questionId, status);
}

// Sync to Supabase database
async function syncToSupabase(questionId: string, status: MasteryStatus): Promise<void> {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return;

        await supabase
            .from('mastery_progress')
            .upsert({
                user_id: user.id,
                question_id: questionId,
                status: status,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,question_id',
            });
    } catch (error) {
        console.error('Failed to sync to Supabase:', error);
    }
}

// Load from Supabase and merge with localStorage
export async function loadFromSupabase(): Promise<MasteryData> {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) return getAllMasteryStatuses();

        const { data, error } = await supabase
            .from('mastery_progress')
            .select('question_id, status')
            .eq('user_id', user.id);

        if (error || !data) return getAllMasteryStatuses();

        // Merge with localStorage (Supabase takes precedence)
        const localData = getAllMasteryStatuses();
        const supabaseData: MasteryData = {};

        data.forEach((row: { question_id: string; status: MasteryStatus }) => {
            supabaseData[row.question_id] = row.status;
        });

        // Merge: Supabase data overwrites local
        const merged = { ...localData, ...supabaseData };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

        return merged;
    } catch {
        return getAllMasteryStatuses();
    }
}

// Get mastery statistics
export function getMasteryStats(
    questionIds: string[]
): { mastered: number; review: number; unseen: number } {
    const statuses = getAllMasteryStatuses();

    let mastered = 0;
    let review = 0;

    questionIds.forEach(id => {
        const status = statuses[id] || 'unseen';
        if (status === 'mastered') mastered++;
        else if (status === 'review') review++;
    });

    return {
        mastered,
        review,
        unseen: questionIds.length - mastered - review,
    };
}
