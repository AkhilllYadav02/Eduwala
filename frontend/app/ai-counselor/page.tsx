"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import ReactMarkdown from 'react-markdown';
import api from '@/lib/api';

const AiWaveIcon = ({ isAnimating = false, className = "w-[1.75rem] h-[1.75rem]" }: { isAnimating?: boolean, className?: string }) => (
  <div className={`relative rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 shadow-[0_3px_8px_-2px_rgba(22,82,240,0.35),inset_0_-1px_3px_rgba(22,82,240,0.08),inset_0_2px_4px_rgba(255,255,255,0.7)] ${className}`} 
       style={{ background: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #eaf1ff 45%, #dbe9ff 100%)' }}>
    <style>{`
      @keyframes ai-wave {
        0%, 100% { transform: scaleY(0.4); opacity: 0.55; }
        50% { transform: scaleY(1); opacity: 1; }
      }
      .ai-bar {
        width: 2px;
        border-radius: 4px;
        background: linear-gradient(180deg, #4f8dfd, #1652f0);
        transition: transform 0.3s ease, opacity 0.3s ease;
      }
      .ai-bar.animating {
        animation: ai-wave 1.2s ease-in-out infinite;
      }
      .ai-bar.static {
        transform: scaleY(0.7);
        opacity: 0.8;
      }
    `}</style>
    <div className="flex items-center gap-[2px] h-full">
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '35%', animationDelay: '-1.1s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '60%', animationDelay: '-0.9s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '80%', animationDelay: '-0.7s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '55%', animationDelay: '-0.5s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '70%', animationDelay: '-0.3s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '45%', animationDelay: '-0.1s' }}></span>
      <span className={`ai-bar ${isAnimating ? 'animating' : 'static'}`} style={{ height: '65%', animationDelay: '0.1s' }}></span>
    </div>
  </div>
);

export default function AiCounselorPage() {
  const [messages, setMessages] = useState<{role: string, content: string, recommendations?: any[]}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [isEmailSet, setIsEmailSet] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  const { data: session } = useSession();

  React.useEffect(() => {
    if (session?.user?.email && !isEmailSet && !email) {
      setEmail(session.user.email);
      setIsEmailSet(true);
    }
  }, [session, isEmailSet, email]);

  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Your browser doesn't support speech recognition. Please try Chrome.");
      return;
    }
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    
    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map(result => result.transcript)
        .join('');
        
      setInput(transcript);
    };
    
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      setIsVoiceMode(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
      // Auto submit logic
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      document.getElementById('chat-form')?.dispatchEvent(submitEvent);
    };
    
    recognition.start();
  };

  const handleSendText = async (textToSend: string) => {
    if (!textToSend.trim() || !isEmailSet) return;

    const userMessage = textToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const AI_AGENT_URL = process.env.NEXT_PUBLIC_AI_AGENT_URL || 'http://localhost:8000';
      const response = await fetch(`${AI_AGENT_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: email,
          message: userMessage
        })
      });

      const data = await response.json();
      
      setMessages(prev => [...prev, { role: 'ai', content: data.response, recommendations: data.recommended_colleges }]);
      setProfile(data.profile);
      
      // Save the updated profile to backend
      await api.post('/ai-counselor/profile', { ...data.profile, email, confidenceScore: data.confidence_score });
      
      // Save conversation summary when confidence is meaningful
      if (data.confidence_score > 0.3) {
        try {
          await api.post('/ai-counselor/history', {
            email,
            topic: userMessage.slice(0, 80) + (userMessage.length > 80 ? '...' : ''),
            summary: `Student: ${userMessage}\n\nAI Counselor: ${data.response.slice(0, 300)}${data.response.length > 300 ? '...' : ''}`,
          });
        } catch (historyError) {
          console.error('Failed to save conversation summary:', historyError);
        }
      }
      
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e?: React.FormEvent | Event) => {
    if (e && e.preventDefault) e.preventDefault();
    await handleSendText(input);
  };

  return (
    <div 
      className="flex h-screen w-full bg-slate-50 font-sans overflow-hidden relative"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(70,53,177,0.04) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(70,53,177,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px'
      }}
    >
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-ed-blue-primary/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-ed-accent-vibrant/10 blur-[120px] pointer-events-none"></div>
      
      {/* Side Panel for Profile (Visible on large screens) */}
      <div className="hidden xl:flex flex-col w-[300px] border-r border-white/50 bg-white/40 backdrop-blur-xl shadow-[4px_0_24px_rgba(0,0,0,0.02)] overflow-y-auto z-10">
        <div className="p-6 pb-4 border-b border-white/50 sticky top-0 bg-white/40 backdrop-blur-xl z-10">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-ed-green-growth rounded-full animate-pulse shadow-[0_0_8px_rgba(var(--color-ed-green-growth),0.8)]"></div>
            <p className="text-[9px] text-ed-blue-primary uppercase tracking-[0.15em] font-bold">Live Sync Active</p>
          </div>
          <h2 className="font-heading font-extrabold text-xl text-gray-900 tracking-tight">AI Insights</h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">Your dynamic profile</p>
        </div>
        
        <div className="p-6 pt-5">
        {profile ? (
          <div className="space-y-4">
             <div className="bg-white/60 p-4 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
               <div className="flex items-center gap-2 mb-1.5">
                 <div className="w-5 h-5 rounded-full bg-ed-blue-primary/10 flex items-center justify-center">
                   <svg className="w-3 h-3 text-ed-blue-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                 </div>
                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Interests</p>
               </div>
               <p className="font-semibold text-gray-800 leading-snug text-sm">{profile.interest || 'Exploring...'}</p>
             </div>
             
             <div className="bg-white/60 p-4 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
               <div className="flex items-center gap-2 mb-1.5">
                 <div className="w-5 h-5 rounded-full bg-ed-green-growth/10 flex items-center justify-center">
                   <svg className="w-3 h-3 text-ed-green-growth" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                 </div>
                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Budget</p>
               </div>
               <p className="font-semibold text-gray-800 leading-snug text-sm">{profile.budget || 'Not specified'}</p>
             </div>
             
             <div className="bg-white/60 p-4 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
               <div className="flex items-center gap-2 mb-1.5">
                 <div className="w-5 h-5 rounded-full bg-ed-accent-vibrant/10 flex items-center justify-center">
                   <svg className="w-3 h-3 text-ed-accent-vibrant" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.242-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 </div>
                 <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Location</p>
               </div>
               <p className="font-semibold text-gray-800 leading-snug text-sm">{profile.locationPreference || 'Anywhere'}</p>
             </div>
             
             <div className="pt-3">
               <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 px-1">Extracted Goals</p>
               {profile.goals && profile.goals.length > 0 ? (
                 <ul className="space-y-2.5">
                   {profile.goals.map((g: string, i: number) => (
                     <li key={i} className="flex items-start text-xs font-medium text-gray-700 bg-white/80 p-3 rounded-xl border border-white shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                       <span className="text-ed-blue-primary mr-2.5 text-base leading-none">•</span>
                       <span className="leading-snug pt-0.5">{g}</span>
                     </li>
                   ))}
                 </ul>
               ) : (
                 <p className="text-xs font-medium text-gray-400 italic bg-white/50 p-5 rounded-xl text-center border border-white border-dashed">Chat to reveal goals</p>
               )}
             </div>
             
             <div className="pt-6 mt-3 border-t border-gray-200/50">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">AI Confidence</span>
                 <span className="text-xs font-bold text-ed-blue-primary bg-ed-blue-primary/10 px-2 py-0.5 rounded-md">{Math.round((profile?.confidenceScore || 0) * 100)}%</span>
               </div>
               <div className="h-2 w-full bg-gray-200/50 rounded-full overflow-hidden shadow-inner">
                 <div className="h-full bg-gradient-primary transition-all duration-1000 ease-out relative" style={{width: `${Math.round((profile?.confidenceScore || 0) * 100)}%`}}>
                   <div className="absolute inset-0 bg-white/20 w-full h-full animate-[scroll_2s_linear_infinite]" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }}></div>
                 </div>
               </div>
             </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 mt-16 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center mb-5 relative">
              <div className="absolute inset-0 rounded-full border border-dashed border-gray-300 animate-[spin_10s_linear_infinite]"></div>
              <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            </div>
            <p className="font-bold text-gray-500 text-base">No profile data yet</p>
            <p className="text-xs mt-1.5 text-gray-400 font-medium max-w-[160px] mx-auto leading-relaxed">Start a conversation to build your profile</p>
          </div>
        )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div 
        className="flex flex-col flex-1 h-full relative z-10 shadow-2xl shadow-black/5 bg-white/70 backdrop-blur-3xl border-l border-white/50"
        style={{
          backgroundImage: 'radial-gradient(rgba(70,53,177,0.08) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px'
        }}
      >

        {/* Chat Area */}
        <div ref={chatContainerRef} className="flex-1 px-5 pt-5 pb-2 md:px-8 md:pt-8 md:pb-4 overflow-y-auto scroll-smooth no-scrollbar flex flex-col">
          <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col">
          {!isEmailSet ? (
            <div className="flex flex-col items-center justify-center h-full w-full max-w-sm mx-auto">
              <div className="bg-white p-8 rounded-[1.5rem] shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] w-full text-center border border-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-ed-blue-primary/5 rounded-full blur-xl -mr-8 -mt-8"></div>
                <div className="w-16 h-16 bg-gradient-to-br from-ed-blue-primary/10 to-ed-accent-vibrant/10 text-ed-blue-primary rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm rotate-3 relative z-10">
                  <svg className="w-8 h-8 -rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <h2 className="text-2xl font-heading font-extrabold mb-2 text-gray-900 tracking-tight relative z-10">Welcome to Eduwala</h2>
                <p className="mb-6 text-gray-500 text-sm font-medium leading-relaxed relative z-10">Enter your email to start your counseling session. We'll save your preferences.</p>
                <form onSubmit={(e) => { e.preventDefault(); if (email) setIsEmailSet(true); }} className="flex flex-col space-y-3 relative z-10">
                  <input 
                    type="email" 
                    required 
                    placeholder="name@example.com" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    className="bg-gray-50/50 border border-gray-200/80 px-5 py-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-ed-blue-primary/10 focus:border-ed-blue-primary transition-all w-full text-center text-sm font-semibold text-gray-800 placeholder-gray-400" 
                  />
                  <button type="submit" className="bg-gradient-to-r from-ed-blue-primary to-[#4635B1] hover:to-ed-accent-vibrant text-white px-5 py-3 rounded-xl text-sm font-bold tracking-wide transition-all shadow-lg shadow-ed-blue-primary/30 hover:shadow-xl hover:shadow-ed-blue-primary/40 hover:-translate-y-0.5 active:translate-y-0">
                    Start Session
                  </button>
                </form>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center mt-16 mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div className="w-20 h-20 bg-gradient-secondary rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-ed-blue-primary/20 rotate-6 hover:rotate-12 transition-transform duration-500 cursor-default">
                 <span className="text-3xl -rotate-6">✨</span>
              </div>
              <h2 className="text-3xl font-heading font-extrabold text-gray-900 mb-3 tracking-tight">Hello there! 👋</h2>
              <p className="text-gray-500 max-w-sm mx-auto text-base leading-relaxed font-medium mb-8">I'm your AI admission counselor. I can help you understand your career goals and find the perfect college path for you.</p>
              
              <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
                {[
                  "I want to pursue an MS in CS abroad 🌍", 
                  "Help me decide between MBA and MS 🤔", 
                  "What colleges fit my profile? 🎓", 
                  "I need help finding my career path 🚀"
                ].map((q, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSendText(q)}
                    className="px-5 py-3 bg-white border border-gray-100 text-gray-600 text-sm font-semibold rounded-[1.25rem] hover:border-ed-blue-primary/30 hover:bg-ed-blue-primary/5 hover:text-ed-blue-primary shadow-[0_4px_15px_-5px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_25px_-5px_rgba(70,53,177,0.15)] transition-all text-left hover:-translate-y-0.5"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div className="space-y-6 w-full flex flex-col">
          {messages.map((msg, index) => (
            <div key={index} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              {msg.role !== 'user' && (
                <div className="mr-3 mt-0.5 shrink-0">
                  <AiWaveIcon />
                </div>
              )}
              
              <div className={`flex flex-col gap-3 w-full max-w-[95%] md:max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                
                {/* Text Bubble */}
                <div className={`flex ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {msg.role === 'user' && (
                    <div className="ml-3 mt-0.5 shrink-0">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-gray-200 to-gray-100 flex items-center justify-center shadow-sm border border-white">
                        <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                      </div>
                    </div>
                  )}
                  <div 
                    className={`relative px-5 py-3.5 text-sm font-medium leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'text-gray-800 rounded-[1.25rem] rounded-tr-sm shadow-[0_4px_15px_-5px_rgba(22,82,240,0.15)] border-2 border-transparent' 
                        : 'bg-white text-gray-800 rounded-[1.25rem] rounded-tl-sm border border-gray-100 shadow-[0_3px_10px_-3px_rgba(0,0,0,0.05)]'
                    }`}
                    style={msg.role === 'user' ? { background: 'linear-gradient(white, white) padding-box, linear-gradient(135deg, #4f8dfd, #1652f0) border-box' } : undefined}
                  >
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <ReactMarkdown
                        components={{
                          p: ({node, ...props}) => <p className="mb-3 last:mb-0 leading-relaxed" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-3 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-3 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="text-gray-700" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-gray-900" {...props} />,
                          h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4 text-gray-900" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-3 text-gray-900" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-base font-bold mb-2 mt-2 text-gray-900" {...props} />,
                          table: ({node, ...props}) => <div className="overflow-x-auto mb-4 border rounded-lg"><table className="min-w-full divide-y divide-gray-200" {...props} /></div>,
                          thead: ({node, ...props}) => <thead className="bg-gray-50" {...props} />,
                          th: ({node, ...props}) => <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider border-b" {...props} />,
                          td: ({node, ...props}) => <td className="px-4 py-3 text-sm text-gray-700 border-b border-gray-100" {...props} />,
                          a: ({node, ...props}) => <a className="text-ed-blue-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer" {...props} />
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    )}
                  </div>
                </div>

                {/* College Recommendations Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="flex w-full overflow-x-auto pb-4 gap-4 scroll-smooth no-scrollbar" style={{ scrollSnapType: 'x mandatory' }}>
                    {msg.recommendations.map((college: any, idx: number) => (
                      <div key={idx} className="shrink-0 w-[280px] bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col snap-start hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="h-24 bg-gradient-to-br from-ed-blue-primary/10 to-ed-accent-vibrant/10 flex items-center justify-center p-4">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                             <span className="text-xl font-bold text-ed-blue-primary">{college.title?.[0] || '🎓'}</span>
                          </div>
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <h4 className="font-bold text-gray-900 text-base leading-tight mb-1 line-clamp-2">{college.title || college.name}</h4>
                          <p className="text-xs font-medium text-gray-500 mb-3 line-clamp-1">{college.institution || 'Top Institution'}</p>
                          
                          <div className="space-y-1.5 mb-4">
                            {(college.fees || college.price) && (
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400 font-medium">Fees</span>
                                <span className="font-semibold text-gray-700">₹{Number(college.fees || college.price || 0).toLocaleString()}</span>
                              </div>
                            )}
                            {(college.duration || college.level) && (
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-400 font-medium">Details</span>
                                <span className="font-semibold text-gray-700 capitalize">{college.duration || college.level}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="mt-auto pt-3 border-t border-gray-100 flex gap-2">
                            <a href={`/courses/${college.id}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 text-center bg-ed-blue-primary text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors">Apply</a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="mr-3 mt-0.5">
                <AiWaveIcon isAnimating={true} />
              </div>
              <div className="bg-white border border-gray-100 text-gray-800 rounded-[1.25rem] rounded-tl-sm px-4 py-3 flex space-x-2 items-center shadow-[0_3px_10px_-3px_rgba(0,0,0,0.05)] h-[44px]">
                <div className="w-1.5 h-1.5 bg-ed-blue-primary/40 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-ed-blue-primary/60 rounded-full animate-bounce" style={{animationDelay: '0.15s'}}></div>
                <div className="w-1.5 h-1.5 bg-ed-blue-primary/80 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
              </div>
            </div>
          )}
          </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="px-4 py-3 md:px-6 md:pt-4 md:pb-3 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-10 relative shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.03)]">
          
          

          <form id="chat-form" onSubmit={sendMessage} className="flex max-w-4xl mx-auto relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isEmailSet ? "E.g., I want to do AI but don't know which college..." : "Please enter your email first..."}
              className="flex-1 w-full bg-white border border-gray-200/80 rounded-full pl-5 sm:pl-6 pr-[6rem] py-3.5 focus:outline-none focus:ring-4 focus:ring-ed-blue-primary/10 focus:border-ed-blue-primary transition-all text-[13px] sm:text-sm font-medium text-gray-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02),0_5px_20px_rgba(0,0,0,0.03)] group-hover:shadow-[inset_0_2px_4px_rgba(0,0,0,0.02),0_5px_20px_rgba(0,0,0,0.06)] truncate"
              disabled={loading || !isEmailSet}
            />
            <button
              type="button"
              onClick={() => {
                if (!isVoiceMode) setIsVoiceMode(true);
                if (!isListening) startListening();
              }}
              className={`absolute right-14 top-1/2 -translate-y-1/2 p-2 transition-colors disabled:opacity-40 ${isListening || isVoiceMode ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-ed-blue-primary'}`}
              disabled={!isEmailSet || loading}
              title="Use microphone"
            >
              <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
            <button 
              type="submit" 
              disabled={loading || !input.trim() || !isEmailSet}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-ed-blue-primary text-white rounded-full flex items-center justify-center hover:bg-[#1140cc] disabled:opacity-40 disabled:hover:bg-ed-blue-primary transition-all shadow-md shadow-ed-blue-primary/20 hover:shadow-lg hover:shadow-ed-blue-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:transform-none disabled:shadow-none"
            >
              <svg className="w-5 h-5 relative -top-[1px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </form>
          <div className="text-center mt-2">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Eduwala AI can make mistakes. Verify important info.</p>
          </div>
        </div>
      </div>

      {/* Full Screen Voice Mode Overlay */}
      {isVoiceMode && (
        <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-white/80 backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-500">
          <div className="relative flex flex-col items-center">
             <div className="w-40 h-40 flex items-center justify-center bg-ed-blue-primary/5 rounded-full mb-10 relative">
               {isListening && <div className="absolute inset-0 rounded-full border border-ed-blue-primary/20 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>}
               <div style={{ transform: 'scale(4)' }}>
                 <AiWaveIcon isAnimating={isListening || loading} />
               </div>
             </div>
             <h3 className="text-3xl font-bold text-gray-800 mb-3 tracking-tight">{isListening ? 'Listening...' : loading ? 'Thinking...' : 'Voice Mode'}</h3>
             <p className="text-base font-medium text-gray-500 mb-10 max-w-[300px] text-center">
               {isListening ? "Speak now, I'm listening to your goals" : loading ? "Analyzing your response..." : "Ready when you are"}
             </p>
             <button 
               onClick={() => { setIsVoiceMode(false); if (isListening) setIsListening(false); }}
               className="px-8 py-3 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-full font-bold transition-colors shadow-sm"
             >
               Close Voice Mode
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
