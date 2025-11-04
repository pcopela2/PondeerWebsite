import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import AppHeader from '@/components/AppHeader';
import LayoutClient from '@/components/LayoutClient';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Pondeer - Shop from Multiple Stores',
  description: 'Discover and shop products from multiple stores in one place',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col bg-gray-100">
            <AppHeader />
            <LayoutClient />
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
            <footer className="bg-gray-800 text-white text-center p-4">
              © {new Date().getFullYear()} Pondeer. All rights reserved.
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
