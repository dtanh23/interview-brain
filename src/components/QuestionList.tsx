'use client';

import { useState, useEffect, useMemo } from 'react';
import MarkdownRenderer from './MarkdownRenderer';
import { Question, getTopicsForCategory } from '@/lib/questions';
import { MasteryStatus, setMasteryStatus, getAllMasteryStatuses, loadFromSupabase } from '@/lib/storage';
import { Search, CheckCircle, RefreshCw, Circle, ChevronDown, ChevronUp, Star } from 'lucide-react';
import CategorySelector from './CategorySelector';
import TopicSelector from './TopicSelector';

interface QuestionListProps {
    questions: Question[];
    categories: string[];
}

export default function QuestionList({ questions, categories }: QuestionListProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
    const [masteryStatuses, setMasteryStatuses] = useState<Record<string, MasteryStatus>>({});
    const [showPopularOnly, setShowPopularOnly] = useState(false);

    useEffect(() => {
        // Immediate: load from localStorage
        setMasteryStatuses(getAllMasteryStatuses());

        // Async: sync with Supabase
        loadFromSupabase().then(setMasteryStatuses);
    }, []);

    // Get available topics based on selected category
    const availableTopics = useMemo(() => {
        return getTopicsForCategory(questions, selectedCategory);
    }, [questions, selectedCategory]);

    // Reset topic when category changes
    useEffect(() => {
        setSelectedTopic(null);
    }, [selectedCategory]);

    const filteredQuestions = useMemo(() => {
        let result = [...questions];

        if (selectedCategory) {
            result = result.filter(q => q.category === selectedCategory);
        }

        if (selectedTopic) {
            result = result.filter(q => q.topic === selectedTopic);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(
                q => q.question.toLowerCase().includes(query) || q.answer.toLowerCase().includes(query)
            );
        }

        // Filter by popular if enabled
        if (showPopularOnly) {
            result = result.filter(q => q.is_popular === true);
        }

        // Sort by order_index (extracted from question number)
        result.sort((a, b) => {
            const orderA = (a as { order_index?: number }).order_index || 0;
            const orderB = (b as { order_index?: number }).order_index || 0;
            return orderA - orderB;
        });

        return result;
    }, [questions, selectedCategory, selectedTopic, searchQuery, showPopularOnly]);

    // Count popular questions
    const popularCount = questions.filter(q => q.is_popular === true).length;

    const toggleExpand = (id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const handleStatusChange = (id: string, status: MasteryStatus) => {
        setMasteryStatus(id, status);
        setMasteryStatuses(prev => ({ ...prev, [id]: status }));
    };

    const handleCategoryChange = (category: string | null) => {
        setSelectedCategory(category);
        setSelectedTopic(null);
    };

    const getStatusIcon = (status: MasteryStatus) => {
        switch (status) {
            case 'mastered':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'review':
                return <RefreshCw className="w-5 h-5 text-amber-500" />;
            default:
                return <Circle className="w-5 h-5 text-gray-300" />;
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto px-4">
            <CategorySelector
                categories={categories}
                selected={selectedCategory}
                onSelect={handleCategoryChange}
            />

            <TopicSelector
                topics={availableTopics}
                selected={selectedTopic}
                onSelect={setSelectedTopic}
            />

            {/* Search Bar */}
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search questions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
            </div>

            {/* Popular Filter Toggle */}
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500">
                    Showing {filteredQuestions.length} of {questions.length} questions
                    {showPopularOnly && ` (⭐ Popular only)`}
                </p>
                <button
                    onClick={() => setShowPopularOnly(!showPopularOnly)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${showPopularOnly
                            ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
                            : 'bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-600'
                        }`}
                >
                    <Star className={`w-4 h-4 ${showPopularOnly ? 'fill-amber-400' : ''}`} />
                    Popular ({popularCount})
                </button>
            </div>

            {/* Question List */}
            <div className="space-y-3">
                {filteredQuestions.map((q) => {
                    const isExpanded = expandedIds.has(q.id);
                    const status = masteryStatuses[q.id] || 'unseen';

                    return (
                        <div
                            key={q.id}
                            className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all hover:shadow-md"
                        >
                            <div
                                onClick={() => toggleExpand(q.id)}
                                className="flex items-start gap-4 p-4 cursor-pointer"
                            >
                                <div className="flex-shrink-0 mt-1">
                                    {getStatusIcon(status)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className="text-xs font-semibold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">
                                            {q.category}
                                        </span>
                                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                                            {q.topic}
                                        </span>
                                        {q.is_popular && (
                                            <span className="flex items-center gap-1 text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">
                                                <Star className="w-3 h-3 fill-amber-400" />
                                                Popular
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-semibold text-gray-900 leading-snug">{q.question}</h3>
                                </div>
                                <div className="flex-shrink-0">
                                    {isExpanded ? (
                                        <ChevronUp className="w-5 h-5 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-gray-400" />
                                    )}
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="px-4 pb-4 border-t border-gray-50">
                                    <div className="mt-4 pl-9">
                                        <MarkdownRenderer content={q.answer} />
                                    </div>
                                    <div className="flex gap-2 mt-4 pl-9">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusChange(q.id, 'mastered');
                                            }}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${status === 'mastered'
                                                ? 'bg-green-600 text-white'
                                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                                                }`}
                                        >
                                            <CheckCircle className="w-3.5 h-3.5" />
                                            Mastered
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusChange(q.id, 'review');
                                            }}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${status === 'review'
                                                ? 'bg-amber-500 text-white'
                                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                                }`}
                                        >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                            Need Review
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {filteredQuestions.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                    <p className="text-lg font-medium">No questions found</p>
                    <p className="text-sm mt-1">Try adjusting your search or filters</p>
                </div>
            )}
        </div>
    );
}
