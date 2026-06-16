'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search, BookOpen, MessageSquare, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f4f4fb] to-white flex items-center justify-center p-4 md:p-8 overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      <div className="max-w-2xl w-full text-center relative z-10 space-y-8 md:space-y-12">
        {/* Animated 404 illustration */}
        <div className="relative flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
            className="relative"
          >
            <h1 className="text-8xl md:text-9xl font-black tracking-tight text-primary select-none opacity-20 filter blur-[1px]">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <h2 className="text-7xl md:text-8xl font-black tracking-tight bg-gradient-to-r from-primary via-[#8c85ff] to-primary bg-clip-text text-transparent drop-shadow-sm select-none">
                404
              </h2>
            </div>
          </motion.div>
        </div>

        {/* Text content */}
        <div className="space-y-3 md:space-y-4 px-4">
          <motion.h3 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight"
          >
            Oops! This page could not be found.
          </motion.h3>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-gray-500 text-sm md:text-base max-w-md mx-auto leading-relaxed"
          >
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable. Let's get you back on track!
          </motion.p>
        </div>

        {/* Dynamic Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="max-w-md mx-auto px-4"
        >
          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-400 group-focus-within:text-primary transition-colors" />
            </div>
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search careers, courses or skills..."
              className="w-full h-12 pl-11 pr-24 rounded-xl bg-white border border-gray-200 focus:border-primary/40 focus:ring-4 focus:ring-primary/8 shadow-sm text-sm text-gray-700 placeholder:text-gray-400 transition-all"
            />
            <Button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 h-9 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-xs transition-all"
            >
              Search
            </Button>
          </form>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-3 px-4"
        >
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="w-full sm:w-auto rounded-xl px-6 h-12 font-bold text-sm border-2 border-gray-200 bg-white hover:border-primary/20 hover:bg-primary/5 text-gray-700 hover:text-primary flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <ArrowLeft size={16} />
            Go Back
          </Button>
          <Link href="/" className="w-full sm:w-auto">
            <Button className="w-full rounded-xl px-6 h-12 bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/25 flex items-center justify-center gap-2 transition-all">
              <Home size={16} />
              Go to Homepage
            </Button>
          </Link>
        </motion.div>

        {/* Recommended Links Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="pt-6 border-t border-gray-100 max-w-lg mx-auto px-4"
        >
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Popular destinations</p>
          <div className="grid grid-cols-2 gap-3 text-left">
            <Link 
              href="/courses" 
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all"
            >
              <div className="p-2 bg-indigo-50 rounded-lg text-primary">
                <BookOpen size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">Explore Courses</p>
                <p className="text-[10px] text-gray-400">View available programs</p>
              </div>
            </Link>
            <Link 
              href="/contact" 
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all"
            >
              <div className="p-2 bg-green-50 rounded-lg text-green-600">
                <MessageSquare size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">Contact Support</p>
                <p className="text-[10px] text-gray-400">Get in touch with us</p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
