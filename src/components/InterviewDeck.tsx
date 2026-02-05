'use client';

import { useState, useEffect, useMemo } from 'react';
import Flashcard from './Flashcard';
import CategorySelector from './CategorySelector';
import TopicSelector from './TopicSelector';
import FilterBar, { FilterType } from './FilterBar';
import { Question, getTopicsForCategory } from '@/lib/questions';
import { MasteryStatus, getAllMasteryStatuses, loadFromSupabase } from '@/lib/storage';
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';

interface InterviewDeckProps {
  initialQuestions: Question[];
  categories: string[];
}

export default function InterviewDeck({ initialQuestions, categories }: InterviewDeckProps) {
  const [allQuestions] = useState(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [masteryFilter, setMasteryFilter] = useState<FilterType>('all');
  const [masteryStatuses, setMasteryStatuses] = useState<Record<string, MasteryStatus>>({});
  const [shuffleKey, setShuffleKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Load mastery statuses on mount (from localStorage first, then sync with Supabase)
  useEffect(() => {
    // Immediate: load from localStorage
    setMasteryStatuses(getAllMasteryStatuses());
    setIsLoading(false);

    // Async: sync with Supabase
    loadFromSupabase().then(setMasteryStatuses);
  }, []);

  // Get available topics based on selected category
  const availableTopics = useMemo(() => {
    return getTopicsForCategory(allQuestions, selectedCategory);
  }, [allQuestions, selectedCategory]);

  // Reset topic when category changes
  useEffect(() => {
    setSelectedTopic(null);
  }, [selectedCategory]);

  // Get filtered questions
  const filteredQuestions = useMemo(() => {
    let result = allQuestions;

    // Filter by category
    if (selectedCategory) {
      result = result.filter(q => q.category === selectedCategory);
    }

    // Filter by topic
    if (selectedTopic) {
      result = result.filter(q => q.topic === selectedTopic);
    }

    // Filter by mastery status
    if (masteryFilter !== 'all') {
      result = result.filter(q => {
        const status = masteryStatuses[q.id] || 'unseen';
        return status === masteryFilter;
      });
    }

    return result;
  }, [allQuestions, selectedCategory, selectedTopic, masteryFilter, masteryStatuses, shuffleKey]);

  // Calculate counts for filter badges
  const filterCounts = useMemo(() => {
    let baseQuestions = allQuestions;
    if (selectedCategory) {
      baseQuestions = baseQuestions.filter(q => q.category === selectedCategory);
    }
    if (selectedTopic) {
      baseQuestions = baseQuestions.filter(q => q.topic === selectedTopic);
    }

    return {
      all: baseQuestions.length,
      mastered: baseQuestions.filter(q => (masteryStatuses[q.id] || 'unseen') === 'mastered').length,
      review: baseQuestions.filter(q => (masteryStatuses[q.id] || 'unseen') === 'review').length,
      unseen: baseQuestions.filter(q => (masteryStatuses[q.id] || 'unseen') === 'unseen').length,
    };
  }, [allQuestions, selectedCategory, selectedTopic, masteryStatuses]);

  // Reset index when filters change
  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedCategory, selectedTopic, masteryFilter]);

  const nextQuestion = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (filteredQuestions.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % filteredQuestions.length);
    }
  };

  const prevQuestion = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (filteredQuestions.length > 0) {
      setCurrentIndex((prev) => (prev - 1 + filteredQuestions.length) % filteredQuestions.length);
    }
  };

  const shuffleQuestions = () => {
    setShuffleKey(prev => prev + 1);
    setCurrentIndex(0);
  };

  const handleStatusChange = (id: string, status: MasteryStatus) => {
    setMasteryStatuses(prev => ({ ...prev, [id]: status }));
  };

  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category);
    setSelectedTopic(null); // Reset topic when category changes
  };

  if (filteredQuestions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 w-full max-w-4xl mx-auto px-4">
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
        <FilterBar
          selected={masteryFilter}
          onSelect={setMasteryFilter}
          counts={filterCounts}
        />
        <div className="text-center p-20 bg-white rounded-3xl shadow-sm border border-dashed border-gray-300">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No questions found</h3>
          <p className="text-gray-500">
            {allQuestions.length === 0
              ? 'Make sure your Obsidian Vault path is correct in .env.local'
              : 'Try adjusting your filters to see more questions'}
          </p>
        </div>
      </div>
    );
  }

  const current = filteredQuestions[currentIndex % filteredQuestions.length];

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-4xl mx-auto px-4">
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

      <FilterBar
        selected={masteryFilter}
        onSelect={setMasteryFilter}
        counts={filterCounts}
      />

      <div className="flex justify-between items-center w-full max-w-2xl px-2">
        <div className="px-4 py-1.5 bg-gray-100 rounded-full text-xs font-bold text-gray-500 uppercase tracking-widest">
          {currentIndex + 1} / {filteredQuestions.length}
        </div>
        <button
          onClick={shuffleQuestions}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
        >
          <Shuffle className="w-3 h-3" />
          SHUFFLE
        </button>
      </div>

      <div className="relative w-full flex items-center justify-center gap-4">
        <button
          onClick={prevQuestion}
          className="hidden md:flex absolute -left-16 p-4 rounded-full bg-white shadow-xl border border-gray-50 hover:bg-gray-50 transition-all hover:scale-110 active:scale-90"
        >
          <ChevronLeft className="w-8 h-8 text-gray-700" />
        </button>

        <Flashcard
          id={current.id}
          question={current.question}
          answer={current.answer}
          category={current.category}
          topic={current.topic}
          onStatusChange={handleStatusChange}
        />

        <button
          onClick={nextQuestion}
          className="hidden md:flex absolute -right-16 p-4 rounded-full bg-white shadow-xl border border-gray-50 hover:bg-gray-50 transition-all hover:scale-110 active:scale-90"
        >
          <ChevronRight className="w-8 h-8 text-gray-700" />
        </button>
      </div>

      <div className="flex md:hidden items-center gap-8 mt-4">
        <button
          onClick={prevQuestion}
          className="p-4 rounded-full bg-white shadow-lg border border-gray-100"
        >
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <button
          onClick={nextQuestion}
          className="p-4 rounded-full bg-white shadow-lg border border-gray-100"
        >
          <ChevronRight className="w-6 h-6 text-gray-700" />
        </button>
      </div>
    </div>
  );
}
