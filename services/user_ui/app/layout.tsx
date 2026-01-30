import type { Metadata } from "next";
import "./globals.css";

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
            </body>
        </html>
    );
}
