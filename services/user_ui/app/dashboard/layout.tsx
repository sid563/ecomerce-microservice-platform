import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/providers/ThemeProvider';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
                    <Sidebar />
                    <div className="flex-1 ml-64 flex flex-col">
                        <Header />
                        <main className="flex-1 p-6">
                            {children}
                        </main>
                    </div>
                </div>
            </ThemeProvider>
        </AuthProvider>
    );
}
