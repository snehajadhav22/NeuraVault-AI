import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  MessageSquareCode,
  Search,
  Network,
  Briefcase,
  Sparkles,
  Award,
  TrendingUp,
  User,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  BrainCircuit
} from "lucide-react";

const Navbar = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Knowledge Vault", path: "/vault", icon: BookOpen },
    { name: "PDF Ingestion", path: "/pdf-ingest", icon: FileText },
    { name: "AI Chat", path: "/chat", icon: MessageSquareCode },
    { name: "Smart Search", path: "/search", icon: Search },
    { name: "Knowledge Graph", path: "/graph", icon: Network },
    { name: "Projects", path: "/projects", icon: Briefcase },
    { name: "AI Flashcards", path: "/flashcards", icon: Sparkles },
    { name: "AI Quiz Generator", path: "/quizzes", icon: Award },
    { name: "Insights & Growth", path: "/insights", icon: TrendingUp },
    { name: "User Profile", path: "/profile", icon: User },
  ];

  if (isAdmin) {
    navItems.push({ name: "Admin Panel", path: "/admin", icon: ShieldAlert });
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between text-slate-300">
      {/* Brand Logo */}
      <div className="p-5 border-b border-slate-700/40 flex items-center gap-3">
        <div className="bg-primary/20 p-2 rounded-xl border border-primary/45">
          <BrainCircuit className="h-6 w-6 text-primary text-glow" />
        </div>
        <span className="font-bold text-xl tracking-tight text-white">
          Neura<span className="text-primary">Vault</span> <span className="text-xs uppercase px-1.5 py-0.5 rounded bg-primary/20 border border-primary/30 text-primary">AI</span>
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-210px)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-150 group ${
                isActive
                  ? "bg-primary text-white font-medium border-glow"
                  : "hover:bg-slate-800/40 hover:text-white"
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? "text-white" : "text-slate-400 group-hover:text-primary transition-colors"}`} />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Session Details & Logout */}
      <div className="p-4 border-t border-slate-700/40 bg-slate-900/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-9 w-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-white font-semibold">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.name || "User"}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email || ""}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20 transition-all duration-150 text-sm"
        >
          <LogOut className="h-5 w-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:block w-64 fixed top-0 bottom-0 left-0 z-20 glass-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Top Navbar */}
      <header className="md:hidden w-full h-16 fixed top-0 left-0 right-0 z-20 glass-panel border-b border-slate-700/40 flex items-center justify-between px-5">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-primary text-glow" />
          <span className="font-bold text-lg text-white">NeuraVault AI</span>
        </div>
        <button onClick={toggleSidebar} className="p-1 rounded bg-slate-800 text-slate-300">
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Sidebar Drawer for Mobile */}
      <div
        className={`md:hidden fixed inset-0 z-30 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="fixed inset-0 bg-black/60" onClick={toggleSidebar}></div>
        <aside className="absolute top-0 bottom-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-40">
          <SidebarContent />
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 min-h-screen flex flex-col pt-16 md:pt-0">
        <main className="flex-grow p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Navbar;
