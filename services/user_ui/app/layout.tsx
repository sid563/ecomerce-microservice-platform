import type { Metadata } from "next";
import "./globals.css";
import { NotificationTester } from "@/components/NotificationTester";

export const metadata: Metadata = {
    title: "E-Commerce Platform",
    description: "Microservices-based e-commerce platform",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">
                {children}
                <NotificationTester />
            </body>
        </html>
    );
}
