import React, { useState, useRef, useEffect } from "react";
import {
  Terminal as TerminalIcon,
  X,
  Play,
  Trash2,
  Plus,
  Terminal,
  Activity,
  AlertTriangle,
  Info,
  CheckCircle,
  Code,
  CornerDownLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { TerminalSession, VSCodeSettings } from "../types";

interface BottomPanelProps {
  settings: VSCodeSettings;
  activeProject: string | null;
  terminalSessions: TerminalSession[];
  activeTerminalId: string;
  debugLogs: string[];
  problems: { file: string; line: number; message: string; severity: 'error' | 'warning' }[];
  outputLogs: string[];
  
  onAddTerminal: () => void;
  onRemoveTerminal: (id: string) => void;
  onSelectTerminal: (id: string) => void;
  onRunTerminalCommand: (command: string) => void;
  onClearTerminal: (id: string) => void;
  onClearDebugLogs: () => void;
  onClearOutputLogs: () => void;
  onExecuteDebugEval: (expression: string) => void;
}

export default function BottomPanel({
  settings,
  activeProject,
  terminalSessions,
  activeTerminalId,
  debugLogs,
  problems,
  outputLogs,
  onAddTerminal,
  onRemoveTerminal,
  onSelectTerminal,
  onRunTerminalCommand,
  onClearTerminal,
  onClearDebugLogs,
  onClearOutputLogs,
  onExecuteDebugEval
}: BottomPanelProps) {
  const [activeTab, setActiveTab] = useState<'terminal' | 'problems' | 'output' | 'debug'>("terminal");
  const [terminalInput, setTerminalInput] = useState("");
  const [debugInput, setDebugInput] = useState("");
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const debugEndRef = useRef<HTMLDivElement>(null);

  const activeTerminal = terminalSessions.find(t => t.id === activeTerminalId) || terminalSessions[0];

  // Auto-scroll terminal and debug console
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeTerminal?.history]);

  useEffect(() => {
    debugEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [debugLogs]);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;
    onRunTerminalCommand(terminalInput);
    setTerminalInput("");
  };

  const handleDebugSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debugInput.trim()) return;
    onExecuteDebugEval(debugInput);
    setDebugInput("");
  };

  return (
    <div
      className="bg-[#18181C] border-t border-[#2D2D35] flex flex-col overflow-hidden shrink-0"
      style={{ height: `${settings.bottomPanelHeight}px` }}
    >
      
      {/* TABS CONTROLLER HEADER */}
      <div className="h-9 bg-[#141418] border-b border-[#2D2D35] flex items-center justify-between px-3 shrink-0 select-none">
        <div className="flex items-center gap-4 h-full text-xs font-mono font-bold">
          
          <button
            onClick={() => setActiveTab("terminal")}
            className={`h-full px-2.5 transition-all relative flex items-center gap-1.5 ${
              activeTab === "terminal" ? "text-slate-100 font-bold border-b-2 border-b-blue-500" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5" />
            Terminal
            <span className="bg-slate-800 text-slate-400 text-[10px] px-1.5 py-0.2 rounded-full font-sans">
              {terminalSessions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("problems")}
            className={`h-full px-2.5 transition-all relative flex items-center gap-1.5 ${
              activeTab === "problems" ? "text-slate-100 font-bold border-b-2 border-b-blue-500" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Problems
            {problems.length > 0 && (
              <span className="bg-amber-950/40 text-amber-500 border border-amber-900/40 text-[10px] px-1.5 py-0.2 rounded-full font-sans font-bold">
                {problems.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("output")}
            className={`h-full px-2.5 transition-all relative flex items-center gap-1.5 ${
              activeTab === "output" ? "text-slate-100 font-bold border-b-2 border-b-blue-500" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            Output
          </button>

          <button
            onClick={() => setActiveTab("debug")}
            className={`h-full px-2.5 transition-all relative flex items-center gap-1.5 ${
              activeTab === "debug" ? "text-slate-100 font-bold border-b-2 border-b-blue-500" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            Debug Console
          </button>

        </div>

        {/* Action controls for the active bottom tab */}
        <div className="flex items-center gap-1.5">
          {activeTab === "terminal" && (
            <div className="flex items-center gap-1.5">
              
              {/* Terminal Sessions selection */}
              <select
                value={activeTerminalId}
                onChange={(e) => onSelectTerminal(e.target.value)}
                className="text-[10px] font-mono bg-[#1C1C22] border border-[#2D2D35] px-1.5 py-0.5 text-slate-300 rounded focus:outline-none"
              >
                {terminalSessions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <button
                onClick={onAddTerminal}
                title="New Terminal"
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              
              <button
                onClick={() => activeTerminal && onClearTerminal(activeTerminal.id)}
                title="Clear Logs"
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeTab === "debug" && (
            <button
              onClick={onClearDebugLogs}
              title="Clear debug logs"
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {activeTab === "output" && (
            <button
              onClick={onClearOutputLogs}
              title="Clear output channel"
              className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* TABS PANELS CONTENT */}
      <div className="flex-1 overflow-y-auto p-3.5 font-mono text-[11.5px] leading-relaxed custom-scrollbar bg-[#141418] min-h-0">
        
        {/* TERMINAL TAB */}
        {activeTab === "terminal" && activeTerminal && (
          <div className="h-full flex flex-col justify-between min-h-0">
            {/* Terminal History */}
            <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pb-2 min-h-0">
              <p className="text-slate-500 text-[10px] font-mono">
                VS Code Terminal Sandbox (Linux Container) • Work Directory: /workspaces/{activeTerminal.cwd}
              </p>
              {activeTerminal.history.map((line, idx) => (
                <div key={idx} className="whitespace-pre-wrap font-mono tracking-wide text-slate-300">
                  {line}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>

            {/* Prompt input field */}
            <form onSubmit={handleTerminalSubmit} className="flex items-center gap-1.5 border-t border-[#2D2D35] pt-2 mt-auto">
              <span className="text-emerald-400 font-bold select-none truncate max-w-[150px]">
                sh:{activeTerminal.cwd || "root"}$
              </span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                placeholder="Type terminal shell command (e.g., node main.js, python3 calc.py)..."
                className="flex-1 bg-transparent text-slate-200 text-xs focus:outline-none placeholder-slate-600 font-mono"
                autoFocus
              />
              <button type="submit" className="text-blue-500 hover:text-blue-400 px-1.5">
                <CornerDownLeft className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* PROBLEMS TAB */}
        {activeTab === "problems" && (
          <div className="space-y-2">
            {problems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-slate-500 text-center gap-2">
                <CheckCircle className="w-7 h-7 text-emerald-500" />
                <p className="text-xs">No static analyzer problems detected. Your workspace is error-free!</p>
              </div>
            ) : (
              problems.map((prob, idx) => (
                <div key={idx} className="flex items-start gap-2 py-1.5 border-b border-slate-900/60 last:border-0">
                  <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${prob.severity === 'error' ? 'text-rose-500' : 'text-amber-500'}`} />
                  <div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <span className="font-semibold">{prob.file} (Line {prob.line}):</span>
                      <span>{prob.message}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase">Linter Severity: {prob.severity}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* OUTPUT SYSTEM LOGS */}
        {activeTab === "output" && (
          <div className="space-y-1">
            <span className="text-blue-400 font-bold block mb-1">=== Build Output Logging Channel ===</span>
            {outputLogs.length === 0 ? (
              <p className="text-slate-500 italic">No output telemetry received in this session.</p>
            ) : (
              outputLogs.map((log, idx) => (
                <div key={idx} className="text-slate-300">
                  {log}
                </div>
              ))
            )}
          </div>
        )}

        {/* DEBUG CONSOLE EVALUATION */}
        {activeTab === "debug" && (
          <div className="h-full flex flex-col justify-between min-h-0">
            <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pb-2 min-h-0">
              <span className="text-purple-400 font-bold block mb-1">=== Interactive Debug Evaluator ===</span>
              {debugLogs.length === 0 ? (
                <p className="text-slate-500 italic">Debug Console empty. Start debugging to inspect output streams or evaluate statements.</p>
              ) : (
                debugLogs.map((log, idx) => (
                  <div key={idx} className="text-slate-300">
                    {log}
                  </div>
                ))
              )}
              <div ref={debugEndRef} />
            </div>

            <form onSubmit={handleDebugSubmit} className="flex items-center gap-1.5 border-t border-[#2D2D35] pt-2 mt-auto">
              <ChevronRight className="w-3.5 h-3.5 text-purple-400 shrink-0 select-none" />
              <input
                type="text"
                value={debugInput}
                onChange={(e) => setDebugInput(e.target.value)}
                placeholder="Evaluate expressions, variables or triggers here..."
                className="flex-1 bg-transparent text-slate-200 text-xs focus:outline-none placeholder-slate-600 font-mono"
              />
              <button type="submit" className="text-purple-500 hover:text-purple-400 px-1.5">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
              </button>
            </form>
          </div>
        )}

      </div>

    </div>
  );
}
