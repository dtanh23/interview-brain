'use client';

import { Filter, CheckCircle, RefreshCw, Circle } from 'lucide-react';

export type FilterType = 'all' | 'mastered' | 'review' | 'unseen';

interface FilterBarProps {
    selected: FilterType;
    onSelect: (filter: FilterType) => void;
    counts?: {
        all: number;
        mastered: number;
        review: number;
        unseen: number;
    };
}

const filters: { key: FilterType; label: string; icon: React.ReactNode; color: string }[] = [
    { key: 'all', label: 'All', icon: <Filter className="w-4 h-4" />, color: 'gray' },
    { key: 'mastered', label: 'Mastered', icon: <CheckCircle className="w-4 h-4" />, color: 'green' },
    { key: 'review', label: 'Need Review', icon: <RefreshCw className="w-4 h-4" />, color: 'amber' },
    { key: 'unseen', label: 'Unseen', icon: <Circle className="w-4 h-4" />, color: 'slate' },
];

export default function FilterBar({ selected, onSelect, counts }: FilterBarProps) {
    const getButtonClasses = (key: FilterType, color: string) => {
        const isSelected = selected === key;
        const baseClasses = 'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200';

        if (isSelected) {
            const colorMap: Record<string, string> = {
                gray: 'bg-gray-800 text-white',
                green: 'bg-green-600 text-white',
                amber: 'bg-amber-500 text-white',
                slate: 'bg-slate-600 text-white',
            };
            return `${baseClasses} ${colorMap[color] || colorMap.gray}`;
        }

        return `${baseClasses} bg-white text-gray-500 border border-gray-200 hover:border-gray-300`;
    };

    return (
        <div className="flex flex-wrap justify-center gap-2 mb-4">
            {filters.map(({ key, label, icon, color }) => (
                <button
                    key={key}
                    onClick={() => onSelect(key)}
                    className={getButtonClasses(key, color)}
                >
                    {icon}
                    {label}
                    {counts && (
                        <span className={`ml-1 px-1.5 py-0.5 rounded text-[10px] ${selected === key ? 'bg-white/20' : 'bg-gray-100'
                            }`}>
                            {counts[key]}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
