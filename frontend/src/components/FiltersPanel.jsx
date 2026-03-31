export default function FiltersPanel({ 
  showHighSignalOnly, setShowHighSignalOnly, 
  hideRepeated, setHideRepeated, 
  sortBy, setSortBy 
}) {
  return (
    <div className="bg-surface/60 border border-white/5 rounded-xl p-4 mb-8 flex flex-col sm:flex-row gap-6 justify-between items-center glass">
      <div className="flex gap-6 items-center">
        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-300 select-none">
          <input 
            type="checkbox" 
            checked={showHighSignalOnly} 
            onChange={(e) => setShowHighSignalOnly(e.target.checked)}
            className="w-4 h-4 text-primary bg-surface/50 border-white/20 rounded focus:ring-primary"
          />
          Show Only High Signal
        </label>
        
        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-300 select-none">
          <input 
            type="checkbox" 
            checked={hideRepeated} 
            onChange={(e) => setHideRepeated(e.target.checked)}
            className="w-4 h-4 text-primary bg-surface/50 border-white/20 rounded focus:ring-primary"
          />
          Hide Repeated Content
        </label>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-400">Sort by:</span>
        <select 
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-primary/50 cursor-pointer"
        >
          <option value="score">Final Score</option>
          <option value="relevance">Relevance</option>
          <option value="freshness">Freshness</option>
        </select>
      </div>
    </div>
  );
}
