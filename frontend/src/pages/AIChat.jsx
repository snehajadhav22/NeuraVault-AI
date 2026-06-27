import React, { useState, useEffect, useRef } from "react";
import api from "../utils/api";
import { 
  Send, Bot, User, Sparkles, AlertCircle, Trash2, 
  ArrowRight, FileText, BookOpen, Brain, Terminal
} from "lucide-react";

const AIChat = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your NeuraVault AI memory assistant. Ask me anything about the notes, files, or project milestones you've saved, and I will search your knowledge base to retrieve insights instantly.",
      sources: []
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || input.trim();
    if (!text) return;

    if (!textToSend) setInput(""); // Clear input if sent from text area
    setErr("");
    
    // Add user message
    const userMsg = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await api.post("/api/chat/", { message: text });
      const assistantMsg = {
        role: "assistant",
        content: response.data.response,
        sources: response.data.sources || []
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Failed to query AI chat", error);
      setErr("Failed to connect to AI assistant. Make sure backend is running.");
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I had trouble retrieving your memory nodes. Please ensure the backend server and Gemini API keys are configured correctly.",
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Vault memory refreshed. Ask me a question about your personal knowledge documents!",
        sources: []
      }
    ]);
  };

  const suggestions = [
    "What interview preparation notes do I have?",
    "Summarize all my AI notes.",
    "What project ideas did I save last month?",
    "Find everything about Machine Learning."
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] rounded-2xl glass-panel border border-slate-700/40 overflow-hidden animate-fade-in select-none">
      {/* Chat header */}
      <div className="px-5 py-4 border-b border-slate-700/40 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl border border-primary/45">
            <Brain className="h-5 w-5 text-primary text-glow animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-none">Memory Assistant</h2>
            <p className="text-[10px] text-slate-400 mt-1">Cross-referencing vector index matches in real-time</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-800/60 transition-all text-xs flex items-center gap-1.5 border border-transparent hover:border-slate-800"
          title="Clear conversation"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Message viewport */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 select-text">
        {messages.map((msg, idx) => {
          const isBot = msg.role === "assistant";
          return (
            <div key={idx} className={`flex gap-3 max-w-[85%] ${isBot ? "mr-auto" : "ml-auto flex-row-reverse"}`}>
              {/* Avatar */}
              <div className={`h-8 w-8 rounded-xl border flex-shrink-0 flex items-center justify-center ${
                isBot 
                  ? "bg-slate-900 border-slate-700 text-primary" 
                  : "bg-primary/20 border-primary/40 text-primary"
              }`}>
                {isBot ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
              </div>

              {/* Message bubble */}
              <div className="space-y-2">
                <div className={`p-4 rounded-2xl text-xs leading-relaxed select-text ${
                  isBot 
                    ? "bg-slate-800/40 border border-slate-800/80 text-slate-200" 
                    : "bg-primary text-white"
                }`}>
                  <p className="whitespace-pre-wrap select-text">{msg.content}</p>
                </div>

                {/* Citation Sources panel if assistant has matches */}
                {isBot && msg.sources && msg.sources.length > 0 && (
                  <div className="bg-slate-950/20 border border-slate-800/60 rounded-xl p-3 space-y-2">
                    <span className="text-[9px] text-slate-500 uppercase font-semibold tracking-wider block">
                      Cited Sources:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.sources.map((src, sIdx) => (
                        <div 
                          key={sIdx} 
                          className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-900/30 border border-slate-800 hover:border-slate-700/50 cursor-pointer transition-colors"
                          onClick={() => {
                            window.location.href = src.type === "document" ? "/pdf-ingest" : "/vault";
                          }}
                        >
                          {src.type === "document" ? (
                            <FileText className="h-3.5 w-3.5 text-success flex-shrink-0" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5 text-purple-400 flex-shrink-0" />
                          )}
                          <div className="overflow-hidden">
                            <p className="text-[10px] text-slate-300 font-semibold truncate leading-tight">{src.title}</p>
                            <p className="text-[8px] text-slate-500 uppercase tracking-wider">{src.category}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-3 max-w-[80%] mr-auto items-center">
            <div className="h-8 w-8 rounded-xl bg-slate-900 border border-slate-700 text-primary flex items-center justify-center">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div className="flex gap-1.5 p-3 rounded-2xl bg-slate-800/20 border border-slate-800/40">
              <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested prompts & input box */}
      <div className="p-4 border-t border-slate-700/40 bg-slate-900/40 space-y-4">
        {/* Suggestion Chips (only show when conversation hasn't gone long) */}
        {messages.length <= 2 && !loading && (
          <div className="flex flex-wrap gap-2 justify-center">
            {suggestions.map((sug) => (
              <button
                key={sug}
                onClick={() => handleSendMessage(sug)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/20 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-slate-200 transition-all font-medium"
              >
                <span>{sug}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {/* Input box */}
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask NeuraVault AI... (Press Enter to send)"
            rows="1"
            className="w-full pl-4 pr-12 py-3.5 rounded-2xl glass-input text-xs resize-none"
            style={{ maxHeight: "80px" }}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !input.trim()}
            className="absolute right-3.5 top-3 p-1.5 rounded-xl bg-primary text-white border-glow hover:bg-blue-600 disabled:opacity-40 transition-all"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
