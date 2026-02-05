import { createClient } from '@/lib/supabase/client';

export type MasteryStatus = 'mastered' | 'review' | 'unseen';

export interface MasteryData {
    [questionId: string]: MasteryStatus;
}

// Get all mastery statuses for the current user
export async function getAllMasteryStatuses(): Promise<MasteryData> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return {};

    const { data, error } = await supabase
        .from('mastery_progress')
        .select('question_id, status')
        .eq('user_id', user.id);

    if (error || !data) return {};

    const result: MasteryData = {};
    data.forEach((row: { question_id: string; status: MasteryStatus }) => {
        result[row.question_id] = row.status;
    });

    return result;
}

// Get mastery status for a specific question
export async function getMasteryStatus(questionId: string): Promise<MasteryStatus> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return 'unseen';

    const { data, error } = await supabase
        .from('mastery_progress')
        .select('status')
        .eq('user_id', user.id)
        .eq('question_id', questionId)
        .single();

    if (error || !data) return 'unseen';
    return data.status as MasteryStatus;
}

// Set mastery status for a question
export async function setMasteryStatus(questionId: string, status: MasteryStatus): Promise<void> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
        .from('mastery_progress')
        .upsert({
            user_id: user.id,
            question_id: questionId,
            status: status,
            updated_at: new Date().toISOString(),
        }, {
            onConflict: 'user_id,question_id',
        });

    if (error) {
        console.error('Error saving mastery status:', error);
    }
}

// Get mastery statistics for all questions
export async function getMasteryStats(totalQuestions: number): Promise<{
    mastered: number;
    review: number;
    unseen: number;
}> {
    const statuses = await getAllMasteryStatuses();

    let mastered = 0;
    let review = 0;

    Object.values(statuses).forEach(status => {
        if (status === 'mastered') mastered++;
        else if (status === 'review') review++;
    });

    return {
        mastered,
        review,
        unseen: totalQuestions - mastered - review,
    };
}
