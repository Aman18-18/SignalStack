import ContentCard from './ContentCard';

export default function ResultsDashboard({ results, disableGrouping }) {
  if (disableGrouping) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
        {results.map(article => (
          <ContentCard key={article.id} article={article} />
        ))}
      </div>
    );
  }

  const highSignal = results.filter(r => r.category === 'High Signal');
  const medium = results.filter(r => r.category === 'Medium');
  const noise = results.filter(r => r.category === 'Noise');

  return (
    <div className="space-y-16 animate-fade-in">
      
      {/* High Signal Section */}
      {highSignal.length > 0 && (
        <section>
          <div className="mb-8 flex items-center gap-4">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
               <span className="w-3.5 h-3.5 rounded-full bg-highSignal shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse"></span>
               High Signal
            </h2>
            <span className="text-sm font-semibold px-3 py-1 rounded-full bg-surface text-gray-300 border border-white/10">{highSignal.length}</span>
            <div className="h-px bg-gradient-to-r from-highSignal/40 to-transparent flex-grow ml-4"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {highSignal.map(article => (
              <ContentCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* Medium Section */}
      {medium.length > 0 && (
        <section>
          <div className="mb-6 flex items-center gap-4">
            <h2 className="text-xl font-semibold text-gray-200 flex items-center gap-2.5">
               <span className="w-2.5 h-2.5 rounded-full bg-medium"></span>
               Medium Priority
            </h2>
            <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-surface text-gray-400 border border-white/5">{medium.length}</span>
            <div className="h-px bg-gradient-to-r from-medium/20 to-transparent flex-grow ml-4"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {medium.map(article => (
              <ContentCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* Noise Section */}
      {noise.length > 0 && (
        <section className="opacity-60 hover:opacity-100 transition-opacity duration-300">
          <div className="mb-6 flex items-center gap-4">
            <h2 className="text-lg font-medium text-gray-500 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-noise"></span>
               Filtered Noise
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-surface/50 text-gray-500 border border-white/5">{noise.length}</span>
            <div className="h-px bg-gradient-to-r from-noise/10 to-transparent flex-grow ml-4"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {noise.map(article => (
              <ContentCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
