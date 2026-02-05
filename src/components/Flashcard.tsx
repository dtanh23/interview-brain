'use client';

import { useState, useEffect } from 'react';
import MarkdownRenderer from './MarkdownRenderer';
import { CheckCircle, RefreshCw, Circle } from 'lucide-react';
import { MasteryStatus, getMasteryStatus, setMasteryStatus } from '@/lib/storage';

interface FlashcardProps {
  id: string;
  question: string;
  answer: string;
  category: string;
  topic: string;
  onStatusChange?: (id: string, status: MasteryStatus) => void;
}

export default function Flashcard({ id, question, answer, category, topic, onStatusChange }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [status, setStatus] = useState<MasteryStatus>('unseen');

  useEffect(() => {
    setStatus(getMasteryStatus(id));
  }, [id]);

  useEffect(() => {
    setIsFlipped(false);
  }, [question]);

  const handleStatusChange = (newStatus: MasteryStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setMasteryStatus(id, newStatus);
    setStatus(newStatus);
    onStatusChange?.(id, newStatus);
  };

  const statusConfig = {
    mastered: { icon: CheckCircle, label: 'Mastered', color: 'text-green-600 bg-green-50 border-green-200' },
    review: { icon: RefreshCw, label: 'Need Review', color: 'text-amber-600 bg-amber-50 border-amber-200' },
    unseen: { icon: Circle, label: 'Unseen', color: 'text-gray-400 bg-gray-50 border-gray-200' },
  };

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  return (
    <div
      className="max-w-2xl w-full mx-auto p-8 bg-white rounded-2xl shadow-xl border border-gray-100 cursor-pointer min-h-[450px] flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full">{category}</span>
            <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${currentStatus.color}`}>
              <StatusIcon className="w-3 h-3" />
              {currentStatus.label}
            </span>
          </div>
          <span className="text-xs font-medium text-gray-400">{topic}</span>
        </div>

        <div className="mt-4">
          {!isFlipped ? (
            <div className="flex items-center justify-center min-h-[250px]">
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-800 text-center leading-tight">{question}</h2>
            </div>
          ) : (
            <div className="overflow-y-auto max-h-[300px] p-2">
              <MarkdownRenderer content={answer} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        {isFlipped && (
          <div className="flex justify-center gap-2 mb-4">
            <button
              onClick={(e) => handleStatusChange('mastered', e)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${status === 'mastered'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                }`}
            >
              <CheckCircle className="w-4 h-4" />
              Mastered
            </button>
            <button
              onClick={(e) => handleStatusChange('review', e)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${status === 'review'
                ? 'bg-amber-500 text-white shadow-lg'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
                }`}
            >
              <RefreshCw className="w-4 h-4" />
              Need Review
            </button>
          </div>
        )}
        <div className="flex justify-center items-center gap-2 text-sm font-medium text-indigo-500">
          <span className="animate-pulse">✨</span>
          {isFlipped ? 'Click anywhere to see question' : 'Click anywhere to see answer'}
        </div>
      </div>
    </div>
  );
}
