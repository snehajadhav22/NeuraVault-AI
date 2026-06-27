import React, { useState } from "react";
import { Bold, Italic, Heading, List, Quote, Code, Eye, Edit3 } from "lucide-react";

const RichTextEditor = ({ value, onChange, placeholder = "Start typing your note..." }) => {
  const [tab, setTab] = useState("edit"); // "edit" or "preview"

  const insertText = (before, after = "") => {
    const textarea = document.getElementById("note-content-textarea");
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    const replacement = before + selected + after;

    onChange(text.substring(0, start) + replacement + text.substring(end));
    
    // Focus back and set selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 10);
  };

  // Simple Markdown-like formatter for preview mode
  const renderMarkdown = (md) => {
    if (!md) return '<p class="text-slate-400 italic">No content to preview.</p>';

    let html = md
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Headings
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-white mt-4 mb-2">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-white mt-5 mb-2">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-white mt-6 mb-3">$1</h1>');

    // Bold & Italic
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em class="italic text-slate-300">$1</em>');

    // Quotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-primary pl-4 py-1 my-2 bg-slate-800/25 rounded-r text-slate-300">$1</blockquote>');

    // Code Blocks
    html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-slate-900/60 border border-slate-700/50 p-3 rounded-lg my-3 font-mono text-sm overflow-x-auto text-primary"><code>$1</code></pre>');
    html = html.replace(/`(.*?)`/g, '<code class="bg-slate-900/40 border border-slate-800 px-1.5 py-0.5 rounded font-mono text-sm text-primary">$1</code>');

    // Lists
    html = html.replace(/^\- (.*$)/gim, '<li class="list-disc list-inside ml-4 text-slate-300">$1</li>');

    // Paragraphs / Newlines
    html = html.split("\n\n").map(para => {
      if (para.trim().startsWith("<h") || para.trim().startsWith("<blockquote") || para.trim().startsWith("<pre") || para.trim().startsWith("<li")) {
        return para;
      }
      return `<p class="mb-3 text-slate-300 leading-relaxed">${para.replace(/\n/g, "<br/>")}</p>`;
    }).join("");

    return html;
  };

  return (
    <div className="w-full flex flex-col rounded-2xl glass-panel overflow-hidden border border-slate-700/40">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700/40 bg-slate-900/40">
        <div className="flex items-center gap-1">
          {tab === "edit" && (
            <>
              <button
                type="button"
                onClick={() => insertText("**", "**")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertText("*", "*")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Italic"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertText("## ")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Header"
              >
                <Heading className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertText("- ")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="List"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertText("> ")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Quote"
              >
                <Quote className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertText("```\n", "\n```")}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                title="Code block"
              >
                <Code className="h-4 w-4" />
              </button>
              <div className="w-px h-5 bg-slate-700/60 mx-1"></div>
            </>
          )}
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-950/40 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setTab("edit")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
              tab === "edit" ? "bg-primary text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Edit3 className="h-3 w-3" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
              tab === "preview" ? "bg-primary text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="relative min-h-[300px] bg-slate-900/10">
        {tab === "edit" ? (
          <textarea
            id="note-content-textarea"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full min-h-[300px] max-h-[600px] p-4 bg-transparent border-0 resize-y text-white font-mono text-sm focus:ring-0 focus:outline-none placeholder-slate-500 leading-relaxed"
          />
        ) : (
          <div
            className="w-full min-h-[300px] p-4 overflow-y-auto max-h-[600px] prose prose-invert select-text"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
          />
        )}
      </div>
    </div>
  );
};

export default RichTextEditor;
