export default function InsightsPanel({ insights }) {
  if (!insights) return null;

  const { topInsight, emergingTopics, noiseDistribution } = insights;

  return (
    <div className="mb-10 p-6 rounded-2xl bg-gradient-to-br from-surface to-surfaceHover border border-primary/20 shadow-[0_0_30px_rgba(59,130,246,0.1)] relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 text-primary mb-2">
             <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             <h3 className="font-bold tracking-wide uppercase text-sm">Top Insight</h3>
          </div>
          <p className="text-lg md:text-xl text-gray-100 font-medium leading-relaxed">
            "{topInsight}"
          </p>

          {emergingTopics && emergingTopics.length > 0 && (
            <div className="pt-4 flex flex-wrap gap-2 items-center">
              <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mr-2">Emerging Themes:</span>
              {emergingTopics.map(topic => (
                <span key={topic} className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold shadow-sm">
                  #{topic}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center">
           <h3 className="font-bold text-gray-400 text-sm uppercase tracking-wide flex items-center gap-2">Signal-to-Noise Ratio</h3>
           <div className="flex w-full h-3 rounded-full overflow-hidden shrink-0 mt-2 bg-noise">
             <div style={{ width: `${noiseDistribution?.highSignal || 0}%` }} className="bg-highSignal h-full transition-all duration-1000 ease-out"></div>
             <div style={{ width: `${noiseDistribution?.medium || 0}%` }} className="bg-medium h-full transition-all duration-1000 ease-out"></div>
           </div>
           
           <div className="flex justify-between text-xs font-medium mt-3">
             <div className="flex items-center gap-1.5 text-highSignal">
               <span className="w-2 h-2 rounded-full bg-highSignal inline-block"></span>
               {noiseDistribution?.highSignal || 0}% High
             </div>
             <div className="flex items-center gap-1.5 text-noise">
               <span className="w-2 h-2 rounded-full bg-noise inline-block pb-0.5"></span>
               {noiseDistribution?.noise || 0}% Noise
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
