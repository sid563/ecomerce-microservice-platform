import Link from 'next/link';

export default function Home() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="text-center">
                <h1 className="text-5xl font-bold text-gray-900 mb-4">
                    Welcome to E-Commerce Platform
                </h1>
                <p className="text-xl text-gray-600 mb-8">
                    Microservices-based e-commerce with Next.js & Node.js
                </p>
                <div className="flex gap-4 justify-center">
                    <Link
                        href="/signup"
                        className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
                    >
                        Sign Up
                    </Link>
                    <Link
                        href="/login"
                        className="px-8 py-3 bg-white text-indigo-600 border-2 border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-semibold"
                    >
                        Login
                    </Link>
                </div>
            </div>
        </div>
    );
}
