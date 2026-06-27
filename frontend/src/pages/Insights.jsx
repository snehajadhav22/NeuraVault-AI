import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { 
  TrendingUp, Sparkles, Brain, Award, BookOpen, 
  FileText, Calendar, Compass, HelpCircle, ArrowUpRight
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend
} from "recharts";

const Insights = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/api/analytics/");
        setData(response.data);
      } catch (err) {
        console.error("Failed to load insights details", err);
        setError("Error loading insights.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const categories = data?.categories || [];
  const topTags = data?.top_tags || [];
  const stats = data?.stats || { total_notes: 0, total_pdfs: 0, total_projects: 0, ai_queries_used: 0 };

  const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#EC4899"];

  // Compute mock recommendations based on actual user counts
  const generateAILearningTrends = () => {
    const totalItems = stats.total_notes + stats.total_pdfs;
    if (totalItems === 0) {
      return [
        {
          trend: "Warmup Phase",
          detail: "Add your first developer note or ingest a resume PDF to kick off vector mapping pipelines.",
          type: "Info"
        }
      ];
    }

    const trends = [
      {
        trend: "Tag Hierarchy Consolidation",
        detail: `You have aggregate tag usages. Consolidate tags like #${topTags[0]?.tag || "general"} to build tighter knowledge relationships.`,
        type: "Actionable"
      },
      {
        trend: "Ingestion Velocity",
        detail: `Ingesting ${stats.total_pdfs} PDF files and ${stats.total_notes} notes. Keep a balanced feed of unstructured data for cohesive AI chat references.`,
        type: "Concept"
      }
    ];

    if (stats.total_projects > 0) {
      trends.push({
        trend: "Anchor Checklists",
        detail: "Link more study materials directly to your active milestones. Connected components render visually in the Graph workspace.",
        type: "Growth"
      });
    }

    return trends;
  };

  return (
    <div className="space-y-8 animate-fade-in select-none">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          AI Insights & Analytics <TrendingUp className="h-6 w-6 text-primary" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Review your personal learning velocity, category distributions, and AI feedback.
        </p>
      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Activity flow */}
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              Ingestion Velocity
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Timeline of notes and files saved daily</p>
          </div>
          <div className="h-[250px] w-full">
            {data?.weekly_activity && data.weekly_activity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weekly_activity} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748B" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1E293B",
                      borderColor: "rgba(255,255,255,0.08)",
                      borderRadius: "12px",
                      color: "white",
                      fontSize: "12px"
                    }}
                  />
                  <Area type="monotone" dataKey="notes_count" name="Notes" stroke="#8B5CF6" fill="rgba(139, 92, 246, 0.1)" strokeWidth={2} />
                  <Area type="monotone" dataKey="documents_count" name="PDF Files" stroke="#22C55E" fill="rgba(34, 197, 94, 0.1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">No activity registered.</div>
            )}
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-success" />
              Category Focus Areas
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Proportion of topics within vault</p>
          </div>
          <div className="h-[250px] w-full flex items-center justify-center">
            {categories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categories}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="category"
                  >
                    {categories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1E293B",
                      borderColor: "rgba(255,255,255,0.08)",
                      borderRadius: "12px",
                      color: "white",
                      fontSize: "12px"
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "10px", color: "white" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-500 italic">Create categorized notes to render proportions.</div>
            )}
          </div>
        </div>
      </div>

      {/* Tags Frequency Table & AI Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Frequently used tags (2 cols) */}
        <div className="lg:col-span-2 rounded-2xl glass-panel border border-slate-700/40 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-amber-500" />
              Frequently Used Tags
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Most common labels indexed by AI</p>
          </div>

          <div className="my-4 space-y-3">
            {topTags.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-10">No tags aggregated yet.</p>
            ) : (
              topTags.map((t, idx) => (
                <div key={t.tag} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">#{t.tag}</span>
                    <span className="text-slate-400">{t.count} occurrences</span>
                  </div>
                  <div className="w-full bg-slate-950/30 rounded-full h-1.5 border border-slate-900">
                    <div 
                      className="bg-amber-500 h-1.5 rounded-full"
                      style={{ width: `${(t.count / topTags[0].count) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="text-[9px] text-slate-500 text-center">
            Tags are extracted automatically from notes and PDFs.
          </div>
        </div>

        {/* AI Recommendations (3 cols) */}
        <div className="lg:col-span-3 rounded-2xl glass-panel border border-slate-700/40 p-5 space-y-4">
          <div className="border-b border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-glow text-primary animate-pulse" />
              AI Learning & Growth Trends
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Recommendations from your Second Brain assistant</p>
          </div>

          <div className="space-y-4">
            {generateAILearningTrends().map((tr, idx) => (
              <div 
                key={idx} 
                className="p-4 rounded-xl bg-slate-900/40 border border-slate-850 flex items-start gap-3 hover:border-slate-800 transition-colors"
              >
                <div className="bg-primary/20 text-primary border border-primary/30 p-1.5 rounded-lg flex-shrink-0 text-glow">
                  <Brain className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-white">{tr.trend}</h4>
                    <span className="text-[8px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-semibold uppercase">{tr.type}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-1 select-text">{tr.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;
