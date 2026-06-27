import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { ShieldAlert, Users, Database, BookOpen, FileText, Activity, AlertTriangle } from "lucide-react";

const Admin = () => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const fetchAdminStats = async () => {
      try {
        const response = await api.get("/api/admin/stats");
        setStats(response.data);
      } catch (err) {
        console.error("Failed to load admin stats", err);
        setError("Access Denied. You must be an administrator to retrieve platform stats.");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 space-y-4">
        <AlertTriangle className="h-12 w-12 text-red-500 animate-bounce" />
        <h2 className="text-xl font-bold text-white">Administrative Access Required</h2>
        <p className="text-sm text-slate-400 max-w-sm">
          You do not have the required permissions to view platform-wide stats. Please contact the administrator.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 max-w-lg mx-auto">
        {error}
      </div>
    );
  }

  const pStats = stats?.platform_stats || {};
  const metrics = stats?.performance_metrics || {};

  const statsItems = [
    { name: "Registered Users", value: pStats.total_users, icon: Users, color: "text-blue-400" },
    { name: "Knowledge Notes", value: pStats.total_notes, icon: BookOpen, color: "text-purple-400" },
    { name: "Uploaded Documents", value: pStats.total_documents, icon: FileText, color: "text-green-400" },
    { name: "AI Queries Processed", value: pStats.total_ai_queries, icon: Activity, color: "text-amber-400" }
  ];

  return (
    <div className="space-y-8 animate-fade-in select-none">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          Admin Console <ShieldAlert className="h-6 w-6 text-red-500 text-glow" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Review platform statistics, user databases, and core server statuses.
        </p>
      </div>

      {/* Grid: 4 Core Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.name} className="p-5 rounded-2xl glass-panel border border-slate-800/80 bg-slate-900/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">{item.name}</p>
                <p className="text-2xl font-extrabold text-white mt-1">{item.value}</p>
              </div>
              <div className={`p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Platform & Server Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core elements breakdown */}
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <Database className="h-4.5 w-4.5 text-primary" />
            Workspace Components
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-slate-950/20 border border-slate-850 rounded-xl">
              <span className="text-slate-500 uppercase tracking-wider text-[8px] font-bold">Projects Created</span>
              <p className="text-base font-bold text-white mt-1">{pStats.total_projects}</p>
            </div>
            <div className="p-3.5 bg-slate-950/20 border border-slate-850 rounded-xl">
              <span className="text-slate-500 uppercase tracking-wider text-[8px] font-bold">Checklist Tasks</span>
              <p className="text-base font-bold text-white mt-1">{pStats.total_tasks}</p>
            </div>
            <div className="p-3.5 bg-slate-950/20 border border-slate-850 rounded-xl">
              <span className="text-slate-500 uppercase tracking-wider text-[8px] font-bold">Revision Cards</span>
              <p className="text-base font-bold text-white mt-1">{pStats.total_flashcards}</p>
            </div>
            <div className="p-3.5 bg-slate-950/20 border border-slate-850 rounded-xl">
              <span className="text-slate-500 uppercase tracking-wider text-[8px] font-bold">Quizzes Attempted</span>
              <p className="text-base font-bold text-white mt-1">{pStats.total_quizzes}</p>
            </div>
          </div>
        </div>

        {/* Server & Engine Health metrics */}
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
            <ShieldAlert className="h-4.5 w-4.5 text-red-500" />
            Engine Health & Averages
          </h3>

          <div className="space-y-3 text-xs leading-loose">
            <div className="flex justify-between border-b border-slate-900 pb-1">
              <span className="text-slate-400">Average Notes / User</span>
              <span className="font-bold text-white">{metrics.avg_notes_per_user}</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-1">
              <span className="text-slate-400">Average PDFs / User</span>
              <span className="font-bold text-white">{metrics.avg_docs_per_user}</span>
            </div>
            <div className="flex justify-between border-b border-slate-900 pb-1">
              <span className="text-slate-400">SQL Database Health</span>
              <span className="font-semibold text-success">{metrics.db_status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Vector Recall Engine</span>
              <span className="font-semibold text-primary">{metrics.vectordb_status}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
