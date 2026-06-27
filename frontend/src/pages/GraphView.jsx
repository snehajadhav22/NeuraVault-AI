import React, { useState, useEffect } from "react";
import api from "../utils/api";
import KnowledgeGraph from "../components/KnowledgeGraph";
import { Network, Sparkles, RefreshCcw, HelpCircle } from "lucide-react";

const GraphView = () => {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const buildGraph = async () => {
    setLoading(true);
    setError("");
    try {
      // Fetch Notes, Documents, and Projects in parallel
      const [notesRes, docsRes, projRes] = await Promise.all([
        api.get("/api/notes/"),
        api.get("/api/documents/"),
        api.get("/api/projects/")
      ]);

      const notes = notesRes.data;
      const docs = docsRes.data;
      const projects = projRes.data;

      const nodes = [];
      const links = [];

      // 1. Add Note Nodes
      notes.forEach(note => {
        nodes.push({
          id: `note-${note.id}`,
          dbId: note.id,
          label: note.title,
          type: "note",
          category: note.category,
          tags: note.tags
        });
      });

      // 2. Add Document Nodes
      docs.forEach(doc => {
        nodes.push({
          id: `doc-${doc.id}`,
          dbId: doc.id,
          label: doc.title,
          type: "document",
          category: doc.category,
          tags: doc.tags
        });
      });

      // 3. Add Project Nodes & Solid Connections
      projects.forEach(proj => {
        const projNodeId = `proj-${proj.id}`;
        nodes.push({
          id: projNodeId,
          dbId: proj.id,
          label: proj.title,
          type: "project",
          progress: proj.progress
        });

        // Add connections to linked notes
        if (proj.notes) {
          proj.notes.forEach(n => {
            links.push({
              source: projNodeId,
              target: `note-${n.id}`,
              type: "linked"
            });
          });
        }

        // Add connections to linked documents
        if (proj.documents) {
          proj.documents.forEach(d => {
            links.push({
              source: projNodeId,
              target: `doc-${d.id}`,
              type: "linked"
            });
          });
        }
      });

      // 4. Auto-generate Concept Links (dashed connections between notes/PDFs sharing tags)
      const allTextNodes = nodes.filter(n => n.type === "note" || n.type === "document");
      for (let i = 0; i < allTextNodes.length; i++) {
        for (let j = i + 1; j < allTextNodes.length; j++) {
          const n1 = allTextNodes[i];
          const n2 = allTextNodes[j];
          
          if (n1.tags && n2.tags) {
            // Find intersecting tags
            const sharedTags = n1.tags.filter(t => n2.tags.includes(t));
            if (sharedTags.length > 0) {
              // Add a link representing tag connection (dashed)
              links.push({
                source: n1.id,
                target: n2.id,
                type: "suggested",
                label: sharedTags.join(", ")
              });
            }
          }
        }
      }

      setGraphData({ nodes, links });
    } catch (err) {
      console.error("Failed to build knowledge graph data", err);
      setError("Failed to fetch graph data. Ensure database contains notes, documents or projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buildGraph();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Knowledge Network Graph <Network className="h-6 w-6 text-primary" />
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Visual relationships mapping your notes, projects, and parsed documents together.
          </p>
        </div>
        <button
          onClick={buildGraph}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-xl text-xs font-semibold text-white transition-colors"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          <span>Reload Network</span>
        </button>
      </div>

      {/* Guide Banner */}
      <div className="p-4 rounded-2xl glass-panel bg-slate-950/10 border border-slate-850 flex items-start gap-3">
        <HelpCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-400 leading-relaxed">
          <p className="font-semibold text-white mb-0.5">Understanding Connections</p>
          <p>
            Solid lines represent resources explicitly attached to your Projects.
            Dashed lines (<span className="text-slate-500 font-bold">- - -</span>) are auto-generated concept links displaying shared tags between different notes and documents.
            Grab and pull nodes to anchor them. Select any node to inspect details in the side drawer.
          </p>
        </div>
      </div>

      {/* Graph Area */}
      {loading ? (
        <div className="flex items-center justify-center h-[400px] rounded-2xl glass-panel border border-slate-700/20">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-[400px] rounded-2xl glass-panel border border-slate-700/20 text-slate-500 p-6 text-center">
          <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
          <p className="text-sm font-semibold text-slate-400">{error}</p>
          <p className="text-xs text-slate-500 max-w-xs mt-1">Make sure you have created some notes or uploaded documents, then click refresh.</p>
        </div>
      ) : graphData.nodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[400px] rounded-2xl glass-panel border border-slate-700/20 text-slate-500 text-center p-6">
          <Network className="h-12 w-12 text-slate-600 mb-2" />
          <p className="text-sm font-bold text-slate-400">Knowledge Map Empty</p>
          <p className="text-xs text-slate-500 max-w-xs mt-1">Create notes, upload documents, or start projects to render coordinates on the map.</p>
        </div>
      ) : (
        <KnowledgeGraph data={graphData} />
      )}
    </div>
  );
};

export default GraphView;
