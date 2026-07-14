import React, { useRef, useState, useEffect } from "react";
import Editor, { Monaco } from "@monaco-editor/react";
import {
  X,
  Save,
  Undo2,
  Redo2,
  Sparkles,
  HelpCircle,
  Code,
  FileText,
  Terminal,
  Zap,
  Info,
  ChevronRight,
  ChevronLeft,
  Play,
  Eye,
  EyeOff,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  Globe,
  Trash2,
  AlertCircle
} from "lucide-react";
import { EditorTab, VSCodeSettings } from "../types";

interface EditorAreaProps {
  tabs: EditorTab[];
  activeTabIndex: number;
  settings: VSCodeSettings;
  onTabChange: (index: number) => void;
  onTabClose: (index: number) => void;
  onContentChange: (content: string) => void;
  onSaveFile: () => void;
  onTriggerInlineAI: (editor: any, monaco: Monaco) => void;
  onAIExplainCode: (selectedText: string) => void;
  onRunFile?: (path: string, content: string) => void;
}

interface BrowserLog {
  type: 'log' | 'error' | 'warn' | 'system';
  text: string;
  time: string;
}

export default function EditorArea({
  tabs,
  activeTabIndex,
  settings,
  onTabChange,
  onTabClose,
  onContentChange,
  onSaveFile,
  onTriggerInlineAI,
  onAIExplainCode,
  onRunFile
}: EditorAreaProps) {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // UI States
  const [selectedText, setSelectedText] = useState("");
  const [aiSuggestionsLoading, setAiSuggestionsLoading] = useState(false);
  
  // Preview System States
  const [previewMode, setPreviewMode] = useState<'none' | 'split'>("none");
  const [viewportSize, setViewportSize] = useState<'mobile' | 'tablet' | 'desktop'>("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const [showBrowserConsole, setShowBrowserConsole] = useState(false);
  const [browserLogs, setBrowserLogs] = useState<BrowserLog[]>([
    { type: 'system', text: "🚀 Live Server Local Host Listening on Port 5500", time: new Date().toLocaleTimeString() }
  ]);

  // Active tab convenience variable
  const activeTab = tabs[activeTabIndex];

  // Auto-reload preview when active HTML content changes (Hot Reloading!)
  useEffect(() => {
    if (previewMode !== "none" && activeTab && isHTMLFile(activeTab.path)) {
      const delayDebounce = setTimeout(() => {
        // Trigger save and increment reload key to refresh iframe
        onSaveFile();
        setReloadKey(prev => prev + 1);
      }, 1000);
      return () => clearTimeout(delayDebounce);
    }
  }, [activeTab?.content]);

  // Capture editor selection for AI code explain or autocomplete helpers
  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Listen to selection changes
    editor.onDidChangeCursorSelection((e: any) => {
      const model = editor.getModel();
      const selection = editor.getSelection();
      if (model && selection) {
        const text = model.getValueInRange(selection);
        setSelectedText(text);
      }
    });
  };

  // Language & execution helper checkers
  const getLanguageFromPath = (pathString: string): string => {
    const ext = pathString.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "py": return "python";
      case "js": return "javascript";
      case "jsx": return "javascript";
      case "ts": return "typescript";
      case "tsx": return "typescript";
      case "html": return "html";
      case "css": return "css";
      case "json": return "json";
      case "sh": return "shell";
      case "bash": return "shell";
      case "sql": return "sql";
      case "go": return "go";
      case "rs": return "rust";
      case "cpp": return "cpp";
      case "c": return "c";
      case "java": return "java";
      default: return "plaintext";
    }
  };

  const isRunnableScript = (pathString: string): boolean => {
    const ext = pathString.split(".").pop()?.toLowerCase();
    return ["py", "js", "ts", "sh", "bash"].includes(ext || "");
  };

  const isHTMLFile = (pathString: string): boolean => {
    const ext = pathString.split(".").pop()?.toLowerCase();
    return ["html", "htm"].includes(ext || "");
  };

  const handleRunScript = () => {
    if (activeTab && onRunFile) {
      onRunFile(activeTab.path, activeTab.content);
    }
  };

  const toggleLivePreview = () => {
    if (previewMode === "none") {
      setPreviewMode("split");
      // Append initial setup log
      setBrowserLogs([
        { type: 'system', text: `🔄 Activating Live Server at http://localhost:5500/${activeTab?.path || ''}`, time: new Date().toLocaleTimeString() }
      ]);
    } else {
      setPreviewMode("none");
    }
  };

  const handleRefreshPreview = () => {
    setReloadKey(prev => prev + 1);
  };

  const triggerUndo = () => {
    if (editorRef.current) {
      editorRef.current.trigger("keyboard", "undo", null);
    }
  };

  const triggerRedo = () => {
    if (editorRef.current) {
      editorRef.current.trigger("keyboard", "redo", null);
    }
  };

  // Intercept Logs from HTML Iframe preview
  const handleIframeLoad = () => {
    if (!iframeRef.current) return;
    try {
      const iframe = iframeRef.current;
      const iframeWindow = iframe.contentWindow;
      if (!iframeWindow) return;

      setBrowserLogs(prev => [
        ...prev,
        { type: 'system', text: "⚡ Hot reload applied. Browser reconnected.", time: new Date().toLocaleTimeString() }
      ]);

      // Override console methods
      const originalLog = iframeWindow.console.log;
      const originalWarn = iframeWindow.console.warn;
      const originalError = iframeWindow.console.error;

      iframeWindow.console.log = (...args: any[]) => {
        originalLog.apply(iframeWindow.console, args);
        const formatted = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
        setBrowserLogs(prev => [
          ...prev,
          { type: 'log', text: formatted, time: new Date().toLocaleTimeString() }
        ]);
      };

      iframeWindow.console.warn = (...args: any[]) => {
        originalWarn.apply(iframeWindow.console, args);
        const formatted = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
        setBrowserLogs(prev => [
          ...prev,
          { type: 'warn', text: formatted, time: new Date().toLocaleTimeString() }
        ]);
      };

      iframeWindow.console.error = (...args: any[]) => {
        originalError.apply(iframeWindow.console, args);
        const formatted = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
        setBrowserLogs(prev => [
          ...prev,
          { type: 'error', text: formatted, time: new Date().toLocaleTimeString() }
        ]);
      };

      // Unhandled runtime errors catcher
      iframeWindow.addEventListener("error", (e) => {
        setBrowserLogs(prev => [
          ...prev,
          { type: 'error', text: `Uncaught Error: ${e.message} (${e.filename?.split("/").pop()}:${e.lineno})`, time: new Date().toLocaleTimeString() }
        ]);
      });

    } catch (err) {
      // CORS constraints fallback (should not trigger as it is relative same origin /api/preview)
    }
  };

  // Custom AI Autocomplete inserter
  const handleInlineAIAutocomplete = async () => {
    if (!editorRef.current) return;
    const editor = editorRef.current;
    const model = editor.getModel();
    const position = editor.getPosition();
    if (!model || !position) return;

    setAiSuggestionsLoading(true);
    try {
      const value = model.getValue();
      const cursorOffset = model.getOffsetAt(position);

      const codeBefore = value.substring(0, cursorOffset);
      const codeAfter = value.substring(cursorOffset);

      const res = await fetch("/api/ai/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codeBefore,
          codeAfter,
          filePath: activeTab.path,
          language: getLanguageFromPath(activeTab.path)
        })
      });

      if (res.ok) {
        const { suggestion } = await res.json();
        if (suggestion) {
          const range = new monacoRef.current!.Range(
            position.lineNumber,
            position.column,
            position.lineNumber,
            position.column
          );
          const id = { major: 1, minor: 1 };
          const op = { identifier: id, range, text: suggestion, forceMoveMarkers: true };
          editor.executeEdits("copilot-suggest", [op]);
        }
      }
    } catch (err) {
      console.error("AI Autocomplete error:", err);
    } finally {
      setAiSuggestionsLoading(false);
    }
  };

  // Generate breadcrumbs from path
  const renderBreadcrumbs = () => {
    if (!activeTab) return null;
    const parts = activeTab.path.split("/");
    return (
      <div className="flex items-center gap-1 px-3 py-1 bg-[#1A1A20] text-[11px] text-slate-400 font-mono select-none border-b border-[#2D2D35] truncate shrink-0">
        <span className="hover:text-white cursor-pointer">workspace</span>
        {parts.map((p, idx) => (
          <React.Fragment key={idx}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className={`${idx === parts.length - 1 ? "text-slate-200 font-semibold" : "hover:text-white cursor-pointer"} truncate`}>
              {p}
            </span>
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1E1E24] overflow-hidden relative min-h-0">
      
      {/* TABS HEADER BAR WITH CONTEXT RUN ACTIONS */}
      <div className="h-9 bg-[#18181C] border-b border-[#2D2D35] flex items-center justify-between select-none shrink-0 z-10">
        <div className="flex-1 flex items-center overflow-x-auto h-full custom-scrollbar">
          {tabs.map((tab, idx) => {
            const isActive = idx === activeTabIndex;
            return (
              <div
                key={tab.path}
                onClick={() => onTabChange(idx)}
                className={`group flex items-center gap-2 px-4 h-full text-xs font-medium border-r border-[#2D2D35] cursor-pointer transition-all shrink-0 ${
                  isActive
                    ? "bg-[#1E1E24] text-slate-100 border-t-2 border-t-blue-500 font-semibold"
                    : "text-slate-400 hover:text-slate-200 bg-[#141418]/60"
                }`}
              >
                <FileText className={`w-3.5 h-3.5 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
                <span className="truncate max-w-[120px]">{tab.name}</span>
                
                {/* Tab control: circle if dirty (unsaved), X to close */}
                <div className="w-4 h-4 flex items-center justify-center rounded hover:bg-slate-800/80 transition-all">
                  {tab.isDirty ? (
                    <span className="w-2 h-2 rounded-full bg-blue-500 group-hover:hidden" />
                  ) : null}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTabClose(idx);
                    }}
                    className={`text-slate-500 hover:text-white shrink-0 ${tab.isDirty ? "hidden group-hover:block" : "block"}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}

          {tabs.length === 0 && (
            <div className="flex items-center text-xs text-slate-500 italic pl-4">No active editor tabs. Open a file from the explorer sidebar to begin coding.</div>
          )}
        </div>

        {/* Dynamic Context Actions (Run Script / Live Server) */}
        {activeTab && (
          <div className="flex items-center gap-2 px-3 h-full border-l border-[#2D2D35] bg-[#18181C]/90 shrink-0 select-none">
            {isRunnableScript(activeTab.path) && (
              <button
                onClick={handleRunScript}
                title="Run script execution directly in Integrated Terminal"
                className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-mono font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Code</span>
              </button>
            )}

            {isHTMLFile(activeTab.path) && (
              <button
                onClick={toggleLivePreview}
                title="Toggle Webpage Live Server Preview"
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-mono font-bold transition-all shadow-sm active:scale-95 cursor-pointer border ${
                  previewMode !== "none"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                    : "bg-blue-600 hover:bg-blue-500 text-white border-transparent"
                }`}
              >
                {previewMode !== "none" ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{previewMode !== "none" ? "Close Preview" : "Go Live"}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* BREADCRUMBS ROW */}
      {renderBreadcrumbs()}

      {/* SPLIT VIEW (EDITOR & PREVIEW SIDE-BY-SIDE) */}
      <div className="flex-1 flex min-h-0 relative">
        
        {/* LEFT COLUMN: THE MONACO CODE EDITOR CANVAS */}
        <div className="flex-1 flex flex-col min-h-0 relative">
          
          {/* FLOATING TOUCH OPTIMIZATION TOOLBAR (COLLAPSED ON MOBILE BY SETTINGS IF NEEDED) */}
          {settings.showTouchHelpers && activeTab && (
            <div className="absolute top-4 right-6 z-40 bg-[#18181C]/95 backdrop-blur-md border border-[#2D2D35] rounded-xl px-2.5 py-1.5 flex items-center gap-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.6)] transition-all">
              <button
                onClick={onSaveFile}
                title="Save file (Ctrl+S)"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
              >
                <Save className="w-3.5 h-3.5 text-blue-400" />
                Save
              </button>
              
              <div className="h-4 w-[1px] bg-slate-800" />

              <button
                onClick={triggerUndo}
                title="Undo"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition-all"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={triggerRedo}
                title="Redo"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg active:scale-95 transition-all"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-slate-800" />

              {/* Autocomplete / Copilot quick bubble */}
              <button
                onClick={handleInlineAIAutocomplete}
                disabled={aiSuggestionsLoading}
                title="Gemini Autocomplete Code"
                className="p-1.5 bg-blue-950/40 hover:bg-blue-900/40 border border-blue-800/40 text-blue-300 rounded-lg active:scale-95 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
              >
                <Sparkles className={`w-3.5 h-3.5 text-blue-400 ${aiSuggestionsLoading ? "animate-spin" : ""}`} />
                {aiSuggestionsLoading ? "..." : "Copilot"}
              </button>

              {/* Extra Run Trigger on Touch helpers */}
              {isRunnableScript(activeTab.path) && (
                <button
                  onClick={handleRunScript}
                  title="Run Code Script"
                  className="p-1.5 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-800/40 text-emerald-300 rounded-lg active:scale-95 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  Run
                </button>
              )}

              {/* Extra Live server preview toggle inside Touch Helpers */}
              {isHTMLFile(activeTab.path) && (
                <button
                  onClick={toggleLivePreview}
                  title="Launch Live Server"
                  className="p-1.5 bg-purple-950/40 hover:bg-purple-900/40 border border-purple-800/40 text-purple-300 rounded-lg active:scale-95 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-400" />
                  Live
                </button>
              )}

              {/* AI Explain selection trigger */}
              {selectedText.trim().length > 0 && (
                <button
                  onClick={() => onAIExplainCode(selectedText)}
                  title="Gemini Explain Selection"
                  className="p-1.5 bg-purple-900/30 hover:bg-purple-900/50 border border-purple-800/40 text-purple-300 rounded-lg active:scale-95 transition-all flex items-center gap-1 text-[11px] font-mono font-bold"
                >
                  <Zap className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  Explain
                </button>
              )}
            </div>
          )}

          {/* MONACO EDITOR ENGINE */}
          <div className="flex-1 min-h-0 relative">
            {activeTab ? (
              <Editor
                height="100%"
                language={getLanguageFromPath(activeTab.path)}
                theme={
                  settings.theme === "light" ? "light" :
                  settings.theme === "monokai" ? "hc-black" :
                  settings.theme === "solarized" ? "vs-dark" : "vs-dark"
                }
                value={activeTab.content}
                onChange={(val) => onContentChange(val || "")}
                onMount={handleEditorDidMount}
                options={{
                  fontSize: settings.fontSize,
                  fontFamily: `${settings.fontFamily}, monospace`,
                  fontLigatures: settings.fontLigatures,
                  minimap: { enabled: settings.minimap },
                  wordWrap: settings.wordWrap,
                  lineNumbers: settings.lineNumbers,
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  quickSuggestions: settings.autoComplete ? { other: true, comments: false, strings: false } : false,
                  bracketPairColorization: { enabled: true },
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  cursorSmoothCaretAnimation: "on"
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-[#15151A] text-slate-500 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800">
                  <Code className="w-8 h-8 text-slate-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-300">Welcome to VS Code for Android</h3>
                  <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                    Replicating VS Code for mobile and touch devices. Open, edit, save, and run project scripts or spin up an HTML live server immediately.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-left font-mono text-[10px] text-slate-400 max-w-xs pt-4 border-t border-slate-900/60">
                  <div>Open File:</div><div className="text-blue-400 font-bold font-mono">Tap Explorer</div>
                  <div>Save File:</div><div className="text-blue-400 font-bold font-mono">Ctrl + S</div>
                  <div>Run Script:</div><div className="text-emerald-400 font-bold font-mono">Run Code</div>
                  <div>Live Server:</div><div className="text-amber-400 font-bold font-mono">Go Live</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: GORGEOUS WEB BROWSER / HTML LIVE SERVER EMULATOR */}
        {previewMode === "split" && activeTab && isHTMLFile(activeTab.path) && (
          <div className="w-[45%] md:w-[50%] h-full bg-[#101014] border-l border-[#2D2D35] flex flex-col min-h-0 select-none">
            
            {/* BROWSER BAR (TOOLBAR HEADER) */}
            <div className="h-10 bg-[#16161A] border-b border-[#2D2D35] px-3 flex items-center justify-between gap-2 shrink-0">
              
              {/* Back / Forward / Refresh indicators */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => alert("Simulated Web Browser back navigation")}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-800"
                  title="Back"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => alert("Simulated Web Browser forward navigation")}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-800"
                  title="Forward"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={handleRefreshPreview}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                  title="Refresh Iframe"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Simulated Address Bar */}
              <div className="flex-1 bg-[#09090C] rounded-lg border border-[#2D2D35] px-3.5 py-1 text-[10px] font-mono text-slate-400 flex items-center justify-between gap-2 truncate">
                <div className="flex items-center gap-1.5 truncate">
                  <Globe className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="truncate">http://localhost:5500/{activeTab.path}</span>
                </div>
                <span className="text-[9px] font-bold text-emerald-400 shrink-0 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE
                </span>
              </div>

              {/* Viewport size switcher & controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setViewportSize("mobile")}
                  className={`p-1.5 rounded ${viewportSize === "mobile" ? "text-blue-400 bg-slate-800" : "text-slate-500 hover:text-slate-300"}`}
                  title="Mobile Viewport Simulation"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewportSize("tablet")}
                  className={`p-1.5 rounded ${viewportSize === "tablet" ? "text-blue-400 bg-slate-800" : "text-slate-500 hover:text-slate-300"}`}
                  title="Tablet Viewport Simulation"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewportSize("desktop")}
                  className={`p-1.5 rounded ${viewportSize === "desktop" ? "text-blue-400 bg-slate-800" : "text-slate-500 hover:text-slate-300"}`}
                  title="Full Screen / Desktop Mode"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                
                <div className="w-[1px] h-4 bg-[#2D2D35] mx-1" />

                <button
                  onClick={() => window.open(`/api/preview/${activeTab.path}`, "_blank")}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                  title="Open Preview in New Tab / External browser"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setShowBrowserConsole(!showBrowserConsole)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${showBrowserConsole ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-slate-800 text-slate-400"}`}
                  title="Toggle Local Dev Console Logs"
                >
                  Console ({browserLogs.length})
                </button>

                <button
                  onClick={() => setPreviewMode("none")}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                  title="Close Live Preview"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* BROWSER EMULATION WINDOW AREA */}
            <div className="flex-1 bg-[#121216] relative flex items-center justify-center overflow-hidden min-h-0 p-4">
              
              <div
                className={`transition-all duration-300 shadow-2xl relative flex flex-col bg-white overflow-hidden ${
                  viewportSize === "mobile"
                    ? "w-[340px] h-[95%] border-[10px] border-[#2F2F37] rounded-[36px] shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                    : viewportSize === "tablet"
                    ? "w-[600px] h-[95%] border-[14px] border-[#2F2F37] rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                    : "w-full h-full rounded-md border border-[#2D2D35]"
                }`}
              >
                {/* Speaker notch overlay on phone simulation */}
                {viewportSize === "mobile" && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4 bg-[#2F2F37] rounded-b-xl z-20 flex items-center justify-center gap-1">
                    <span className="w-8 h-1 bg-[#1F1F24] rounded-full" />
                    <span className="w-1.5 h-1.5 bg-[#1F1F24] rounded-full" />
                  </div>
                )}

                {/* Iframe Viewport Container */}
                <div className="flex-1 w-full h-full relative bg-white">
                  <iframe
                    ref={iframeRef}
                    key={reloadKey}
                    src={`/api/preview/${activeTab.path}`}
                    onLoad={handleIframeLoad}
                    className="w-full h-full border-none bg-white"
                    title="Live Code Server Viewport"
                  />
                </div>

                {/* Home Bar on phone simulation */}
                {viewportSize === "mobile" && (
                  <div className="h-3 bg-[#2F2F37] w-full flex items-center justify-center z-20 select-none">
                    <span className="w-20 h-1 bg-slate-500/50 rounded-full" />
                  </div>
                )}
              </div>
            </div>

            {/* INTEGRATED COLLAPSIBLE DEVELOPER CONSOLE LOGS */}
            {showBrowserConsole && (
              <div className="h-44 border-t border-[#2D2D35] bg-[#0C0C0E] flex flex-col min-h-0">
                <div className="h-7 bg-[#111114] border-b border-[#2D2D35] px-3 flex items-center justify-between shrink-0 select-none">
                  <span className="text-[10px] font-mono font-bold text-amber-500 flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5" />
                    BROWSER DEVTOOLS CONSOLE
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setBrowserLogs([])}
                      className="p-0.5 text-slate-500 hover:text-white rounded hover:bg-slate-800"
                      title="Clear Console Logs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setShowBrowserConsole(false)}
                      className="p-0.5 text-slate-500 hover:text-white rounded hover:bg-slate-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Console list output */}
                <div className="flex-1 overflow-y-auto p-2 font-mono text-[10px] space-y-1.5 custom-scrollbar">
                  {browserLogs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600 italic">
                      Console empty. Reload page or log statements to view.
                    </div>
                  ) : (
                    browserLogs.map((log, idx) => {
                      let typeColor = "text-slate-300";
                      let badge = "";
                      if (log.type === "error") {
                        typeColor = "text-rose-400 bg-rose-950/20 px-1 rounded";
                        badge = "❌ Error: ";
                      } else if (log.type === "warn") {
                        typeColor = "text-amber-400 bg-amber-950/20 px-1 rounded";
                        badge = "⚠️ Warning: ";
                      } else if (log.type === "system") {
                        typeColor = "text-[#00f5ff] font-semibold";
                      }
                      
                      return (
                        <div key={idx} className="flex items-start gap-2 border-b border-slate-900/40 pb-1">
                          <span className="text-slate-600 font-mono shrink-0 select-none">[{log.time}]</span>
                          <span className={`${typeColor} font-mono tracking-wide whitespace-pre-wrap break-all flex-1`}>
                            {badge}{log.text}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
