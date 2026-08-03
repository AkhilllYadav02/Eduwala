"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import api from '@/lib/api';

function AiHistoryContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email') || '';
  const { data: session } = useSession();
  const [email, setEmail] = useState(emailParam);
  const [isEmailSet, setIsEmailSet] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  React.useEffect(() => {
    if (session?.user?.email && !isEmailSet && !email) {
      setEmail(session.user.email);
      setIsEmailSet(true);
    }
    if (emailParam) {
      setEmail(emailParam);
      setIsEmailSet(true);
    }
  }, [session, emailParam, isEmailSet, email]);

  const fetchHistory = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await api.get(`/ai-counselor/history?email=${encodeURIComponent(email)}`);
      setHistory(res.data || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEmailSet && email) {
      fetchHistory();
    }
  }, [isEmailSet, email]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isEmailSet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50/50">
        <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full">
          <div className="w-16 h-16 bg-ed-blue-primary/10 text-ed-blue-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h2 className="text-2xl font-heading font-bold mb-3 text-gray-900 text-center">Conversation History</h2>
          <p className="mb-8 text-gray-500 text-center text-sm">Enter your email to view past AI counselling sessions</p>
          <form onSubmit={(e) => { e.preventDefault(); if (email) setIsEmailSet(true); }} className="flex flex-col space-y-4">
            <input
              type="email"
              required
              placeholder="Enter your email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="border border-gray-200 px-5 py-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-ed-blue-primary focus:border-transparent transition-all w-full text-center font-medium"
            />
            <button type="submit" className="bg-ed-blue-primary hover:bg-ed-accent-vibrant text-white px-5 py-3.5 rounded-xl font-bold tracking-wide transition-colors shadow-lg shadow-ed-blue-primary/25">
              View History
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-ed-blue-primary/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-ed-accent-vibrant/5 blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 md:px-8 md:py-12">
        {/* Header */}
        <div className="bg-gradient-to-r from-ed-blue-primary to-[#4635B1] rounded-2xl p-8 md:p-10 text-white shadow-xl relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <h1 className="text-3xl font-heading font-bold">Conversation History</h1>
            </div>
            <p className="text-white/80 font-medium">Your AI remembers every conversation to serve you better</p>
            <p className="text-white/60 text-sm mt-1">{email}</p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full mb-4"></div>
            <p className="text-gray-500 font-medium">Loading conversation history...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            </div>
            <h3 className="text-xl font-heading font-bold text-gray-800 mb-2">No conversations yet</h3>
            <p className="text-gray-500 mb-6">Start chatting with our AI counselor to build your history</p>
            <a href="/ai-counselor" className="inline-block px-6 py-3 bg-ed-blue-primary text-white rounded-xl font-bold hover:bg-[#372a8e] transition-colors shadow-lg shadow-ed-blue-primary/25">
              Start AI Counselling
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item, index) => (
              <div
                key={item.id || index}
                className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 overflow-hidden transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:-translate-y-0.5"
              >
                <button
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                  className="w-full text-left p-6 flex items-start gap-4"
                >
                  {/* Timeline dot */}
                  <div className="mt-1 flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-ed-blue-primary/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-ed-blue-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-1.5">
                      <h3 className="font-heading font-bold text-gray-900 text-lg truncate">{item.topic}</h3>
                      <svg className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-300 ${expandedId === item.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="font-medium">{formatDate(item.createdAt)}</span>
                      <span className="text-gray-300">•</span>
                      <span>{formatTime(item.createdAt)}</span>
                    </div>
                    {expandedId !== item.id && (
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">{item.summary}</p>
                    )}
                  </div>
                </button>

                {/* Expanded content */}
                {expandedId === item.id && (
                  <div className="px-6 pb-6 pt-0 ml-14 border-t border-gray-50">
                    <div className="bg-gray-50/80 rounded-xl p-5 mt-4">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">AI Summary</p>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{item.summary}</p>
                    </div>
                    <div className="mt-4 flex gap-3">
                      <a href="/ai-counselor" className="px-5 py-2.5 bg-ed-blue-primary text-white rounded-xl text-sm font-bold hover:bg-[#372a8e] transition-colors shadow-md shadow-ed-blue-primary/20">
                        Continue Chat
                      </a>
                      <a href={`/ai-profile?email=${encodeURIComponent(email)}`} className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors">
                        View Profile
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        {history.length > 0 && (
          <div className="mt-8 text-center">
            <a href="/ai-counselor" className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:border-ed-blue-primary/30 hover:text-ed-blue-primary transition-all shadow-sm hover:shadow-md">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
              Start New Conversation
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AiHistoryPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-slate-50/50"><div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full"></div></div>}>
      <AiHistoryContent />
    </Suspense>
  );
}
