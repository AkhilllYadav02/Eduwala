"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import api from '@/lib/api';

type Recommendation = {
  id: string;
  collegeName: string;
  courseName: string;
  matchScore: number;
  reasons: string[];
  fees?: string;
  location?: string;
  placementInfo?: string;
  createdAt: string;
};

function AiRecommendationsContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email') || '';
  const { data: session } = useSession();
  const [email, setEmail] = useState(emailParam);
  const [isEmailSet, setIsEmailSet] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);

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

  const fetchRecommendations = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await api.get(`/ai-counselor/recommendations?email=${encodeURIComponent(email)}`);
      setRecommendations(res.data || []);
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEmailSet && email) {
      fetchRecommendations();
    }
  }, [isEmailSet, email]);

  const getMatchColor = (score: number) => {
    if (score >= 90) return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-500' };
    if (score >= 75) return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', ring: 'ring-blue-500' };
    if (score >= 60) return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-500' };
    return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', ring: 'ring-gray-400' };
  };

  if (!isEmailSet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50/50">
        <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full">
          <div className="w-16 h-16 bg-ed-blue-primary/10 text-ed-blue-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>
          </div>
          <h2 className="text-2xl font-heading font-bold mb-3 text-gray-900 text-center">AI Recommendations</h2>
          <p className="mb-8 text-gray-500 text-center text-sm">Enter your email to view your personalized college recommendations</p>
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
              View Recommendations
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
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-ed-green-growth/5 blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 md:px-8 md:py-12">
        {/* Header */}
        <div className="bg-gradient-to-r from-ed-blue-primary to-[#4635B1] rounded-2xl p-8 md:p-10 text-white shadow-xl relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-ed-green-growth/20 rounded-full blur-2xl -ml-8 -mb-8"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>
              </div>
              <h1 className="text-3xl font-heading font-bold">AI Recommendations</h1>
            </div>
            <p className="text-white/80 font-medium">Personalized college matches based on your conversation with Eduwala AI</p>
            <p className="text-white/60 text-sm mt-1">{email}</p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full mb-4"></div>
            <p className="text-gray-500 font-medium">Finding your best matches...</p>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
            </div>
            <h3 className="text-xl font-heading font-bold text-gray-800 mb-2">No recommendations yet</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">Chat with our AI counselor to share your preferences. We'll generate personalized college recommendations for you.</p>
            <a href="/ai-counselor" className="inline-block px-6 py-3 bg-ed-blue-primary text-white rounded-xl font-bold hover:bg-[#372a8e] transition-colors shadow-lg shadow-ed-blue-primary/25">
              Start AI Counselling
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec, index) => {
              const matchColor = getMatchColor(rec.matchScore);
              return (
                <div
                  key={rec.id || index}
                  className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100 overflow-hidden transition-all hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 group"
                >
                  {/* Match score badge */}
                  <div className="relative p-6 pb-4">
                    <div className={`absolute top-4 right-4 px-3 py-1.5 rounded-lg text-sm font-bold border ${matchColor.bg} ${matchColor.text} ${matchColor.border}`}>
                      {Math.round(rec.matchScore)}% Match
                    </div>

                    <div className="pr-20">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">#{index + 1} Recommended</p>
                      <h3 className="font-heading font-bold text-gray-900 text-lg leading-tight mb-1">{rec.collegeName}</h3>
                      <p className="text-sm text-ed-blue-primary font-semibold">{rec.courseName}</p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="px-6 pb-4 space-y-3">
                    {(rec.fees || rec.location || rec.placementInfo) && (
                      <div className="grid grid-cols-2 gap-2">
                        {rec.fees && (
                          <div className="bg-gray-50 rounded-lg p-2.5">
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Fees</p>
                            <p className="text-sm font-bold text-gray-800">{rec.fees}</p>
                          </div>
                        )}
                        {rec.location && (
                          <div className="bg-gray-50 rounded-lg p-2.5">
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Location</p>
                            <p className="text-sm font-bold text-gray-800">{rec.location}</p>
                          </div>
                        )}
                        {rec.placementInfo && (
                          <div className="bg-gray-50 rounded-lg p-2.5 col-span-2">
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Placements</p>
                            <p className="text-sm font-bold text-gray-800">{rec.placementInfo}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Reasons */}
                  {rec.reasons && rec.reasons.length > 0 && (
                    <div className="px-6 pb-5">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Why recommended</p>
                      <ul className="space-y-1.5">
                        {rec.reasons.map((reason, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                            <svg className="w-4 h-4 text-ed-green-growth flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                            <span className="font-medium">{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Match bar */}
                  <div className="px-6 pb-5">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">AI Match Score</span>
                      <span className={`text-xs font-bold ${matchColor.text}`}>{Math.round(rec.matchScore)}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-ed-blue-primary to-ed-green-growth transition-all duration-1000 ease-out rounded-full"
                        style={{ width: `${rec.matchScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Actions */}
        {recommendations.length > 0 && (
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/ai-counselor" className="px-6 py-3 bg-ed-blue-primary text-white rounded-xl font-bold hover:bg-[#372a8e] transition-colors shadow-lg shadow-ed-blue-primary/25">
              Continue Chat Session
            </a>
            <a href={`/ai-handoff?email=${encodeURIComponent(email)}`} className="px-6 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold hover:border-ed-blue-primary/30 hover:text-ed-blue-primary transition-all shadow-sm hover:shadow-md">
              Talk to Human Counselor
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AiRecommendationsPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-slate-50/50"><div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full"></div></div>}>
      <AiRecommendationsContent />
    </Suspense>
  );
}
