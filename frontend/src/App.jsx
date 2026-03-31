import { useState, useMemo } from 'react';
import SearchBar from './components/SearchBar';
import ResultsDashboard from './components/ResultsDashboard';
import FiltersPanel from './components/FiltersPanel';
import InsightsPanel from './components/InsightsPanel';
import './index.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [rawResults, setRawResults] = useState([]);
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Filters State
  const [showHighSignalOnly, setShowHighSignalOnly] = useState(false);
  const [hideRepeated, setHideRepeated] = useState(false);
  const [sortBy, setSortBy] = useState('score');

  const fetchContent = async (topic, interest) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const qs = `?topic=${encodeURIComponent(topic)}&interest=${encodeURIComponent(interest)}`;
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const res = await fetch(`${API_URL}/api/content${qs}`);
      if (!res.ok) throw new Error('Failed to fetch from backend');
      const data = await res.json();
      setRawResults(data.results);
      setInsights(data.insights);
    } catch (err) {
      setError(err.message);
      setRawResults([]);
      setInsights(null);
    } finally {
      setLoading(false);
    }
  };

  const processedResults = useMemo(() => {
    let filtered = [...rawResults];
    
    if (showHighSignalOnly) {
      filtered = filtered.filter(r => r.category === 'High Signal');
    }
    
    if (hideRepeated) {
      filtered = filtered.filter(r => !r.isRepeated);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'relevance') {
        return b.scoreBreakdown.relevance - a.scoreBreakdown.relevance;
      }
      if (sortBy === 'freshness') {
        return b.scoreBreakdown.freshness - a.scoreBreakdown.freshness;
      }
      return b.score - a.score; // default final score
    });

    return filtered;
  }, [rawResults, showHighSignalOnly, hideRepeated, sortBy]);

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[150px] rounded-full point-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-highSignal/10 blur-[120px] rounded-full point-events-none" />

      <div className="w-full max-w-6xl z-10">
        <div className="text-center mb-10">
          <div className="inline-block px-3 py-1 mb-4 rounded-full bg-surface border border-white/10 text-[10px] font-bold text-primary tracking-widest uppercase shadow-sm">
            V2 Intelligence Engine
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500">
            SignalStack
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hidden sm:block">
            Smart Information Prioritizer. Cut through the noise and find exactly what matters.
          </p>
        </div>

        <SearchBar onSearch={fetchContent} isLoading={loading} />

        <div className="mt-12">
          {loading && (
            <div className="flex justify-center flex-col items-center space-y-4 py-20">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
              <p className="text-gray-400 font-medium animate-pulse tracking-wide">Analyzing data & extracting insights...</p>
            </div>
          )}

          {!loading && error && (
            <div className="bg-noise/10 border border-noise/20 p-6 rounded-xl text-center text-red-400 max-w-2xl mx-auto backdrop-blur-sm">
              <p className="font-semibold text-lg">Error retrieving content: {error}</p>
              <p className="text-sm mt-2 opacity-80">Make sure the backend server (Port 3001) is running and your internet connection is active.</p>
            </div>
          )}

          {!loading && !error && hasSearched && (
            <div className="animate-fade-in">
               <InsightsPanel insights={insights} />
               
               {rawResults.length > 0 ? (
                 <>
                   <FiltersPanel 
                     showHighSignalOnly={showHighSignalOnly} setShowHighSignalOnly={setShowHighSignalOnly}
                     hideRepeated={hideRepeated} setHideRepeated={setHideRepeated}
                     sortBy={sortBy} setSortBy={setSortBy}
                   />
                   
                   {processedResults.length === 0 ? (
                     <div className="text-center text-gray-300 py-16 bg-surface/50 rounded-2xl border border-white/5 glass">
                        <svg className="w-12 h-12 mx-auto text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <p className="text-lg">No content matches your strict filters.</p>
                        <p className="text-sm opacity-60 mt-2">Try disabling "Hide Repeated" or "Only High Signal" to see more results.</p>
                     </div>
                   ) : (
                     <ResultsDashboard results={processedResults} disableGrouping={sortBy !== 'score'} />
                   )}
                 </>
               ) : (
                 <div className="text-center text-gray-400 py-16">
                   <p className="text-xl">No results found for that topic. Try a different keyword.</p>
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
