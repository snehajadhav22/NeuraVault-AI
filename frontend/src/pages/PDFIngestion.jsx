import React, { useState, useEffect } from "react";
import api from "../utils/api";
import RichTextEditor from "../components/RichTextEditor";
import {
  Upload, FileText, Search, Plus, Trash2, Sparkles, Award, 
  BookOpen, ChevronRight, Clock, AlertCircle, FileUp
} from "lucide-react";

const PDFIngestion = () => {
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Upload Form State
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [uploadErr, setUploadErr] = useState("");
  
  // General status Toast
  const [toastMsg, setToastMsg] = useState("");

  const fetchDocuments = async (selectId = null) => {
    try {
      const response = await api.get("/api/documents/");
      setDocuments(response.data);
      if (response.data.length > 0) {
        if (selectId) {
          const match = response.data.find(d => d.id === selectId);
          setSelectedDoc(match || response.data[0]);
        } else if (!selectedDoc) {
          setSelectedDoc(response.data[0]);
        } else {
          const match = response.data.find(d => d.id === selectedDoc.id);
          setSelectedDoc(match || response.data[0]);
        }
      } else {
        setSelectedDoc(null);
      }
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    
    // Poll documents list every 5 seconds if there are items processing (no summary generated yet)
    const interval = setInterval(() => {
      const hasProcessing = documents.some(d => !d.short_summary);
      if (hasProcessing) {
        fetchDocuments();
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [documents]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      // Auto-fill title with filename without extension
      const cleanName = selected.name.replace(/\.[^/.]+$/, "");
      setTitle(cleanName);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setIsUploading(true);
    setUploadMsg("");
    setUploadErr("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("category", category);

    try {
      const response = await api.post("/api/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      setUploadMsg("Upload completed! AI is extracting text and indexing in background...");
      setFile(null);
      setTitle("");
      setCategory("General");
      
      // Select the uploaded document and trigger list refresh
      await fetchDocuments(response.data.id);
    } catch (err) {
      console.error("Failed to upload PDF", err);
      setUploadErr(err.response?.data?.detail || "Upload failed. Ensure backend has python-multipart and pypdf installed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDoc || !window.confirm("Are you sure you want to delete this document?")) return;
    try {
      await api.delete(`/api/documents/${selectedDoc.id}`);
      triggerToast("Document deleted successfully.");
      setSelectedDoc(null);
      await fetchDocuments();
    } catch (err) {
      console.error("Failed to delete document", err);
      triggerToast("Error deleting document.");
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!selectedDoc) return;
    triggerToast("Generating flashcards from document context...");
    try {
      await api.post(`/api/documents/${selectedDoc.id}/flashcards`);
      triggerToast("AI Flashcards created! You can view them in the Flashcards tab.");
    } catch (err) {
      console.error("Failed to generate flashcards", err);
      triggerToast("Error generating flashcards.");
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedDoc) return;
    triggerToast("Generating quiz from document context...");
    try {
      await api.post(`/api/documents/${selectedDoc.id}/quiz`);
      triggerToast("AI Quiz generated! You can take it in the Quiz Generator tab.");
    } catch (err) {
      console.error("Failed to generate quiz", err);
      triggerToast("Error generating quiz.");
    }
  };

  const filteredDocs = documents.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-fade-in select-none">
      {/* Toast popup */}
      {toastMsg && (
        <div className="fixed top-5 right-5 bg-slate-900 border border-primary/40 text-slate-200 px-4 py-3 rounded-2xl shadow-xl z-50 text-xs flex items-center gap-2.5 max-w-sm border-glow">
          <Sparkles className="h-4.5 w-4.5 text-primary text-glow animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Left panel: list index & uploader */}
      <div className="w-full lg:w-80 flex flex-col gap-4 h-full">
        {/* Upload Panel Card */}
        <div className="p-4 rounded-2xl glass-panel border border-slate-700/40">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
            <FileUp className="h-4.5 w-4.5 text-primary" />
            Ingest PDF Document
          </h3>
          
          {uploadErr && (
            <div className="mb-3 p-2 bg-red-500/10 border border-red-500/25 rounded-lg flex items-center gap-2 text-[10px] text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{uploadErr}</span>
            </div>
          )}

          {uploadMsg && (
            <div className="mb-3 p-2 bg-success/10 border border-success/25 rounded-lg flex items-center gap-2 text-[10px] text-success-400">
              <Clock className="h-4 w-4 flex-shrink-0" />
              <span>{uploadMsg}</span>
            </div>
          )}

          <form onSubmit={handleUploadSubmit} className="space-y-3">
            {/* File Drag Box */}
            <div className="border border-dashed border-slate-700 hover:border-primary/50 transition-colors rounded-xl p-4 text-center cursor-pointer relative bg-slate-950/20">
              <input
                type="file"
                accept=".pdf"
                required
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="h-6 w-6 text-slate-500 mx-auto mb-2" />
              <span className="text-[10px] text-slate-400 block font-medium">
                {file ? file.name : "Drag & drop PDF here or browse"}
              </span>
            </div>

            {/* Title */}
            <div>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Document Title"
                className="w-full px-3 py-2 rounded-xl text-xs glass-input"
              />
            </div>

            {/* Category */}
            <div className="flex gap-2">
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category (e.g. Resume, Study)"
                className="w-full px-3 py-2 rounded-xl text-xs glass-input"
              />
              <button
                type="submit"
                disabled={isUploading || !file}
                className="px-3 bg-primary text-white font-bold rounded-xl text-xs border-glow hover:bg-blue-600 disabled:opacity-40 transition-all flex items-center justify-center whitespace-nowrap"
              >
                {isUploading ? "Uploading..." : "Upload"}
              </button>
            </div>
          </form>
        </div>

        {/* List index */}
        <div className="flex-1 rounded-2xl glass-panel border border-slate-700/40 p-4 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Your Documents</h3>
            <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-lg">
              {documents.length} Files
            </span>
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-2 text-slate-500 h-3.5 w-3.5" />
            <input
              type="text"
              placeholder="Filter files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs glass-input"
            />
          </div>

          {/* Files Index List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {loading ? (
              <div className="text-center py-10 text-xs text-slate-500">Loading files index...</div>
            ) : filteredDocs.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-500 italic">No files parsed.</div>
            ) : (
              filteredDocs.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                const isProcessing = !doc.short_summary;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`w-full text-left p-3 rounded-xl transition-all duration-150 border flex flex-col gap-1.5 group ${
                      isSelected
                        ? "bg-slate-800/60 border-primary/50"
                        : "bg-slate-900/10 border-slate-800/40 hover:bg-slate-800/20"
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="font-bold text-xs text-slate-200 group-hover:text-white truncate max-w-[85%]">
                        {doc.title}
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-600 group-hover:text-slate-400" />
                    </div>
                    
                    <div className="flex justify-between items-center w-full mt-1.5">
                      <span className="text-[8px] text-slate-500 uppercase tracking-wider font-semibold">
                        {doc.category}
                      </span>
                      
                      {isProcessing ? (
                        <span className="text-[8px] text-amber-400 bg-amber-400/10 border border-amber-400/25 px-1 py-0.5 rounded animate-pulse">
                          Analyzing...
                        </span>
                      ) : (
                        <span className="text-[8px] text-slate-500 flex items-center gap-0.5">
                          <Clock className="h-2 w-2" />
                          {new Date(doc.created_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Right panel: file viewer & AI context */}
      <div className="flex-1 rounded-2xl glass-panel border border-slate-700/40 p-5 h-full overflow-y-auto">
        {selectedDoc ? (
          <div className="space-y-6">
            {/* Header metadata */}
            <div className="flex justify-between items-start border-b border-slate-700/20 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-success/20 text-success border border-success/30 px-2 py-0.5 rounded font-semibold uppercase">
                    {selectedDoc.category}
                  </span>
                  <span className="text-[9px] text-slate-500 truncate max-w-xs">
                    Filename: {selectedDoc.filename}
                  </span>
                </div>
                <h1 className="text-xl font-bold text-white mt-1.5">{selectedDoc.title}</h1>
              </div>

              <div>
                <button
                  onClick={handleDelete}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 transition-colors"
                  title="Delete Document"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Document tags */}
            {selectedDoc.tags && selectedDoc.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedDoc.tags.map(tag => (
                  <span key={tag} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-700/30">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Main view: PDF Text + AI Insights */}
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              {/* Document Text (3 cols) */}
              <div className="xl:col-span-3 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Extracted Text Content</h3>
                  <span className="text-[9px] text-slate-500">
                    {selectedDoc.extracted_text ? selectedDoc.extracted_text.length : 0} characters
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/30 border border-slate-800/80 max-h-[450px] overflow-y-auto select-text">
                  {selectedDoc.extracted_text ? (
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300 select-text">
                      {selectedDoc.extracted_text}
                    </pre>
                  ) : (
                    <div className="text-center py-20 text-xs text-slate-500 italic space-y-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-primary mx-auto"></div>
                      <p>OCR pipeline is extracting text. Please wait...</p>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Summarizer Panel (2 cols) */}
              <div className="xl:col-span-2 space-y-4">
                <div className="p-5 rounded-2xl bg-gradient-to-b from-primary/10 to-transparent border border-primary/20 space-y-4">
                  <div className="flex items-center justify-between border-b border-primary/10 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-glow animate-pulse" />
                      Document AI Ingestion
                    </h3>
                    
                    {selectedDoc.short_summary && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={handleGenerateFlashcards}
                          className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-[9px] font-semibold flex items-center gap-0.5"
                          title="Generate Flashcards"
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>Cards</span>
                        </button>
                        <button
                          onClick={handleGenerateQuiz}
                          className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-[9px] font-semibold flex items-center gap-0.5"
                          title="Generate Quiz"
                        >
                          <Award className="h-3 w-3" />
                          <span>Quiz</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedDoc.short_summary ? (
                    <div className="space-y-4 text-xs select-text">
                      {/* Short summary */}
                      <div>
                        <h4 className="font-bold text-white mb-1">AI Brief Summary</h4>
                        <p className="text-slate-300 leading-relaxed">{selectedDoc.short_summary}</p>
                      </div>

                      {/* Detailed summary */}
                      {selectedDoc.detailed_summary && (
                        <div>
                          <h4 className="font-bold text-white mb-1">Detailed Analysis</h4>
                          <p className="text-slate-300 leading-relaxed text-justify">{selectedDoc.detailed_summary}</p>
                        </div>
                      )}

                      {/* Key Takeaways */}
                      {selectedDoc.key_takeaways && (
                        <div>
                          <h4 className="font-bold text-white mb-1">Key Takeaways</h4>
                          <div 
                            className="text-slate-300 space-y-1 leading-relaxed prose prose-invert list-inside"
                            dangerouslySetInnerHTML={{ __html: RichTextEditor({}).renderMarkdown(selectedNote => selectedDoc.key_takeaways || "") }}
                          />
                        </div>
                      )}

                      {/* Concepts */}
                      {selectedDoc.important_concepts && (
                        <div>
                          <h4 className="font-bold text-white mb-1">Important Concepts</h4>
                          <div 
                            className="text-slate-300 space-y-1 leading-relaxed prose prose-invert list-inside"
                            dangerouslySetInnerHTML={{ __html: RichTextEditor({}).renderMarkdown(selectedNote => selectedDoc.important_concepts || "") }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-10 space-y-2.5">
                      <div className="animate-pulse bg-slate-800 h-2.5 w-3/4 mx-auto rounded"></div>
                      <div className="animate-pulse bg-slate-800 h-2.5 w-1/2 mx-auto rounded"></div>
                      <p className="text-[10px] text-slate-500 italic">
                        FastAPI is extracting text, mapping vector embeddings, and running Gemini summarizer. Review this tab in a few seconds...
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 h-full">
            <FileText className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-sm font-bold text-slate-400">No Document Selected</h3>
            <p className="text-xs text-slate-500 max-w-xs text-center mt-1">
              Upload a PDF (resume, lecture notes, textbook chapter) to begin OCR text extraction, keyword discovery, and semantic vector loading.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFIngestion;
