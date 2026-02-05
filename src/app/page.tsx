import { getAllQuestions, getCategories } from '@/lib/supabase/questions';
import Dashboard from '@/components/Dashboard';
import Header from '@/components/Header';

export default async function Home() {
  const questions = await getAllQuestions();
  const categories = await getCategories();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <header className="text-center mb-12">
            <div className="inline-block px-4 py-1.5 mb-4 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold tracking-widest uppercase">
              Personal Learning Tool
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 tracking-tight">
              Interview <span className="text-indigo-600">Brain</span>
            </h1>
            <p className="text-gray-500 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
              Master your technical interview with interactive flashcards and progress tracking.
            </p>
          </header>

          <Dashboard questions={questions} categories={categories} />

          <footer className="mt-20 text-center text-gray-400 text-sm">
            <p>© 2026 Interview Brain • Your learning companion</p>
          </footer>
        </div>
      </main>
    </>
  );
}
