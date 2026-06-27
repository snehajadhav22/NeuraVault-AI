import React, { useState, useEffect } from "react";
import api from "../utils/api";
import RichTextEditor from "../components/RichTextEditor";
import { 
  Plus, Search, Tag, Book, Edit, Trash2, Sparkles, Award, 
  ChevronRight, Calendar, AlertCircle, Clock, BookOpen
} from "lucide-react";

const Vault = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  
  // Note Form State
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [content, setContent] = useState("");
  const [tagsStr, setTagsStr] = useState(""); // comma-separated
  
  // Action status states
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const fetchNotes = async (selectId = null) => {
    setLoading(true);
    try {
      const response = await api.get("/api/notes/");
      setNotes(response.data);
      
      // Auto-select note if id is passed or select the first note
      if (response.data.length > 0) {
        if (selectId) {
          const match = response.data.find(n => n.id === selectId);
          setSelectedNote(match || response.data[0]);
        } else if (!selectedNote) {
          setSelectedNote(response.data[0]);
        } else {
          // Refresh currently selected note data
          const match = response.data.find(n => n.id === selectedNote.id);
          setSelectedNote(match || response.data[0]);
        }
      } else {
        setSelectedNote(null);
      }
    } catch (err) {
      console.error("Failed to fetch notes", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleCreateInit = () => {
    setIsCreating(true);
    setIsEditing(false);
    setTitle("");
    setCategory("General");
    setContent("");
    setTagsStr("");
  };

  const handleEditInit = () => {
    if (!selectedNote) return;
    setIsEditing(true);
    setIsCreating(false);
    setTitle(selectedNote.title);
    setCategory(selectedNote.category);
    setContent(selectedNote.content);
    setTagsStr(selectedNote.tags.join(", "));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsCreating(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setActionLoading(true);

    const tags = tagsStr.split(",").map(t => t.trim()).filter(t => t.length > 0);
    const noteData = { title, category, content, tags };

    try {
      if (isCreating) {
        const response = await api.post("/api/notes/", noteData);
        triggerToast("Note saved! AI is generating summaries in the background...");
        setIsCreating(false);
        await fetchNotes(response.data.id);
      } else if (isEditing && selectedNote) {
        const response = await api.put(`/api/notes/${selectedNote.id}`, noteData);
        triggerToast("Note updated! AI is re-analyzing content...");
        setIsEditing(false);
        await fetchNotes(response.data.id);
      }
    } catch (err) {
      console.error("Failed to save note", err);
      triggerToast("Error saving note. Try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedNote || !window.confirm("Are you sure you want to delete this note?")) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/notes/${selectedNote.id}`);
      triggerToast("Note deleted successfully.");
      setSelectedNote(null);
      await fetchNotes();
    } catch (err) {
      console.error("Failed to delete note", err);
      triggerToast("Error deleting note.");
    } finally {
      setActionLoading(false);
    }
  };

  // Learning hooks
  const handleGenerateFlashcards = async () => {
    if (!selectedNote) return;
    setActionLoading(true);
    try {
      await api.post(`/api/notes/${selectedNote.id}/flashcards`);
      triggerToast("AI Flashcards created! You can view them in the Flashcards tab.");
    } catch (err) {
      console.error("Failed to generate flashcards", err);
      triggerToast("Error generating flashcards.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedNote) return;
    setActionLoading(true);
    try {
      await api.post(`/api/notes/${selectedNote.id}/quiz`);
      triggerToast("AI Quiz generated! You can take it in the Quiz Generator tab.");
    } catch (err) {
      console.error("Failed to generate quiz", err);
      triggerToast("Error generating quiz.");
    } finally {
      setActionLoading(false);
    }
  };

  // Filters logic
  const categories = ["All", ...new Set(notes.map(n => n.category).filter(c => c))];
  
  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === "All" || n.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-fade-in select-none">
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="fixed top-5 right-5 bg-slate-900 border border-primary/40 text-slate-200 px-4 py-3 rounded-2xl shadow-xl z-50 text-xs flex items-center gap-2.5 max-w-sm border-glow">
          <Sparkles className="h-4.5 w-4.5 text-primary text-glow" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Left Panel: Notes Index */}
      <div className="w-full lg:w-80 flex flex-col rounded-2xl glass-panel border border-slate-700/40 p-4 h-full">
        {/* Actions header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Your Notes</h2>
          <button
            onClick={handleCreateInit}
            className="p-1.5 rounded-xl bg-primary/20 border border-primary/45 text-primary hover:bg-primary hover:text-white transition-all duration-150"
            title="Create Note"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs glass-input"
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 mb-2 scrollbar-none border-b border-slate-700/20">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap border transition-all duration-150 ${
                categoryFilter === cat
                  ? "bg-primary border-primary text-white"
                  : "bg-slate-950/20 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-500">Loading notes index...</div>
          ) : filteredNotes.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500 italic">No notes found.</div>
          ) : (
            filteredNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  setSelectedNote(note);
                  setIsEditing(false);
                  setIsCreating(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all duration-150 border flex flex-col gap-1.5 group ${
                  selectedNote?.id === note.id
                    ? "bg-slate-800/60 border-primary/50 shadow-md"
                    : "bg-slate-900/10 border-slate-800/40 hover:bg-slate-800/20"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="font-bold text-xs text-slate-100 group-hover:text-white truncate max-w-[80%]">
                    {note.title}
                  </span>
                  <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-slate-400" />
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                  {note.content}
                </p>
                <div className="flex justify-between items-center w-full mt-1">
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">
                    {note.category}
                  </span>
                  <span className="text-[8px] text-slate-500 flex items-center gap-0.5">
                    <Clock className="h-2 w-2" />
                    {new Date(note.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right Panel: Note Editor / Inspector */}
      <div className="flex-1 flex flex-col rounded-2xl glass-panel border border-slate-700/40 p-5 h-full overflow-y-auto">
        {isCreating || isEditing ? (
          /* Editor Mode */
          <form onSubmit={handleSave} className="space-y-4 flex flex-col h-full justify-between">
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">
                {isCreating ? "Draft New Note" : `Editing: ${title}`}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Note Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter notes title..."
                    className="w-full px-3 py-2 rounded-xl text-xs glass-input"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. General, Dev, React, Job Hunt..."
                    className="w-full px-3 py-2 rounded-xl text-xs glass-input"
                  />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Tags (comma-separated)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500">
                    <Tag className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={tagsStr}
                    onChange={(e) => setTagsStr(e.target.value)}
                    placeholder="react, fastapi, study, backend"
                    className="w-full pl-9 pr-3 py-2 rounded-xl text-xs glass-input"
                  />
                </div>
              </div>

              {/* Rich Markdown Text Editor */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Content</label>
                <RichTextEditor value={content} onChange={setContent} />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700/20">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700/60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 bg-primary text-white font-bold rounded-xl text-xs border-glow hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {actionLoading ? "Saving..." : "Save Note"}
              </button>
            </div>
          </form>
        ) : selectedNote ? (
          /* Inspect mode */
          <div className="space-y-6">
            {/* Header metadata */}
            <div className="flex justify-between items-start border-b border-slate-700/20 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded font-semibold uppercase">
                    {selectedNote.category}
                  </span>
                  <span className="text-[9px] text-slate-500 flex items-center gap-0.5">
                    <Calendar className="h-3 w-3" />
                    Last saved: {new Date(selectedNote.updated_at).toLocaleString()}
                  </span>
                </div>
                <h1 className="text-xl font-bold text-white mt-1.5">{selectedNote.title}</h1>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleEditInit}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
                  title="Edit Note"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 transition-colors disabled:opacity-50"
                  title="Delete Note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Note Tags */}
            {selectedNote.tags && selectedNote.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedNote.tags.map(tag => (
                  <span key={tag} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-700/30">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Dual column: Note body + AI Summaries */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              {/* Note Content (3 cols) */}
              <div className="xl:col-span-3 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Content</h3>
                <div 
                  className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800/80 prose prose-invert max-w-none text-sm leading-relaxed text-slate-200 select-text"
                  dangerouslySetInnerHTML={{ __html: RichTextEditor({}).renderMarkdown(selectedNote.content) }}
                />
              </div>

              {/* AI Assistant Summarizer (2 cols) */}
              <div className="xl:col-span-2 space-y-5">
                <div className="p-5 rounded-2xl bg-gradient-to-b from-primary/10 to-transparent border border-primary/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-primary/10 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-glow animate-pulse" />
                      AI Summarizer
                    </h3>
                    <div className="flex gap-1.5">
                      <button
                        onClick={handleGenerateFlashcards}
                        disabled={actionLoading}
                        className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-[9px] font-semibold flex items-center gap-0.5 disabled:opacity-50"
                        title="Generate Flashcards"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>Cards</span>
                      </button>
                      <button
                        onClick={handleGenerateQuiz}
                        disabled={actionLoading}
                        className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-[9px] font-semibold flex items-center gap-0.5 disabled:opacity-50"
                        title="Generate Quiz"
                      >
                        <Award className="h-3 w-3" />
                        <span>Quiz</span>
                      </button>
                    </div>
                  </div>

                  {selectedNote.short_summary ? (
                    <div className="space-y-4 text-xs select-text">
                      {/* Short summary */}
                      <div>
                        <h4 className="font-bold text-white mb-1">Brief Summary</h4>
                        <p className="text-slate-300 leading-relaxed">{selectedNote.short_summary}</p>
                      </div>

                      {/* Key takeaways */}
                      {selectedNote.key_takeaways && (
                        <div>
                          <h4 className="font-bold text-white mb-1">Key Takeaways</h4>
                          <div 
                            className="text-slate-300 space-y-1.5 leading-relaxed prose prose-invert list-inside"
                            dangerouslySetInnerHTML={{ __html: RichTextEditor({}).renderMarkdown(selectedNote.key_takeaways) }}
                          />
                        </div>
                      )}

                      {/* Important concepts */}
                      {selectedNote.important_concepts && (
                        <div>
                          <h4 className="font-bold text-white mb-1">Important Concepts</h4>
                          <div 
                            className="text-slate-300 space-y-1.5 leading-relaxed prose prose-invert list-inside"
                            dangerouslySetInnerHTML={{ __html: RichTextEditor({}).renderMarkdown(selectedNote.important_concepts) }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 space-y-2.5">
                      <div className="animate-pulse bg-slate-800 h-2 w-3/4 mx-auto rounded"></div>
                      <div className="animate-pulse bg-slate-800 h-2 w-1/2 mx-auto rounded"></div>
                      <p className="text-[10px] text-slate-500 italic">Processing summaries. This note was saved recently; AI pipeline works in background.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 h-full">
            <BookOpen className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-sm font-bold text-slate-400">Vault Empty</h3>
            <p className="text-xs text-slate-500 max-w-xs text-center mt-1">
              Create your first note to auto-generate summaries, concept indexing, and AI vector recall.
            </p>
            <button
              onClick={handleCreateInit}
              className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl border-glow hover:bg-blue-600 transition-colors"
            >
              Draft a Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Vault;
