import { getAllQuestions, getCategories } from '@/lib/supabase/questions';
import InterviewDeck from '@/components/InterviewDeck';
import Header from '@/components/Header';

export default async function StudyPage() {
    const questions = await getAllQuestions();
    const categories = await getCategories();

    return (
        <>
            <Header />
            <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <header className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 tracking-tight">
                            Flashcard <span className="text-indigo-600">Review</span>
                        </h1>
                        <p className="text-gray-500 font-medium">
                            Click cards to flip • Mark your progress • Shuffle to randomize
                        </p>
                    </header>

                    <InterviewDeck initialQuestions={questions} categories={categories} />

                    <footer className="mt-20 text-center text-gray-400 text-sm">
                        <p>© 2026 Interview Brain • Your learning companion</p>
                    </footer>
                </div>
            </main>
        </>
    );
}
