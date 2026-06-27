import React, { useState, useEffect } from "react";
import api from "../utils/api";
import {
  Briefcase, Plus, CheckSquare, Square, Trash2, Calendar, 
  ChevronRight, BookOpen, FileText, Link, Award, X, Sparkles
} from "lucide-react";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProj, setSelectedProj] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Create Project Form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // New Task Form
  const [taskTitle, setTaskTitle] = useState("");

  // Linking popup states
  const [allNotes, setAllNotes] = useState([]);
  const [allDocs, setAllDocs] = useState([]);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);

  // Toast
  const [toastMsg, setToastMsg] = useState("");

  const fetchProjects = async (selectId = null) => {
    try {
      const response = await api.get("/api/projects/");
      setProjects(response.data);
      if (response.data.length > 0) {
        if (selectId) {
          const match = response.data.find(p => p.id === selectId);
          setSelectedProj(match || response.data[0]);
        } else if (!selectedProj) {
          setSelectedProj(response.data[0]);
        } else {
          const match = response.data.find(p => p.id === selectedProj.id);
          setSelectedProj(match || response.data[0]);
        }
      } else {
        setSelectedProj(null);
      }
    } catch (err) {
      console.error("Failed to load projects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setActionLoading(true);
    try {
      const response = await api.post("/api/projects/", { title, description });
      triggerToast("Project initialized!");
      setIsCreating(false);
      setTitle("");
      setDescription("");
      await fetchProjects(response.data.id);
    } catch (err) {
      console.error("Failed to create project", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProj || !window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await api.delete(`/api/projects/${selectedProj.id}`);
      triggerToast("Project deleted.");
      setSelectedProj(null);
      await fetchProjects();
    } catch (err) {
      console.error("Failed to delete project", err);
    }
  };

  // Task Actions
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedProj) return;
    try {
      await api.post(`/api/projects/${selectedProj.id}/tasks`, { title: taskTitle });
      setTaskTitle("");
      await fetchProjects(selectedProj.id);
      triggerToast("Task added checklist.");
    } catch (err) {
      console.error("Failed to add task", err);
    }
  };

  const handleToggleTask = async (taskId) => {
    if (!selectedProj) return;
    try {
      await api.put(`/api/projects/tasks/${taskId}/toggle`);
      await fetchProjects(selectedProj.id);
    } catch (err) {
      console.error("Failed to toggle task", err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!selectedProj) return;
    try {
      await api.delete(`/api/projects/tasks/${taskId}`);
      await fetchProjects(selectedProj.id);
      triggerToast("Task deleted.");
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  // Linking Resources
  const handleOpenLinkModal = async () => {
    if (!selectedProj) return;
    try {
      const [notesRes, docsRes] = await Promise.all([
        api.get("/api/notes/"),
        api.get("/api/documents/")
      ]);
      setAllNotes(notesRes.data);
      setAllDocs(docsRes.data);
      
      // Auto check currently linked items
      setSelectedNoteIds(selectedProj.notes.map(n => n.id));
      setSelectedDocIds(selectedProj.documents.map(d => d.id));
      
      setShowLinkModal(true);
    } catch (err) {
      console.error("Failed to load resources for linking", err);
    }
  };

  const handleSaveLinks = async () => {
    if (!selectedProj) return;
    setActionLoading(true);
    try {
      await api.post(`/api/projects/${selectedProj.id}/link`, {
        note_ids: selectedNoteIds,
        document_ids: selectedDocIds
      });
      triggerToast("Resources linked successfully.");
      setShowLinkModal(false);
      await fetchProjects(selectedProj.id);
    } catch (err) {
      console.error("Failed to link resources", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleNoteCheck = (id) => {
    setSelectedNoteIds(prev => 
      prev.includes(id) ? prev.filter(nId => nId !== id) : [...prev, id]
    );
  };

  const handleDocCheck = (id) => {
    setSelectedDocIds(prev => 
      prev.includes(id) ? prev.filter(dId => dId !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-fade-in select-none">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 bg-slate-900 border border-primary/40 text-slate-200 px-4 py-3 rounded-2xl shadow-xl z-50 text-xs flex items-center gap-2.5 max-w-sm border-glow">
          <Sparkles className="h-4.5 w-4.5 text-primary text-glow animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Left panel: project list index */}
      <div className="w-full lg:w-80 flex flex-col rounded-2xl glass-panel border border-slate-700/40 p-4 h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Projects Workspace</h2>
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="p-1.5 rounded-xl bg-primary/20 border border-primary/45 text-primary hover:bg-primary hover:text-white transition-all duration-150"
            title="Create Project"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Project Create Inline Form */}
        {isCreating && (
          <form onSubmit={handleCreateProject} className="mb-4 p-3 bg-slate-950/20 rounded-xl border border-slate-800 space-y-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project name"
              className="w-full px-3 py-1.5 rounded-lg text-xs glass-input"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              rows="2"
              className="w-full px-3 py-1.5 rounded-lg text-xs glass-input resize-none"
            />
            <div className="flex justify-end gap-2 text-[10px]">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-2.5 py-1 bg-slate-800 rounded text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-2.5 py-1 bg-primary text-white font-bold rounded"
              >
                Create
              </button>
            </div>
          </form>
        )}

        {/* Project list items */}
        <div className="flex-grow overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="text-center py-10 text-xs text-slate-500">Loading workspaces...</div>
          ) : projects.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500 italic">No active projects.</div>
          ) : (
            projects.map((proj) => {
              const isSelected = selectedProj?.id === proj.id;
              return (
                <button
                  key={proj.id}
                  onClick={() => setSelectedProj(proj)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 group ${
                    isSelected
                      ? "bg-slate-800/60 border-primary/50"
                      : "bg-slate-900/10 border-slate-800/40 hover:bg-slate-800/20"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-bold text-xs text-slate-200 group-hover:text-white truncate max-w-[85%]">
                      {proj.title}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-400" />
                  </div>
                  {proj.description && (
                    <p className="text-[10px] text-slate-400 line-clamp-1 truncate">{proj.description}</p>
                  )}
                  {/* Progress visual */}
                  <div className="w-full mt-1">
                    <div className="flex justify-between text-[8px] text-slate-500 mb-0.5 font-semibold">
                      <span>Progress</span>
                      <span>{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-950/40 rounded-full h-1 border border-slate-900">
                      <div 
                        className="bg-primary h-1 rounded-full transition-all duration-300"
                        style={{ width: `${proj.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right panel: Project Workspace Dashboard */}
      <div className="flex-1 rounded-2xl glass-panel border border-slate-700/40 p-5 h-full overflow-y-auto">
        {selectedProj ? (
          <div className="space-y-6">
            {/* Header metadata */}
            <div className="flex justify-between items-start border-b border-slate-700/20 pb-4">
              <div>
                <span className="text-[8px] text-slate-500 uppercase tracking-widest font-semibold flex items-center gap-1">
                  <Briefcase className="h-3 w-3 text-primary" />
                  Project milestone
                </span>
                <h1 className="text-xl font-bold text-white mt-1">{selectedProj.title}</h1>
                {selectedProj.description && (
                  <p className="text-xs text-slate-400 mt-1 max-w-xl select-text leading-relaxed">{selectedProj.description}</p>
                )}
              </div>

              <div>
                <button
                  onClick={handleDeleteProject}
                  className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 transition-colors"
                  title="Delete Project Workspace"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Progress bar visual header */}
            <div className="p-4 rounded-xl bg-slate-950/20 border border-slate-850">
              <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-bold">
                <span>Completion Status</span>
                <span>{selectedProj.progress}% Completed</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800/80">
                <div
                  className="bg-gradient-to-r from-primary to-blue-400 h-2 rounded-full border-glow transition-all duration-300"
                  style={{ width: `${selectedProj.progress}%` }}
                ></div>
              </div>
            </div>

            {/* Checklist Tasks & Linked Resources (Dual Grid) */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Tasks Checklist */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Milestone Tasks Checklist</h3>
                
                {/* Add task inline form */}
                <form onSubmit={handleAddTask} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Describe a new task..."
                    className="w-full px-3 py-1.5 rounded-xl text-xs glass-input"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-primary text-white font-bold rounded-xl text-xs border-glow hover:bg-blue-600 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </form>

                {/* Tasks List */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {selectedProj.tasks.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No checklist items logged. Add one above.</p>
                  ) : (
                    selectedProj.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-3 rounded-xl bg-slate-900/20 border border-slate-800 flex items-center justify-between gap-3 group hover:border-slate-700/50 transition-colors"
                      >
                        <button
                          onClick={() => handleToggleTask(task.id)}
                          className="flex items-center gap-3 text-left flex-1"
                        >
                          {task.is_completed ? (
                            <CheckSquare className="h-4.5 w-4.5 text-success flex-shrink-0 text-glow" />
                          ) : (
                            <Square className="h-4.5 w-4.5 text-slate-600 flex-shrink-0" />
                          )}
                          <span className={`text-xs ${task.is_completed ? "line-through text-slate-500" : "text-slate-200"}`}>
                            {task.title}
                          </span>
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Linked Knowledge Assets */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Attached Knowledge Nodes</h3>
                  <button
                    onClick={handleOpenLinkModal}
                    className="flex items-center gap-1 text-[10px] text-primary hover:underline font-bold"
                  >
                    <Link className="h-3 w-3" />
                    <span>Link Resource</span>
                  </button>
                </div>

                {/* Notes List */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Linked Notes</span>
                  {selectedProj.notes.length === 0 ? (
                    <p className="text-xs text-slate-600 italic pl-1">No notes linked.</p>
                  ) : (
                    selectedProj.notes.map(n => (
                      <div 
                        key={n.id} 
                        onClick={() => window.location.href = "/vault"}
                        className="p-2.5 rounded-xl bg-slate-900/30 border border-slate-800 flex items-center gap-2 hover:border-slate-700/60 transition-colors cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                        <span className="text-xs text-slate-300 font-semibold truncate flex-1">{n.title}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Documents List */}
                <div className="space-y-2 pt-2">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Linked PDFs</span>
                  {selectedProj.documents.length === 0 ? (
                    <p className="text-xs text-slate-600 italic pl-1">No documents linked.</p>
                  ) : (
                    selectedProj.documents.map(d => (
                      <div 
                        key={d.id} 
                        onClick={() => window.location.href = "/pdf-ingest"}
                        className="p-2.5 rounded-xl bg-slate-900/30 border border-slate-800 flex items-center gap-2 hover:border-slate-700/60 transition-colors cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-success" />
                        <span className="text-xs text-slate-300 font-semibold truncate flex-1">{d.title}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 h-full">
            <Briefcase className="h-12 w-12 text-slate-600 mb-3" />
            <h3 className="text-sm font-bold text-slate-400">Select Project</h3>
            <p className="text-xs text-slate-500 max-w-xs text-center mt-1">
              Initialize a project workspace to track checklists, attach notes, upload documents, and organize your study paths.
            </p>
          </div>
        )}
      </div>

      {/* Link Resources Popup Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl rounded-2xl glass-panel border border-slate-700/50 p-6 flex flex-col max-h-[85vh] select-none">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Link className="h-4.5 w-4.5 text-primary" />
                Link resources to: {selectedProj?.title}
              </h3>
              <button onClick={() => setShowLinkModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Split view: Notes / Documents */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1 pr-1">
              {/* Notes checklist */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider block">Notes</span>
                {allNotes.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No notes created yet.</p>
                ) : (
                  allNotes.map(n => (
                    <label 
                      key={n.id} 
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-900/30 border border-slate-800 hover:bg-slate-800/10 cursor-pointer text-xs"
                    >
                      <input 
                        type="checkbox"
                        checked={selectedNoteIds.includes(n.id)}
                        onChange={() => handleNoteCheck(n.id)}
                        className="rounded bg-slate-950 border-slate-800 text-primary focus:ring-0 focus:ring-offset-0"
                      />
                      <span className="text-slate-300 truncate">{n.title}</span>
                    </label>
                  ))
                )}
              </div>

              {/* Documents checklist */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-success uppercase tracking-wider block">PDF Documents</span>
                {allDocs.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No documents uploaded yet.</p>
                ) : (
                  allDocs.map(d => (
                    <label 
                      key={d.id} 
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-900/30 border border-slate-800 hover:bg-slate-800/10 cursor-pointer text-xs"
                    >
                      <input 
                        type="checkbox"
                        checked={selectedDocIds.includes(d.id)}
                        onChange={() => handleDocCheck(d.id)}
                        className="rounded bg-slate-950 border-slate-800 text-primary focus:ring-0 focus:ring-offset-0"
                      />
                      <span className="text-slate-300 truncate">{d.title}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4 mt-4">
              <button
                onClick={() => setShowLinkModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700/60"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLinks}
                disabled={actionLoading}
                className="px-5 py-2 bg-primary text-white font-bold rounded-xl text-xs border-glow hover:bg-blue-600 transition-colors"
              >
                {actionLoading ? "Linking..." : "Save Links"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
