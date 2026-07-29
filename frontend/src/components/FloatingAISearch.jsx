import { useState, useEffect } from 'react';

function FloatingAISearch({ onResults, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [lastInterpreted, setLastInterpreted] = useState(null);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const { interpretedFilters } = await onResults(query);
      setLastInterpreted(interpretedFilters);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setLastInterpreted(null);
    onResults(null);
  };

  const chips = lastInterpreted
    ? Object.entries(lastInterpreted).filter(([, value]) => value !== null && value !== '')
    : [];

  return (
    <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50">
      {open && (
        <div className="bg-white rounded-xl shadow-lg p-5 w-[90vw] sm:w-96 mb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <span className="bg-violet text-white text-xs font-medium px-2 py-0.5 rounded">AI</span>
              <p className="text-ink text-base font-medium">Smart search</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-gray-400 text-base">✕</button>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="free music this weekend near bole"
              className="flex-1 border border-gray-200 rounded-lg px-4 py-3 text-base min-w-0"
            />
            <button
              type="submit"
              disabled={searching}
              className="bg-violet text-white text-base font-medium px-4 py-3 rounded-lg disabled:opacity-60 shrink-0"
            >
              {searching ? '...' : 'Go'}
            </button>
          </form>

          {chips.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {chips.map(([key, value]) => (
                <span
                  key={key}
                  className="bg-violet/10 text-violet text-xs font-medium px-2 py-0.5 rounded-full"
                >
                  {key}: {String(value)}
                </span>
              ))}
              <button onClick={clearSearch} className="text-ink-70 text-xs underline">
                clear
              </button>
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="relative bg-ink w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
      >
        <span className="text-paper text-2xl">💬</span>
        <span className="absolute -top-1 -right-1 bg-violet text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
          AI
        </span>
      </button>
    </div>
  );
}

export default FloatingAISearch;