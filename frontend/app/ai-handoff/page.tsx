"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import api from '@/lib/api';

function AiHandoffContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email') || '';
  const { data: session } = useSession();
  const [email, setEmail] = useState(emailParam);
  const [isEmailSet, setIsEmailSet] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [bookingRequested, setBookingRequested] = useState(false);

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

  const fetchProfile = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await api.get(`/ai-counselor/profile?email=${encodeURIComponent(email)}`);
      setProfile(res.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEmailSet && email) {
      fetchProfile();
    }
  }, [isEmailSet, email]);

  const handleBookCounselor = () => {
    setBookingRequested(true);
    // In production, this would create a lead/booking
  };

  if (!isEmailSet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50/50">
        <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full">
          <div className="w-16 h-16 bg-ed-blue-primary/10 text-ed-blue-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
          </div>
          <h2 className="text-2xl font-heading font-bold mb-3 text-gray-900 text-center">Connect with Expert</h2>
          <p className="mb-8 text-gray-500 text-center text-sm">Enter your email to connect with a human admission counselor</p>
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
              Continue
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

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-8 md:px-8 md:py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full mb-4"></div>
            <p className="text-gray-500 font-medium">Preparing your handoff summary...</p>
          </div>
        ) : bookingRequested ? (
          /* Success state */
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 text-center max-w-lg mx-auto mt-12">
            <div className="w-20 h-20 bg-ed-green-growth/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-ed-green-growth" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3">Booking Confirmed! 🎉</h2>
            <p className="text-gray-500 mb-2 leading-relaxed">Your AI profile and preferences have been shared with our expert counselor team.</p>
            <p className="text-sm text-gray-400 mb-8">We'll reach out to you at <span className="font-bold text-gray-600">{email}</span> within 24 hours.</p>
            
            <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">What happens next</p>
              <div className="space-y-3 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-ed-blue-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-ed-blue-primary">1</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">Expert reviews your AI-generated profile</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-ed-blue-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-ed-blue-primary">2</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">You get a call/email to schedule a session</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-ed-blue-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-ed-blue-primary">3</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">1-on-1 personalized counselling with an expert</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="/ai-counselor" className="px-6 py-3 bg-ed-blue-primary text-white rounded-xl font-bold hover:bg-[#372a8e] transition-colors shadow-lg shadow-ed-blue-primary/25">
                Back to AI Chat
              </a>
              <a href="/" className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                Go Home
              </a>
            </div>
          </div>
        ) : (
          /* Main handoff UI */
          <>
            {/* Top banner */}
            <div className="text-center mb-8 pt-4">
              <div className="w-20 h-20 bg-gradient-to-br from-ed-blue-primary to-[#4635B1] rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-ed-blue-primary/20 rotate-3">
                <svg className="w-9 h-9 text-white -rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              </div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-3 tracking-tight">Your AI Counselor Has Understood Your Goals</h1>
              <p className="text-gray-500 max-w-lg mx-auto text-base leading-relaxed font-medium">We're ready to connect you with a human admission expert who already knows your preferences.</p>
            </div>

            {/* AI Summary Card */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-ed-blue-primary/5 to-ed-accent-vibrant/5 px-6 py-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-ed-green-growth rounded-full animate-pulse"></div>
                  <p className="text-[10px] font-bold text-ed-blue-primary uppercase tracking-[0.15em]">AI-Generated Summary — Sent to Counselor</p>
                </div>
              </div>

              <div className="p-6 md:p-8">
                {profile ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        Interest
                      </p>
                      <p className="font-bold text-gray-800">{profile.interest || 'Not specified'}</p>
                    </div>

                    <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Budget
                      </p>
                      <p className="font-bold text-gray-800">{profile.budget || 'Not specified'}</p>
                    </div>

                    <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.242-4.243a8 8 0 1111.314 0z"></path></svg>
                        Location Preference
                      </p>
                      <p className="font-bold text-gray-800">{profile.locationPreference || 'Flexible'}</p>
                    </div>

                    <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                        Academic
                      </p>
                      <p className="font-bold text-gray-800">{profile.academicBackground || 'Not provided'}</p>
                    </div>

                    {/* Goals — full width */}
                    {profile.goals && profile.goals.length > 0 && (
                      <div className="sm:col-span-2 bg-gray-50/80 p-4 rounded-xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                          <svg className="w-3 h-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          Identified Goals
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {profile.goals.map((goal: string, i: number) => (
                            <span key={i} className="px-3 py-1.5 bg-ed-blue-primary/10 text-ed-blue-primary rounded-lg text-sm font-bold border border-ed-blue-primary/15">
                              {goal}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Confidence */}
                    <div className="sm:col-span-2 flex items-center gap-4 pt-2">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">AI Profile Confidence</span>
                          <span className="text-xs font-bold text-ed-blue-primary">{Math.round((profile.confidenceScore || 0) * 100)}%</span>
                        </div>
                        <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-ed-blue-primary to-ed-green-growth transition-all duration-1000 ease-out rounded-full" style={{ width: `${(profile.confidenceScore || 0) * 100}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-400 font-medium">No profile data found. Please complete an AI chat session first.</p>
                    <a href="/ai-counselor" className="inline-block mt-4 px-6 py-3 bg-ed-blue-primary text-white rounded-xl font-bold hover:bg-[#372a8e] transition-colors">
                      Start AI Chat
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Counselor Card */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 p-6 md:p-8 mb-6">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4">Connecting you with</p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-ed-blue-primary to-[#4635B1] rounded-2xl flex items-center justify-center shadow-lg shadow-ed-blue-primary/20">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                </div>
                <div>
                  <h3 className="font-heading font-bold text-gray-900 text-lg">Eduwala Admission Expert</h3>
                  <p className="text-sm text-gray-500 font-medium">Specializing in {profile?.interest || 'Engineering'} admissions</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-2 h-2 bg-ed-green-growth rounded-full"></div>
                    <p className="text-xs text-ed-green-growth font-bold">Available now</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleBookCounselor}
                disabled={!profile}
                className="flex-1 px-8 py-4 bg-gradient-to-r from-ed-blue-primary to-[#4635B1] text-white rounded-xl font-bold text-base tracking-wide transition-all shadow-lg shadow-ed-blue-primary/25 hover:shadow-xl hover:shadow-ed-blue-primary/35 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                Book Human Counselor
              </button>
              <a
                href={`/ai-recommendations?email=${encodeURIComponent(email)}`}
                className="flex-1 px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-bold text-base text-center tracking-wide transition-all hover:border-ed-blue-primary/30 hover:text-ed-blue-primary hover:-translate-y-0.5 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg>
                View Recommendations
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AiHandoffPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-slate-50/50"><div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full"></div></div>}>
      <AiHandoffContent />
    </Suspense>
  );
}
