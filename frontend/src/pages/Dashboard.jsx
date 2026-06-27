import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import {
  BookOpen,
  FileText,
  Briefcase,
  Bot,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Brain,
  Calendar,
  Sparkles,
  Award
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend
} from "recharts";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/api/analytics/");
        setData(response.data);
      } catch (err) {
        console.error("Failed to load dashboard statistics", err);
        setError("Failed to load dashboard data. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const stats = data?.stats || {
    total_notes: 0,
    total_pdfs: 0,
    total_projects: 0,
    ai_queries_used: 0,
    knowledge_growth_percent: 0.0
  };

  const statCards = [
    {
      name: "Total Notes",
      value: stats.total_notes,
      change: "Notes vault",
      icon: BookOpen,
      color: "from-violet-500/20 to-purple-500/5 border-violet-500/30 text-purple-400",
      link: "/vault"
    },
    {
      name: "Total PDFs",
      value: stats.total_pdfs,
      change: "Uploaded files",
      icon: FileText,
      color: "from-success/20 to-green-500/5 border-success/30 text-green-400",
      link: "/pdf-ingest"
    },
    {
      name: "Total Projects",
      value: stats.total_projects,
      change: "Active milestones",
      icon: Briefcase,
      color: "from-blue-500/20 to-indigo-500/5 border-blue-500/30 text-blue-400",
      link: "/projects"
    },
    {
      name: "AI Queries Used",
      value: stats.ai_queries_used,
      change: "Memory assistant",
      icon: Bot,
      color: "from-amber-500/20 to-yellow-500/5 border-amber-500/30 text-amber-400",
      link: "/chat"
    }
  ];

  const BAR_COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444"];

  return (
    <div className="space-y-8 animate-fade-in select-none">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Second Brain Dashboard <Brain className="h-6 w-6 text-primary text-glow animate-pulse" />
          </h1>
          <p className="text-slate-400 text-sm mt-1">Interact with your personal knowledge base and insights.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/vault"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-xl text-xs font-semibold text-white transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Note</span>
          </Link>
          <Link
            to="/pdf-ingest"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-xl text-xs font-semibold border-glow transition-all"
          >
            <FileText className="h-4 w-4" />
            <span>Upload PDF</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.name}
              to={card.link}
              className={`p-6 rounded-2xl glass-panel glass-panel-hover border bg-gradient-to-br ${card.color} flex flex-col justify-between h-36`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.name}</span>
                <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-white tracking-tight">{card.value}</span>
                <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                  {card.change}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Growth Metric callout */}
      {stats.knowledge_growth_percent > 0 && (
        <div className="p-4 rounded-2xl glass-panel bg-gradient-to-r from-primary/10 via-background to-transparent border border-primary/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/20 text-primary border border-primary/30">
              <TrendingUp className="h-5 w-5 text-glow" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Rapid Growth Detected</p>
              <p className="text-xs text-slate-400">Your knowledge vault has expanded by <span className="text-primary font-bold">{stats.knowledge_growth_percent}%</span> this week.</p>
            </div>
          </div>
          <Link to="/insights" className="text-xs text-primary font-bold hover:underline whitespace-nowrap">View Insights &rarr;</Link>
        </div>
      )}

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Area Chart */}
        <div className="lg:col-span-2 rounded-2xl glass-panel border border-slate-700/40 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white">Weekly Ingestion Flow</h3>
              <p className="text-xs text-slate-500 mt-0.5">Number of notes and documents processed</p>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
              <Calendar className="h-3 w-3" />
              <span>Last 7 Days</span>
            </div>
          </div>
          <div className="h-[250px] w-full">
            {data?.weekly_activity && data.weekly_activity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.weekly_activity} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="notesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="docsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area type="monotone" dataKey="notes_count" name="Notes written" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#notesGrad)" />
                  <Area type="monotone" dataKey="documents_count" name="PDFs parsed" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#docsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">No activity registered yet.</div>
            )}
          </div>
        </div>

        {/* Categories Bar Chart */}
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Categories Split</h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribution of topics across brain</p>
          </div>
          <div className="h-[210px] w-full my-4">
            {data?.categories && data.categories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.categories} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                  <XAxis type="number" stroke="#64748B" fontSize={9} tickLine={false} axisLine={false} hide />
                  <YAxis dataKey="category" type="category" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} width={80} />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.02)" }}
                    contentStyle={{
                      backgroundColor: "#1E293B",
                      borderColor: "rgba(255,255,255,0.08)",
                      borderRadius: "12px",
                      color: "white",
                      fontSize: "12px"
                    }}
                  />
                  <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={12}>
                    {data.categories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 italic">Save notes with categories to view split.</div>
            )}
          </div>
          <div className="text-[10px] text-slate-500 text-center">
            {data?.categories?.length || 0} unique categories logged
          </div>
        </div>
      </div>

      {/* AI Features Shortcut / Learning quick panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-violet-500/20 text-violet-400 border border-violet-500/30">
              <Sparkles className="h-6 w-6 text-glow" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Practice Flashcards</h4>
              <p className="text-xs text-slate-400 mt-0.5">Test memory using AI generated flashcard sets.</p>
            </div>
          </div>
          <Link
            to="/flashcards"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-white transition-colors border border-slate-700/60"
          >
            Review
          </Link>
        </div>

        <div className="rounded-2xl glass-panel border border-slate-700/40 p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-green-500/20 text-green-400 border border-green-500/30">
              <Award className="h-6 w-6 text-glow" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Quiz Center</h4>
              <p className="text-xs text-slate-400 mt-0.5">Generate multiple-choice quizzes from content.</p>
            </div>
          </div>
          <Link
            to="/quizzes"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-white transition-colors border border-slate-700/60"
          >
            Solve
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
