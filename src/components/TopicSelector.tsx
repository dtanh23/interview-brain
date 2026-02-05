'use client';

import { ChevronDown } from 'lucide-react';

interface TopicSelectorProps {
    topics: string[];
    selected: string | null;
    onSelect: (topic: string | null) => void;
    disabled?: boolean;
}

export default function TopicSelector({ topics, selected, onSelect, disabled }: TopicSelectorProps) {
    if (topics.length === 0) return null;

    return (
        <div className="flex justify-center mb-4">
            <div className="relative">
                <select
                    value={selected || ''}
                    onChange={(e) => onSelect(e.target.value || null)}
                    disabled={disabled}
                    className={`appearance-none px-4 py-2 pr-10 rounded-lg text-sm font-medium border transition-all cursor-pointer ${disabled
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : selected
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
                        }`}
                >
                    <option value="">All Topics ({topics.length})</option>
                    {topics.map((topic) => (
                        <option key={topic} value={topic}>
                            {topic}
                        </option>
                    ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
        </div>
    );
}
