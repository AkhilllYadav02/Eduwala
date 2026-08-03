'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Home, BookOpen, PhoneCall, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { BookCallbackDialog } from './BookCallbackDialog';

export function MobileBottomNav() {
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [isCallbackOpen, setIsCallbackOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY < 10) {
                setIsVisible(true);
            } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
                // scrolling down
                setIsVisible(false);
            } else if (currentScrollY < lastScrollY) {
                // scrolling up
                setIsVisible(true);
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    // Hide bottom nav on course details page as it may conflict with course-specific sticky CTAs
    const isCourseDetailsPage = pathname?.startsWith('/courses/') && pathname !== '/courses';

    if (isCourseDetailsPage) {
        return (
            <BookCallbackDialog 
                isOpen={isCallbackOpen} 
                onClose={() => setIsCallbackOpen(false)} 
            />
        );
    }

    return (
        <>
            <div
                className={`fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-[0_-5px_15px_rgba(0,0,0,0.05)] transition-transform duration-300 md:hidden flex justify-around items-center h-16 px-4 ${
                    isVisible ? 'translate-y-0' : 'translate-y-full'
                }`}
            >
                <Link href="/" className={`p-3 rounded-full transition-colors ${pathname === '/' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-indigo-600'}`}>
                    <Home size={22} />
                </Link>
                <Link href="/courses" className={`p-3 rounded-full transition-colors ${pathname === '/courses' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-indigo-600'}`}>
                    <BookOpen size={22} />
                </Link>
                <button 
                    onClick={() => setIsCallbackOpen(true)}
                    className="p-3 rounded-full transition-colors text-gray-400 hover:text-indigo-600"
                >
                    <PhoneCall size={22} />
                </button>
                <Link href="/dashboard" className={`p-3 rounded-full transition-colors ${pathname === '/dashboard' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400 hover:text-indigo-600'}`}>
                    <User size={22} />
                </Link>
            </div>
            
            <BookCallbackDialog 
                isOpen={isCallbackOpen} 
                onClose={() => setIsCallbackOpen(false)} 
            />
        </>
    );
}
