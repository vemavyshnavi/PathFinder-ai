
import React, { useState, useEffect } from 'react';
import { Search, Loader2, Compass, ArrowRight, MessageCircle, Send, Zap, Trophy, Lightbulb, X, HelpCircle, Briefcase, Map, CheckCircle2 } from 'lucide-react';
import { exploreSkill, getQuickAdvice } from './services/geminiService';
import { SkillExploration, ChatMessage } from './types';
import IconWrapper from './components/IconWrapper';

const App: React.FC = () => {
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [exploration, setExploration] = useState<SkillExploration | null>(null);
  const [activeTab, setActiveTab] = useState<'applications' | 'roadmap' | 'experiment' | 'internships'>('applications');
  
  // Chat features
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);

  // Auto-open chat when experiment tab is selected
  useEffect(() => {
    if (activeTab === 'experiment' && exploration) {
      setIsChatOpen(true);
    }
  }, [activeTab, exploration]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!skillInput.trim()) return;

    setLoading(true);
    try {
      const data = await exploreSkill(skillInput);
      setExploration(data);
      setChatHistory([]); 
      setIsChatOpen(true);
      setActiveTab('applications');
    } catch (error) {
      console.error("Exploration failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !exploration) return;

    const userMsg: ChatMessage = { role: 'user', content: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatting(true);

    try {
      const response = await getQuickAdvice(exploration.skill, chatInput, exploration.internships);
      const assistantMsg: ChatMessage = { role: 'assistant', content: response };
      setChatHistory(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Chat failed", error);
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="py-8 flex items-center justify-between">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.location.reload()}>
          <div className="p-2 bg-blue-600 rounded-lg group-hover:rotate-12 transition-transform shadow-lg shadow-blue-900/40">
            <Compass className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Pathfinder<span className="text-blue-500">AI</span></h1>
        </div>
        <div className="hidden md:block text-slate-400 text-sm font-medium">
          Hands-on <ArrowRight className="inline w-3 h-3 mx-1" /> Career Direction
        </div>
      </header>

      {/* Hero / Search Section */}
      {!exploration && !loading && (
        <section className="mt-20 text-center max-w-3xl mx-auto">
          <h2 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Stop guessing. <br />
            <span className="gradient-text">Start doing.</span>
          </h2>
          <p className="text-slate-400 text-xl mb-12 max-w-2xl mx-auto">
            Try real experiments designed to show you if a career actually fits your energy.
          </p>
          <form onSubmit={handleSearch} className="relative max-w-xl mx-auto group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
            <div className="relative">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="What interests you? (e.g. Robotics, Psychology, Music)"
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-5 px-6 pr-16 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-2xl"
              />
              <button
                type="submit"
                className="absolute right-3 top-3 p-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition-all hover:scale-105"
              >
                <Search className="w-6 h-6" />
              </button>
            </div>
          </form>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {['UI Design', 'Marine Biology', 'Game Dev', 'Public Policy'].map(skill => (
              <button
                key={skill}
                onClick={() => { setSkillInput(skill); handleSearch(); }}
                className="px-4 py-2 rounded-full border border-slate-700 hover:border-blue-500/50 hover:bg-slate-800 transition-colors text-sm text-slate-400"
              >
                {skill}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Loading State */}
      {loading && (
        <div className="mt-40 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <Compass className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <p className="text-slate-400 text-lg animate-pulse font-medium">Finding real-world applications for {skillInput}...</p>
        </div>
      )}

      {/* Results Section */}
      {exploration && !loading && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold mb-3 capitalize tracking-tight">{exploration.skill}</h2>
            <p className="text-xl text-slate-300 italic mb-10 max-w-2xl mx-auto opacity-90">"{exploration.hook}"</p>
            
            <div className="max-w-md mx-auto relative group">
                 <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Try another skill..."
                    className="w-full bg-slate-800/40 border border-slate-700 rounded-full py-2.5 px-5 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
                  />
                  <button onClick={() => handleSearch()} className="absolute right-3 top-2 p-1 text-slate-500 hover:text-white transition-colors">
                    <Search className="w-4 h-4" />
                  </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center border-b border-slate-800 sticky top-0 bg-[#0f172a]/80 backdrop-blur-md z-40">
            <div className="flex gap-2 md:gap-8 overflow-x-auto no-scrollbar py-2">
              {(['applications', 'roadmap', 'experiment', 'internships'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 px-4 text-sm font-semibold transition-all relative flex items-center gap-2 whitespace-nowrap rounded-t-lg hover:bg-slate-800/40 ${
                    activeTab === tab ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab === 'applications' && <Zap className="w-4 h-4" />}
                  {tab === 'roadmap' && <Map className="w-4 h-4" />}
                  {tab === 'experiment' && <Lightbulb className="w-4 h-4" />}
                  {tab === 'internships' && <Briefcase className="w-4 h-4" />}
                  {tab === 'experiment' ? 'The Experiment' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.8)]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[500px]">
            {activeTab === 'applications' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {exploration.applications.map((app, idx) => (
                  <div key={idx} className="glass-panel p-8 rounded-[2rem] shine-effect group hover:-translate-y-2 transition-all duration-300">
                    <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600/20 transition-colors border border-blue-500/20">
                      <IconWrapper name={app.icon} className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 group-hover:text-blue-400 transition-colors">{app.title}</h3>
                    <p className="text-slate-400 mb-8 leading-relaxed text-sm md:text-base">{app.description}</p>
                    <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/50">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-blue-500" /> Core Mechanism
                      </h4>
                      <p className="text-sm text-slate-300 leading-snug">{app.howItWorks}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'roadmap' && (
              <div className="max-w-3xl mx-auto py-8">
                {exploration.roadmap.map((stage, idx) => (
                  <div key={idx} className="flex gap-8 group mb-2 last:mb-0">
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-all duration-500 ${
                        idx === 0 ? 'bg-blue-600 border-blue-400 shadow-lg shadow-blue-900/40' : 'border-slate-800 bg-slate-900 group-hover:border-blue-500/50 group-hover:scale-110'
                      }`}>
                        <span className="text-lg font-bold">{idx + 1}</span>
                      </div>
                      {idx !== exploration.roadmap.length - 1 && (
                        <div className="w-0.5 flex-grow bg-gradient-to-b from-slate-800 to-transparent my-4" />
                      )}
                    </div>
                    <div className="pb-16 flex-grow">
                      <h3 className="text-2xl font-bold mb-2 transition-colors group-hover:text-blue-400">{stage.label}</h3>
                      <span className="text-xs text-blue-500/80 uppercase font-black tracking-widest mb-4 block px-3 py-1 bg-blue-500/5 border border-blue-500/10 rounded-full w-fit">{stage.level}</span>
                      <p className="text-slate-400 mb-6 leading-relaxed max-w-xl">{stage.description}</p>
                      <div className="bg-blue-600/5 border border-blue-500/20 p-5 rounded-2xl flex items-center gap-4 group-hover:bg-blue-600/10 transition-colors">
                        <div className="p-3 bg-yellow-500/10 rounded-xl">
                          <Trophy className="w-6 h-6 text-yellow-500" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Target Milestone</p>
                          <p className="text-base text-slate-100 font-medium">{stage.milestone}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'experiment' && (
                <div className="max-w-4xl mx-auto py-8">
                    {/* Experiment Task Card */}
                    <div className="glass-panel p-8 md:p-12 rounded-[3rem] border-blue-500/20 shadow-2xl relative overflow-hidden mb-12">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-600 via-blue-500 to-emerald-500" />
                        <div className="flex flex-col items-center text-center mb-10">
                          <div className="inline-block p-5 bg-purple-600/10 rounded-3xl mb-6 shadow-inner border border-purple-500/10">
                              <Lightbulb className="w-12 h-12 text-purple-400" />
                          </div>
                          <h3 className="text-4xl font-black mb-4 tracking-tight">{exploration.microChallenge.title}</h3>
                          <p className="text-slate-400 max-w-lg">A simple hands-on task to test your affinity for {exploration.skill} in the real world.</p>
                        </div>
                        
                        <div className="space-y-8 mb-12">
                          <div className="bg-slate-900/60 p-8 rounded-[2rem] border border-slate-800 shadow-2xl">
                             <h4 className="text-xs font-black uppercase text-slate-500 tracking-[0.3em] mb-6 border-b border-slate-800 pb-4">The Challenge</h4>
                             <p className="text-xl text-slate-100 leading-relaxed whitespace-pre-wrap font-medium">
                                {exploration.microChallenge.task}
                             </p>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                                <p className="text-xs text-blue-400 uppercase font-black tracking-widest mb-2">Primary Goal</p>
                                <p className="text-lg text-white font-semibold leading-snug">{exploration.microChallenge.goal}</p>
                            </div>
                            <div className="p-6 bg-slate-800/40 border border-slate-700/50 rounded-2xl flex items-center gap-4">
                                <HelpCircle className="w-8 h-8 text-slate-600 shrink-0" />
                                <p className="text-xs text-slate-400 leading-relaxed italic">
                                  "No complex tools needed. Just your curiosity and 15 minutes of focus."
                                </p>
                            </div>
                          </div>
                        </div>

                        <div className="text-center p-8 bg-blue-600/10 border border-blue-500/30 rounded-[2rem] flex flex-col items-center gap-4">
                           <p className="text-slate-200 text-lg font-medium">
                             Ready to see where this leads?
                           </p>
                           <p className="text-slate-400 text-sm max-w-sm">
                             Describe your experiment experience in the chat below to unlock personalized career advice.
                           </p>
                           <ArrowRight className="w-6 h-6 text-blue-500 animate-bounce" />
                        </div>
                    </div>

                    {/* Integrated Internship Section - "Actually recommending after the experiment" */}
                    <div className="mt-20 border-t border-slate-800 pt-16 animate-in slide-in-from-bottom-8 duration-700">
                        <div className="text-center mb-12">
                           <div className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-black uppercase tracking-[0.2em] mb-6 shadow-sm">
                             <Briefcase className="w-4 h-4" /> Career Connection
                           </div>
                           <h3 className="text-4xl font-bold mb-4 tracking-tight">From Experiment to Internship</h3>
                           <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">Whether you completed the challenge or not, here is how your exploration of {exploration.skill} translates into high-impact professional roles.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
                          {exploration.internships.map((role, idx) => (
                            <div key={idx} className="glass-panel p-8 rounded-[2.5rem] border-slate-800 hover:border-blue-500/40 transition-all duration-500 flex flex-col h-full group">
                               <div className="mb-6 flex justify-between items-start">
                                 <h4 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors">{role.role}</h4>
                                 <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                                   <span className="text-[10px] font-bold text-slate-500">#{idx+1}</span>
                                 </div>
                               </div>
                               <p className="text-slate-400 mb-8 leading-relaxed text-sm flex-grow">{role.description}</p>
                               <div className="pt-6 border-t border-slate-800/50">
                                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-3">Professional Fit</p>
                                  <p className="text-sm text-slate-300 italic leading-relaxed">"{role.whyItFits}"</p>
                               </div>
                               <button 
                                 onClick={() => { setActiveTab('internships'); window.scrollTo(0,0); }}
                                 className="mt-6 w-full py-3 rounded-xl bg-slate-800/50 border border-slate-700 text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                               >
                                 View Full Role Details
                               </button>
                            </div>
                          ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'internships' && (
              <div className="max-w-5xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-16">
                   <h3 className="text-5xl font-black mb-6 tracking-tighter">Your Career Map</h3>
                   <p className="text-slate-400 text-xl max-w-2xl mx-auto">Internships are the best way to validate your interest. Here's how to land roles in <strong>{exploration.skill}</strong>.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {exploration.internships.map((role, idx) => (
                    <div key={idx} className="flex flex-col">
                      <div className="glass-panel p-8 rounded-[2.5rem] border-slate-800 hover:border-emerald-500/30 transition-all duration-500 flex flex-col h-full relative group">
                         <div className="absolute -top-4 -right-4 w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/40 rotate-12 group-hover:rotate-0 transition-transform">
                            <Briefcase className="w-6 h-6 text-white" />
                         </div>
                         <h4 className="text-2xl font-bold mb-4 text-white group-hover:text-emerald-400 transition-colors pr-8 leading-tight">{role.role}</h4>
                         <p className="text-sm text-slate-400 mb-8 leading-relaxed flex-grow">{role.description}</p>
                         
                         <div className="space-y-4 pt-6 border-t border-slate-800">
                            <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800/50">
                               <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-3">How to land it</p>
                               <ul className="text-xs text-slate-300 space-y-2">
                                 <li className="flex items-start gap-2">
                                   <div className="w-1 h-1 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                                   Build one project like the apps we explored.
                                 </li>
                                 <li className="flex items-start gap-2">
                                   <div className="w-1 h-1 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                                   Document your findings from the experiment.
                                 </li>
                                 <li className="flex items-start gap-2">
                                   <div className="w-1 h-1 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                                   Focus on mastering Stage 2 of the roadmap.
                                 </li>
                               </ul>
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Why it fits you</p>
                               <p className="text-xs text-slate-400 italic font-medium leading-relaxed">"{role.whyItFits}"</p>
                            </div>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-16 p-10 glass-panel rounded-[3rem] border-blue-500/20 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                  <p className="text-2xl font-bold text-white mb-4">Want a custom application strategy?</p>
                  <p className="text-slate-400 mb-8 max-w-md mx-auto">Ask Pathfinder how to format your portfolio or what to say in an interview for these specific roles.</p>
                  <button 
                    onClick={() => { setIsChatOpen(true); }}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-10 py-4 rounded-2xl transition-all inline-flex items-center gap-3 shadow-xl shadow-blue-900/40 hover:scale-105 active:scale-95"
                  >
                    Personalize My Career Plan
                    <MessageCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Chat Assistant Container */}
          <div className="sticky bottom-8 max-w-2xl mx-auto w-full z-50 px-4">
            {isChatOpen ? (
              <div className="glass-panel rounded-[2rem] p-2 shadow-2xl border-slate-700 flex flex-col animate-in slide-in-from-bottom-8 duration-500">
                <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800/50 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                      <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-blue-400 animate-ping opacity-75" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">Pathfinder Advisor</span>
                  </div>
                  <button 
                    onClick={() => setIsChatOpen(false)}
                    className="p-1.5 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {chatHistory.length > 0 && (
                  <div className="max-h-80 overflow-y-auto p-4 space-y-4 mb-2 scroll-smooth no-scrollbar">
                      {chatHistory.map((msg, i) => (
                          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[85%] rounded-[1.5rem] px-5 py-4 text-sm leading-relaxed shadow-sm ${
                                  msg.role === 'user' 
                                  ? 'bg-blue-600 text-white rounded-br-none shadow-blue-900/20' 
                                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                              }`}>
                                  {msg.content}
                              </div>
                          </div>
                      ))}
                      {isChatting && (
                           <div className="flex justify-start">
                              <div className="bg-slate-800/50 text-slate-300 rounded-2xl px-5 py-3 text-sm border border-slate-700/50 flex items-center gap-3 italic">
                                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" /> Connecting experiment to career...
                              </div>
                          </div>
                      )}
                  </div>
                )}
                <form onSubmit={handleQuickChat} className="flex gap-2 p-1">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={`Tell me about your experiment or ask about career paths...`}
                    className="flex-grow bg-slate-900/90 border border-slate-800 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 placeholder:text-slate-600"
                  />
                  <button
                    type="submit"
                    disabled={isChatting || !chatInput.trim()}
                    className="bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-30 disabled:grayscale p-4 rounded-2xl transition-all shadow-lg active:scale-95"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  onClick={() => setIsChatOpen(true)}
                  className="bg-blue-600 hover:bg-blue-500 p-5 rounded-full shadow-[0_20px_50px_rgba(37,99,235,0.4)] transition-all hover:scale-110 active:scale-95 flex items-center gap-3 group border border-blue-400/20 animate-in zoom-in-75 duration-300"
                >
                  <MessageCircle className="w-7 h-7 text-white" />
                  <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out whitespace-nowrap text-sm font-black text-white uppercase tracking-widest">
                    &nbsp;Open Advisor
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      {!loading && (
        <footer className="mt-20 py-12 border-t border-slate-800/50 text-center text-slate-500 text-xs">
          <p className="font-medium">Interest → Action → Direction</p>
          <p className="mt-2 opacity-60">© {new Date().getFullYear()} Pathfinder AI. Built for the career curious.</p>
        </footer>
      )}
    </div>
  );
};

export default App;
