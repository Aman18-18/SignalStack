import { useState } from 'react';

export default function SearchBar({ onSearch, isLoading }) {
  const [topic, setTopic] = useState('');
  const [interest, setInterest] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (topic.trim()) {
      onSearch(topic.trim(), interest.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto flex flex-col md:flex-row gap-3 relative z-10">
      <div className="flex-grow flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input 
            type="text" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Search topic (e.g., AI, React, Startups)..." 
            className="w-full pl-11 pr-4 py-4 bg-surface/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-white placeholder-gray-500 shadow-xl transition-all duration-300 glass hover:bg-surface/80"
            disabled={isLoading}
          />
        </div>
        <div className="relative flex-shrink-0 sm:w-48">
          <select 
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="w-full px-4 py-4 bg-surface/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-gray-300 shadow-xl transition-all duration-300 glass hover:bg-surface/80 appearance-none cursor-pointer"
            disabled={isLoading}
          >
            <option value="">Any Interest</option>
            <option value="Startups">Startups</option>
            <option value="Web Dev">Web Dev</option>
            <option value="AI">AI/Machine Learning</option>
            <option value="Security">Security</option>
            <option value="Open Source">Open Source</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>
      <button 
        type="submit" 
        disabled={isLoading || !topic.trim()}
        className="px-8 py-4 bg-primary hover:bg-blue-600 text-white font-semibold rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
      >
        {isLoading ? 'Scanning...' : 'Analyze'}
      </button>
    </form>
  );
}
