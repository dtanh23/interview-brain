'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Question } from '@/lib/questions';
import { getAllMasteryStatuses, MasteryStatus } from '@/lib/storage';
import { Layers, List, CheckCircle, RefreshCw, Circle, ArrowRight } from 'lucide-react';

interface DashboardProps {
    questions: Question[];
    categories: string[];
}

interface CategoryStats {
    category: string;
    total: number;
    mastered: number;
    review: number;
    unseen: number;
    percentage: number;
}

export default function Dashboard({ questions, categories }: DashboardProps) {
    const [masteryStatuses, setMasteryStatuses] = useState<Record<string, MasteryStatus>>({});

    useEffect(() => {
        setMasteryStatuses(getAllMasteryStatuses());
    }, []);

    const stats = useMemo(() => {
        const categoryStats: CategoryStats[] = categories.map(category => {
            const categoryQuestions = questions.filter(q => q.category === category);
            const mastered = categoryQuestions.filter(q => masteryStatuses[q.id] === 'mastered').length;
            const review = categoryQuestions.filter(q => masteryStatuses[q.id] === 'review').length;
            const unseen = categoryQuestions.length - mastered - review;
            const percentage = categoryQuestions.length > 0 ? Math.round((mastered / categoryQuestions.length) * 100) : 0;

            return { category, total: categoryQuestions.length, mastered, review, unseen, percentage };
        });

        const totalMastered = questions.filter(q => masteryStatuses[q.id] === 'mastered').length;
        const totalReview = questions.filter(q => masteryStatuses[q.id] === 'review').length;
        const totalUnseen = questions.length - totalMastered - totalReview;
        const overallPercentage = questions.length > 0 ? Math.round((totalMastered / questions.length) * 100) : 0;

        return {
            categoryStats,
            total: questions.length,
            mastered: totalMastered,
            review: totalReview,
            unseen: totalUnseen,
            percentage: overallPercentage,
        };
    }, [questions, categories, masteryStatuses]);

    return (
        <div className="w-full max-w-5xl mx-auto px-4">
            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="text-3xl font-black text-gray-900">{stats.total}</div>
                    <div className="text-sm text-gray-500 font-medium">Total Questions</div>
                </div>
                <div className="bg-green-50 rounded-2xl p-6 shadow-sm border border-green-100">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                        <div className="text-3xl font-black text-green-700">{stats.mastered}</div>
                    </div>
                    <div className="text-sm text-green-600 font-medium">Mastered</div>
                </div>
                <div className="bg-amber-50 rounded-2xl p-6 shadow-sm border border-amber-100">
                    <div className="flex items-center gap-2">
                        <RefreshCw className="w-6 h-6 text-amber-600" />
                        <div className="text-3xl font-black text-amber-700">{stats.review}</div>
                    </div>
                    <div className="text-sm text-amber-600 font-medium">Need Review</div>
                </div>
                <div className="bg-gray-50 rounded-2xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-2">
                        <Circle className="w-6 h-6 text-gray-400" />
                        <div className="text-3xl font-black text-gray-700">{stats.unseen}</div>
                    </div>
                    <div className="text-sm text-gray-500 font-medium">Unseen</div>
                </div>
            </div>

            {/* Overall Progress */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Overall Progress</h2>
                    <span className="text-2xl font-black text-indigo-600">{stats.percentage}%</span>
                </div>
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500"
                        style={{ width: `${stats.percentage}%` }}
                    />
                </div>
            </div>

            {/* Category Breakdown */}
            <h2 className="text-lg font-bold text-gray-900 mb-4">Progress by Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {stats.categoryStats.map((cat) => (
                    <div key={cat.category} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-gray-900">{cat.category}</h3>
                            <span className="text-sm font-bold text-indigo-600">{cat.percentage}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                                style={{ width: `${cat.percentage}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>{cat.mastered} mastered</span>
                            <span>{cat.total} total</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                    href="/study"
                    className="group flex items-center justify-between p-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 transition-all"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Layers className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Start Flashcard Review</h3>
                            <p className="text-white/80 text-sm">Practice with interactive flashcards</p>
                        </div>
                    </div>
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                    href="/list"
                    className="group flex items-center justify-between p-6 bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                            <List className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-900">Browse All Questions</h3>
                            <p className="text-gray-500 text-sm">Search and filter the complete list</p>
                        </div>
                    </div>
                    <ArrowRight className="w-6 h-6 text-gray-400 group-hover:translate-x-1 group-hover:text-indigo-600 transition-all" />
                </Link>
            </div>
        </div>
    );
}
