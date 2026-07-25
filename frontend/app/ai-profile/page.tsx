"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function AiProfileContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get('email') || '';
  const [email, setEmail] = useState(emailParam);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isFetched, setIsFetched] = useState(false);

  const fetchProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/next-api/ai-counselor/profile?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setIsFetched(true);
    }
  };

  useEffect(() => {
    if (emailParam) {
      fetchProfile();
    }
  }, [emailParam]);

  if (!isFetched) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50/50">
        <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-md w-full">
          <div className="w-16 h-16 bg-ed-blue-primary/10 text-ed-blue-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z"></path></svg>
          </div>
          <h2 className="text-2xl font-heading font-bold mb-3 text-gray-900 text-center">View AI Profile</h2>
          <p className="mb-8 text-gray-500 text-center text-sm">Enter your email to view your personalized counselor insights</p>
          <form onSubmit={fetchProfile} className="flex flex-col space-y-4">
            <input 
              type="email" 
              required 
              placeholder="Enter your email address" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="border border-gray-200 px-5 py-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-ed-blue-primary focus:border-transparent transition-all w-full text-center font-medium" 
            />
            <button type="submit" disabled={loading} className="bg-ed-blue-primary hover:bg-ed-accent-vibrant text-white px-5 py-3.5 rounded-xl font-bold tracking-wide transition-colors shadow-lg shadow-ed-blue-primary/25">
              {loading ? 'Loading Insights...' : 'View Profile'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-gray-50/50"><div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-secondary rounded-t-3xl p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-heading font-bold mb-2">Student Intelligence Profile</h1>
            <p className="text-lg opacity-90 font-medium">Continuously updated by Eduwala AI for: <span className="font-bold">{email}</span></p>
          </div>
        </div>
        
        <div className="bg-white p-10 rounded-b-3xl shadow-xl border border-gray-100/50 border-t-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center">
                  <svg className="w-5 h-5 text-ed-blue-primary mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                  Academic Background
                </h3>
                <p className="text-gray-700 font-medium">{profile?.academicBackground || 'Not provided yet'}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center">
                  <svg className="w-5 h-5 text-ed-blue-primary mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                  Career Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile?.interest ? (
                    <span className="px-4 py-2 bg-ed-blue-primary/10 text-ed-blue-primary rounded-full text-sm font-bold border border-ed-blue-primary/20">{profile.interest}</span>
                  ) : (
                    <span className="text-gray-400 font-medium italic">No interests identified yet</span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center">
                  <svg className="w-5 h-5 text-ed-blue-primary mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                  Constraints & Preferences
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-xs">Budget</span>
                    <span className="text-gray-900 font-bold">{profile?.budget || '--'}</span>
                  </div>
                  <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-xs">Location</span>
                    <span className="text-gray-900 font-bold">{profile?.locationPreference || '--'}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-heading font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center">
                  <svg className="w-5 h-5 text-ed-blue-primary mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                  Primary Goals
                </h3>
                {profile?.goals && profile.goals.length > 0 ? (
                   <ul className="space-y-3">
                     {profile.goals.map((g: string, i: number) => (
                       <li key={i} className="flex items-start space-x-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                         <span className="text-ed-blue-primary mt-0.5">•</span>
                         <span className="text-gray-800 font-medium">{g}</span>
                       </li>
                     ))}
                   </ul>
                ) : (
                  <p className="text-gray-400 font-medium italic">No specific goals identified yet</p>
                )}
              </div>
            </div>
            
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center space-x-4 w-full md:w-auto">
              <div className="w-12 h-12 rounded-full bg-gradient-secondary flex items-center justify-center shadow-lg shadow-ed-blue-primary/20">
                <span className="text-white font-bold tracking-wider">AI</span>
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Confidence Score</p>
                  <span className="font-bold text-ed-blue-primary ml-4">{Math.round((profile?.confidenceScore || 0) * 100)}%</span>
                </div>
                <div className="w-48 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-primary transition-all duration-1000 ease-out" style={{ width: `${(profile?.confidenceScore || 0) * 100}%` }}></div>
                </div>
              </div>
            </div>
            
            <a href="/ai-counselor" className="w-full md:w-auto px-8 py-4 bg-ed-blue-primary text-white rounded-xl hover:bg-ed-accent-vibrant transition-colors font-bold tracking-wide text-center shadow-lg shadow-ed-blue-primary/25">
              Continue Chat Session
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AiProfilePage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center bg-gray-50/50"><div className="animate-spin h-10 w-10 border-4 border-ed-blue-primary border-t-transparent rounded-full"></div></div>}>
      <AiProfileContent />
    </Suspense>
  );
}
