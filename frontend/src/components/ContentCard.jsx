import { useState } from 'react';

export default function ContentCard({ article }) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { title, summary, url, score, scoreBreakdown, category, published_at, author, reactions, timeToConsume, isRepeated } = article;

  const isHighSignal = category === 'High Signal';
  const isMedium = category === 'Medium';
  const isNoise = category === 'Noise';

  const badgeColor = isHighSignal ? 'bg-highSignal/20 text-highSignal border-highSignal/30' : 
                     isMedium ? 'bg-medium/20 text-medium border-medium/30' : 
                     'bg-noise/20 text-noise border-noise/30';

  return (
    <div className={`card flex flex-col h-full bg-surface transition-all duration-300 ${isHighSignal ? 'border-highSignal/30 shadow-[0_4px_30px_rgba(16,185,129,0.1)]' : ''}`}>
      <a href={url} target="_blank" rel="noopener noreferrer" className="p-5 block flex-grow hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
        <div className="flex justify-between items-start mb-4">
          <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${badgeColor}`}>
            Score: {score}
          </span>
          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[11px] text-gray-400 font-medium">
              {new Date(published_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            {isRepeated && (
               <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 border border-red-500/20 shadow-sm animate-pulse-slow">
                 Repeated Topic
               </span>
            )}
          </div>
        </div>
        
        <h3 className={`font-bold mb-3 ${isHighSignal ? 'text-xl text-white' : 'text-lg text-gray-200'}`}>
          {title}
        </h3>
        
        {!isNoise && (
          <p className="text-sm text-gray-400 mb-5 line-clamp-3 leading-relaxed">
            {summary || "No description provided. Click to read more."}
          </p>
        )}

        <div className={`flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500 pt-3 border-t ${isHighSignal ? 'border-highSignal/10' : 'border-white/5'}`}>
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" fillRule="evenodd"></path></svg>
            <span className="truncate max-w-[100px]">{author}</span>
          </span>
          {reactions > 0 && (
            <span className="flex items-center gap-1.5 flex-shrink-0">
               <svg className="w-3.5 h-3.5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"></path></svg>
              {reactions}
            </span>
          )}
          {timeToConsume && (
            <span className="flex items-center gap-1.5 flex-shrink-0 bg-surfaceHover px-2 py-0.5 rounded text-gray-300 border border-white/5 ml-auto">
              ⏱ {timeToConsume}
            </span>
          )}
        </div>
      </a>
      
      {/* Explainable Scoring Section */}
      {scoreBreakdown && (
        <div className="border-t border-white/5 bg-black/20 rounded-b-xl overflow-hidden mt-auto">
           <button 
             onClick={(e) => { e.preventDefault(); setShowBreakdown(!showBreakdown); }}
             className="w-full text-left px-5 py-3 text-[11px] uppercase tracking-wider text-primary font-bold flex items-center justify-between hover:bg-surfaceHover transition-colors focus:outline-none"
           >
             Why this score?
             <svg className={`w-4 h-4 transition-transform duration-300 ${showBreakdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
           </button>
           
           {showBreakdown && (
             <div className="px-5 pb-5 pt-2 space-y-4 border-t border-white/5 bg-surfaceHover/50">
                <div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-400 mb-1.5">
                    <span>Relevance</span>
                    <span>{scoreBreakdown.relevance}</span>
                  </div>
                  <div className="w-full bg-surface shrink-0 h-1.5 rounded-full overflow-hidden">
                    <div style={{ width: `${Math.min((scoreBreakdown.relevance / 55)*100, 100)}%` }} className="bg-blue-400 h-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-400 mb-1.5">
                    <span>Freshness</span>
                    <span>{scoreBreakdown.freshness}</span>
                  </div>
                  <div className="w-full bg-surface shrink-0 h-1.5 rounded-full overflow-hidden">
                    <div style={{ width: `${Math.min((scoreBreakdown.freshness / 30)*100, 100)}%` }} className="bg-green-400 h-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-400 mb-1.5">
                    <span>Uniqueness</span>
                    <span>{scoreBreakdown.uniqueness}</span>
                  </div>
                  <div className="w-full bg-surface shrink-0 h-1.5 rounded-full overflow-hidden">
                    <div style={{ width: `${Math.min((Math.max(0, scoreBreakdown.uniqueness) / 30)*100, 100)}%` }} className="bg-purple-400 h-full"></div>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">Affected by repetition checks, tags, and reactions.</p>
                </div>
             </div>
           )}
        </div>
      )}
    </div>
  );
}
