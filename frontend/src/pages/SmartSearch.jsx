import React, { useState } from "react";
import api from "../utils/api";
import { 
  Search, SlidersHorizontal, BookOpen, FileText, Tag, 
  Sparkles, Calendar, ChevronRight, AlertCircle, RefreshCcw 
} from "lucide-react";

const SmartSearch = () => {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("all"); // "all", "lexical", "semantic"
  const [categoryFilter, setCategoryFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [err, setErr] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setErr("");
    setSearched(true);

    try {
      const response = await api.get("/api/search/", {
        params: {
          q: query,
          type: searchType,
          category: categoryFilter || undefined,
          tag: tagFilter || undefined
        }
      });
      setResults(response.data);
    } catch (error) {
      console.error("Search failed", error);
      setErr("Search query failed. Ensure backend has numpy installed and running.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setCategoryFilter("");
    setTagFilter("");
    setResults([]);
    setSearched(false);
  };

  return (
    <div className="space-y-6 animate-fade-in select-none">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          Global Smart Search <Search className="h-6 w-6 text-primary" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform lexical keyword searches or semantic vector matchings over all documents and vaults.
        </p>
      </div>

      {/* Main Search Bar Form */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your notes, books, resumes, ideas... e.g. React lifecycle hooks"
              className="w-full pl-12 pr-4 py-3 rounded-2xl glass-input text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 bg-primary text-white font-bold rounded-2xl border-glow hover:bg-blue-600 transition-all flex items-center gap-2 text-sm disabled:opacity-40"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {/* Search Mode & Filter Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/30 p-3 rounded-2xl border border-slate-800/80">
          {/* Modes selectors */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Search Engine:</span>
            <div className="flex bg-slate-950/40 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setSearchType("all")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  searchType === "all" ? "bg-primary text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Hybrid
              </button>
              <button
                type="button"
                onClick={() => setSearchType("semantic")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                  searchType === "semantic" ? "bg-primary text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="h-3 w-3 text-glow" />
                <span>Semantic AI</span>
              </button>
              <button
                type="button"
                onClick={() => setSearchType("lexical")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  searchType === "lexical" ? "bg-primary text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Keyword
              </button>
            </div>
          </div>

          {/* Filters Toggle Button */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                showFilters 
                  ? "bg-slate-800 border-primary text-white" 
                  : "bg-slate-950/20 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </button>
            
            {searched && (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-950/20 hover:bg-slate-850 border border-slate-800 text-xs text-slate-400 hover:text-white"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="p-4 rounded-2xl glass-panel border border-slate-700/30 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-down">
            {/* Category */}
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Filter by Category</label>
              <input
                type="text"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                placeholder="e.g. General, Resume, Development"
                className="w-full px-3 py-2 rounded-xl text-xs glass-input"
              />
            </div>
            {/* Tag */}
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Filter by Tag</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500">
                  <Tag className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  placeholder="e.g. react, interview, database"
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs glass-input"
                />
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Error block */}
      {err && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2 max-w-lg">
          <AlertCircle className="h-4.5 w-4.5" />
          <span>{err}</span>
        </div>
      )}

      {/* Search results viewport */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : searched ? (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-4 px-1">
              <span>Found {results.length} matched database elements</span>
              {searchType === "semantic" && <span>Sorted by vector similarity score</span>}
            </div>

            {results.length === 0 ? (
              <div className="text-center py-20 rounded-2xl glass-panel border border-slate-700/20 text-slate-500 italic">
                No matching notes or documents found. Try refining your keywords or search style.
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((res, index) => {
                  const isDoc = res.type === "document";
                  // Format similarity percentage score if available
                  const matchScore = res.score && searchType !== "lexical"
                    ? Math.round(res.score * 100)
                    : null;
                  
                  return (
                    <div
                      key={`${res.type}-${res.id}-${index}`}
                      onClick={() => {
                        window.location.href = isDoc ? "/pdf-ingest" : "/vault";
                      }}
                      className="p-5 rounded-2xl glass-panel glass-panel-hover border border-slate-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        {/* Meta Category row */}
                        <div className="flex items-center flex-wrap gap-2">
                          <span className={`text-[8px] uppercase tracking-wider px-2 py-0.5 rounded font-bold border flex items-center gap-1 ${
                            isDoc 
                              ? "bg-success/15 border-success/30 text-success" 
                              : "bg-purple-500/15 border-purple-500/30 text-purple-400"
                          }`}>
                            {isDoc ? <FileText className="h-2.5 w-2.5" /> : <BookOpen className="h-2.5 w-2.5" />}
                            {res.type}
                          </span>
                          
                          <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">
                            {res.category}
                          </span>

                          <span className="text-[8px] text-slate-600 flex items-center gap-0.5">
                            <Calendar className="h-2 w-2" />
                            {new Date(res.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-bold text-white leading-tight truncate">
                          {res.title}
                        </h3>

                        {/* Snippet text */}
                        <p className="text-xs text-slate-400 line-clamp-2 select-text leading-relaxed">
                          {res.snippet}
                        </p>

                        {/* Tags */}
                        {res.tags && res.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {res.tags.map((tag) => (
                              <span key={tag} className="text-[9px] bg-slate-900/60 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Score Badge */}
                      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t border-slate-800/40 sm:border-0 pt-3 sm:pt-0">
                        {matchScore !== null && (
                          <div className="flex flex-col items-end">
                            <span className="text-[8px] text-slate-500 uppercase tracking-widest font-semibold">Match Score</span>
                            <span className={`text-sm font-extrabold text-glow ${
                              matchScore > 80 ? "text-success" : matchScore > 50 ? "text-primary" : "text-slate-400"
                            }`}>
                              {matchScore}%
                            </span>
                          </div>
                        )}
                        <div className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 hover:text-white transition-colors">
                          <ChevronRight className="h-4.5 w-4.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Search className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-sm font-bold text-slate-400">Ready to Query</h3>
            <p className="text-xs text-slate-500 max-w-xs text-center mt-1">
              Search notes and parsed PDFs using standard text keywords, or let semantic vector matches locate implicit concepts.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartSearch;
