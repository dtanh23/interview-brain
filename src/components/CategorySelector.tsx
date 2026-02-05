'use client';

interface CategorySelectorProps {
    categories: string[];
    selected: string | null;
    onSelect: (category: string | null) => void;
}

export default function CategorySelector({ categories, selected, onSelect }: CategorySelectorProps) {
    return (
        <div className="flex flex-wrap justify-center gap-2 mb-6">
            <button
                onClick={() => onSelect(null)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${selected === null
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                        : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                    }`}
            >
                All Topics
            </button>
            {categories.map((category) => (
                <button
                    key={category}
                    onClick={() => onSelect(category)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${selected === category
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                        }`}
                >
                    {category}
                </button>
            ))}
        </div>
    );
}
