import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  X,
  Trash2,
  Bug,
  Code,
  Zap,
  CheckCircle,
  HelpCircle,
  Copy,
  Plus,
  RefreshCw,
  Cpu
} from "lucide-react";
import { AIChatMessage, EditorTab } from "../types";

interface AIChatSidebarProps {
  messages: AIChatMessage[];
  activeTab: EditorTab | null;
  onSendMessage: (text: string) => void;
  onClearHistory: () => void;
  onApplyCodeSnippet: (code: string) => void;
}

export default function AIChatSidebar({
  messages,
  activeTab,
  onSendMessage,
  onClearHistory,
  onApplyCodeSnippet
}: AIChatSidebarProps) {
  const [inputText, setInputText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  // Pre-made touch helpers for mobile coding assistance
  const triggerQuickPrompt = (promptType: 'explain' | 'audit' | 'optimize' | 'test') => {
    if (!activeTab) {
      onSendMessage(`I don't have any file open. Can you give me an overview of standard clean-coding guidelines for web or python applications?`);
      return;
    }

    const filename = activeTab.name;
    const code = activeTab.content;

    switch (promptType) {
      case 'explain':
        onSendMessage(`Explain the purpose and logic of the opened file "${filename}":\n\n\`\`\`\n${code}\n\`\`\``);
        break;
      case 'audit':
        onSendMessage(`Find bugs, memory leaks, security vulnerabilities or styling issues in the opened file "${filename}", and recommend concrete fixes:\n\n\`\`\`\n${code}\n\`\`\``);
        break;
      case 'optimize':
        onSendMessage(`Optimize the performance of this file "${filename}", suggesting cleaner syntax or lower computational complexity:\n\n\`\`\`\n${code}\n\`\`\``);
        break;
      case 'test':
        onSendMessage(`Generate a fully featured set of unit tests or validation scripts for the following code inside "${filename}":\n\n\`\`\`\n${code}\n\`\`\``);
        break;
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-[320px] flex flex-col bg-[#1E1E24] text-slate-200 border-l border-[#2D2D35] overflow-hidden shrink-0 select-none">
      
      {/* HEADER BAR */}
      <div className="h-10 border-b border-[#2D2D35] flex items-center justify-between px-3 shrink-0">
        <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-blue-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#00f5ff] animate-pulse" />
          Gemini AI Copilot
        </span>
        <button
          onClick={onClearHistory}
          title="Clear Conversation Logs"
          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-rose-400 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* QUICK TOUCH MOBILE BLUEPRINTS */}
      <div className="p-3 border-b border-[#2D2D35] bg-[#18181C]/40 space-y-2 shrink-0">
        <span className="text-[9.5px] font-bold text-slate-500 font-mono uppercase block">One-Tap Code Diagnostics</span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => triggerQuickPrompt('explain')}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700/80 rounded border border-slate-700/30 text-left text-[10px] font-medium text-slate-300 truncate"
          >
            Explain File
          </button>
          <button
            onClick={() => triggerQuickPrompt('audit')}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700/80 rounded border border-slate-700/30 text-left text-[10px] font-medium text-slate-300 truncate"
          >
            Audit Bugs
          </button>
          <button
            onClick={() => triggerQuickPrompt('optimize')}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700/80 rounded border border-slate-700/30 text-left text-[10px] font-medium text-slate-300 truncate"
          >
            Optimize Perf
          </button>
          <button
            onClick={() => triggerQuickPrompt('test')}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700/80 rounded border border-slate-700/30 text-left text-[10px] font-medium text-slate-300 truncate"
          >
            Generate Tests
          </button>
        </div>
      </div>

      {/* DIALOG MESSAGE TIMELINE */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar min-h-0 bg-[#16161A]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-center space-y-3">
            <Cpu className="w-8 h-8 text-slate-600 animate-pulse" />
            <div>
              <p className="text-xs font-bold text-slate-300">How can I assist your coding session?</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                I can explain complex files, generate HTML layouts, write python models, find styling issues or refactor files immediately!
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col space-y-1 ${isUser ? "items-end" : "items-start"}`}
              >
                <div className="text-[9px] font-mono text-slate-500 px-1">
                  {isUser ? "You" : "Gemini Copilot"} • {msg.timestamp}
                </div>
                <div className={`p-2.5 rounded-lg text-xs leading-relaxed select-text whitespace-pre-wrap ${
                  isUser
                    ? "bg-blue-600 text-white max-w-[85%] rounded-tr-none font-sans shadow-md"
                    : "bg-[#1E1E24] border border-slate-800 text-slate-200 max-w-[95%] rounded-tl-none font-sans"
                }`}>
                  {msg.content}
                </div>

                {/* Inline apply or copy logic for code responses */}
                {msg.codeSnippet && (
                  <div className="w-full bg-[#101014] border border-slate-800 rounded p-2 mt-1 space-y-1.5 font-mono text-[10.5px]">
                    <div className="flex justify-between items-center text-[9px] text-slate-500 pb-1 border-b border-slate-900">
                      <span>Snippet ({msg.codeSnippet.language})</span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => copyToClipboard(msg.codeSnippet!.code, msg.id)}
                          className="hover:text-white p-0.5"
                          title="Copy code"
                        >
                          {copiedId === msg.id ? "Copied!" : <Copy className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => onApplyCodeSnippet(msg.codeSnippet!.code)}
                          className="hover:text-[#00f5ff] p-0.5 flex items-center gap-0.5"
                          title="Apply snippet directly at editor cursor"
                        >
                          <Plus className="w-3.5 h-3.5" /> Apply
                        </button>
                      </div>
                    </div>
                    <pre className="overflow-x-auto p-1 text-slate-300 whitespace-pre custom-scrollbar max-h-48 leading-relaxed">
                      {msg.codeSnippet.code}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* INPUT FORM */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-[#2D2D35] bg-[#141418] shrink-0">
        <div className="flex items-center bg-[#1E1E24] border border-[#2D2D35] rounded-lg px-2.5 py-1.5 focus-within:border-blue-500 transition-all shadow-inner">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask Gemini to generate code, refactor..."
            className="flex-1 bg-transparent text-xs text-slate-200 focus:outline-none placeholder-slate-600 font-sans"
          />
          <button type="submit" className="text-blue-500 hover:text-blue-400 shrink-0">
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

    </div>
  );
}
