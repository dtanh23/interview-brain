import AuthForm from '@/components/AuthForm';
import { Brain } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
    title: 'Sign Up - Interview Brain',
    description: 'Create your Interview Brain account',
};

export default function SignupPage() {
    return (
        <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
            <Link href="/" className="flex items-center gap-2 mb-8 group">
                <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow">
                    <Brain className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-black text-gray-900 tracking-tight">
                    Interview<span className="text-indigo-600">Brain</span>
                </span>
            </Link>

            <AuthForm mode="signup" />

            <p className="mt-8 text-sm text-gray-400">
                Start your interview preparation journey
            </p>
        </main>
    );
}
