import React, { useState } from "react";
import {
  Folder,
  File,
  FolderPlus,
  FilePlus,
  Trash2,
  Edit2,
  ChevronRight,
  ChevronDown,
  Search,
  GitBranch,
  Play,
  RotateCcw,
  Sparkles,
  Settings,
  Plus,
  X,
  Layers,
  Bug,
  Upload,
  Globe,
  Trash,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Archive,
  FileArchive,
  Copy,
  FolderClosed,
  Workflow,
  Download
} from "lucide-react";
import { FileSystemNode, ExtensionItem, GitCommit, GitDiff, DebuggerState, VSCodeSettings } from "../types";

interface SidebarProps {
  activeView: 'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'settings';
  activeProject: string | null;
  recentProjects: string[];
  fileTree: FileSystemNode[];
  selectedFilePath: string | null;
  settings: VSCodeSettings;
  extensions: ExtensionItem[];
  gitDiffs: GitDiff[];
  gitHistory: GitCommit[];
  debuggerState: DebuggerState;
  
  onSelectFile: (path: string) => void;
  onCreateFile: (name: string, folderPath?: string) => void;
  onCreateFolder: (name: string, folderPath?: string) => void;
  onDeletePath: (path: string) => void;
  onRenamePath: (oldPath: string, newName: string) => void;
  onZipPath: (path: string) => void;
  onUnzipPath: (path: string) => void;
  onCopyPath: (path: string) => void;
  onPastePath: (destFolder: string) => void;
  onCloneRepo: (url: string, folderName?: string) => void;
  onGitCommit: (message: string) => void;
  onRefreshGit: () => void;
  onInstallExtension: (id: string) => void;
  onToggleExtension: (id: string) => void;
  onInstallVSIX: (payload: { name: string; publisher: string; displayName: string; description: string }) => void;
  onUpdateSetting: <K extends keyof VSCodeSettings>(key: K, value: VSCodeSettings[K]) => void;
  onOpenProject: (projectName: string) => void;
  onToggleBreakpoint: (file: string, line: number) => void;
  onStartDebugging: () => void;
  onStopDebugging: () => void;
  onStepOver: () => void;
  onStepInto: () => void;
  onAddWatch: (expr: string) => void;
  onRemoveWatch: (expr: string) => void;
}

export default function Sidebar({
  activeView,
  activeProject,
  recentProjects,
  fileTree,
  selectedFilePath,
  settings,
  extensions,
  gitDiffs,
  gitHistory,
  debuggerState,
  onSelectFile,
  onCreateFile,
  onCreateFolder,
  onDeletePath,
  onRenamePath,
  onZipPath,
  onUnzipPath,
  onCopyPath,
  onPastePath,
  onCloneRepo,
  onGitCommit,
  onRefreshGit,
  onInstallExtension,
  onToggleExtension,
  onInstallVSIX,
  onUpdateSetting,
  onOpenProject,
  onToggleBreakpoint,
  onStartDebugging,
  onStopDebugging,
  onStepOver,
  onStepInto,
  onAddWatch,
  onRemoveWatch
}: SidebarProps) {
  // Navigation & interaction states
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({ "": true });
  const [newFileInput, setNewFileInput] = useState<{ isOpen: boolean; type: 'file' | 'folder'; parent: string }>({ isOpen: false, type: "file", parent: "" });
  const [newFilename, setNewFilename] = useState("");
  const [renameInput, setRenameInput] = useState<{ isOpen: boolean; path: string; name: string }>({ isOpen: false, path: "", name: "" });
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [isRegex, setIsRegex] = useState(false);
  const [isMatchCase, setIsMatchCase] = useState(false);
  const [isWholeWord, setIsWholeWord] = useState(false);
  const [searchResults, setSearchResults] = useState<{ filePath: string; matches: { line: number; text: string }[] }[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Git states
  const [cloneUrl, setCloneUrl] = useState("");
  const [commitMsg, setCommitMsg] = useState("");
  const [activeDiff, setActiveDiff] = useState<GitDiff | null>(null);

  // Debug states
  const [watchInput, setWatchInput] = useState("");

  // VSIX form states
  const [vsixOpen, setVsixOpen] = useState(false);
  const [vsixPublisher, setVsixPublisher] = useState("");
  const [vsixName, setVsixName] = useState("");
  const [vsixDisplayName, setVsixDisplayName] = useState("");
  const [vsixDescription, setVsixDescription] = useState("");

  // Explorer copy/paste buffer
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Toggle directory expand
  const toggleDir = (path: string) => {
    setExpandedDirs(prev => ({ ...prev, [path]: !prev[path] }));
  };

  // Perform Project Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
          isRegex,
          isMatchCase,
          isWholeWord,
          pathScope: activeProject ? `My Python Project` : undefined // Search within selected project if any
        })
      });
      if (res.ok) {
        setSearchResults(await res.json());
      }
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // VSIX Handler
  const handleInstallVSIXSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vsixPublisher || !vsixName) return;
    onInstallVSIX({
      publisher: vsixPublisher,
      name: vsixName,
      displayName: vsixDisplayName || vsixName,
      description: vsixDescription || "Custom offline plugin VSIX installation"
    });
    setVsixPublisher("");
    setVsixName("");
    setVsixDisplayName("");
    setVsixDescription("");
    setVsixOpen(false);
  };

  // Helper: File icon mapper
  const getFileIcon = (filename: string, isDir: boolean, isExpanded?: boolean) => {
    if (isDir) {
      return isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />;
    }
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "py":
        return <File className="w-4 h-4 text-yellow-400 shrink-0" />;
      case "js":
      case "jsx":
        return <File className="w-4 h-4 text-yellow-500 shrink-0" />;
      case "ts":
      case "tsx":
        return <File className="w-4 h-4 text-blue-400 shrink-0" />;
      case "html":
        return <File className="w-4 h-4 text-orange-500 shrink-0" />;
      case "css":
        return <File className="w-4 h-4 text-teal-400 shrink-0" />;
      case "json":
        return <File className="w-4 h-4 text-amber-500 shrink-0" />;
      case "zip":
        return <FileArchive className="w-4 h-4 text-rose-400 shrink-0" />;
      default:
        return <File className="w-4 h-4 text-slate-400 shrink-0" />;
    }
  };

  // Recursively render explorer nodes
  const renderExplorerNodes = (nodes: FileSystemNode[], level = 0) => {
    return nodes.map((node) => {
      const isExpanded = !!expandedDirs[node.path];
      const isSelected = selectedFilePath === node.path;
      const hasChildren = node.type === "directory" && node.children;

      return (
        <div key={node.path} className="select-none">
          {/* File/Folder Row */}
          <div
            className={`flex items-center justify-between px-3 py-1.5 text-xs rounded-md cursor-pointer transition-colors group ${
              isSelected
                ? "bg-blue-600/25 text-blue-200 border-l-2 border-blue-500"
                : "text-slate-300 hover:bg-slate-800/40"
            }`}
            style={{ paddingLeft: `${level * 12 + 8}px` }}
            onClick={() => {
              if (node.type === "directory") {
                toggleDir(node.path);
              } else {
                onSelectFile(node.path);
              }
            }}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              {node.type === "directory" ? (
                <Folder className={`w-4 h-4 text-blue-400 shrink-0 ${isExpanded ? "opacity-100" : "opacity-80"}`} />
              ) : (
                getFileIcon(node.name, false)
              )}
              <span className="truncate">{node.name}</span>
            </div>

            {/* Quick Actions Hover Overlay for Touch/Cursor */}
            <div className="hidden group-hover:flex items-center gap-1.5 pr-1 text-slate-400">
              {node.type === "directory" && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setNewFileInput({ isOpen: true, type: "file", parent: node.path });
                    }}
                    title="New File"
                    className="hover:text-white p-0.5 rounded"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setNewFileInput({ isOpen: true, type: "folder", parent: node.path });
                    }}
                    title="New Folder"
                    className="hover:text-white p-0.5 rounded"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPastePath(node.path);
                    }}
                    title="Paste here"
                    disabled={!copiedPath}
                    className="hover:text-white p-0.5 rounded disabled:opacity-30"
                  >
                    <Upload className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopyPath(node.path);
                  setCopiedPath(node.path);
                }}
                title="Copy Path"
                className="hover:text-white p-0.5 rounded"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRenameInput({ isOpen: true, path: node.path, name: node.name });
                  setNewFilename(node.name);
                }}
                title="Rename"
                className="hover:text-white p-0.5 rounded"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {node.type === "directory" ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onZipPath(node.path);
                  }}
                  title="Compress ZIP"
                  className="hover:text-rose-400 p-0.5 rounded"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
              ) : (
                node.name.endsWith(".zip") && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUnzipPath(node.path);
                    }}
                    title="Unzip/Extract"
                    className="hover:text-rose-400 p-0.5 rounded"
                  >
                    <FolderClosed className="w-3.5 h-3.5" />
                  </button>
                )
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeletePath(node.path);
                }}
                title="Delete"
                className="hover:text-rose-500 p-0.5 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Child directory rendering */}
          {hasChildren && isExpanded && (
            <div className="mt-0.5">{renderExplorerNodes(node.children!, level + 1)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#1E1E24] text-slate-200 select-none border-r border-[#2D2D35] h-full overflow-hidden">
      
      {/* SIDEBAR TITLE */}
      <div className="h-10 border-b border-[#2D2D35] flex items-center justify-between px-3 shrink-0">
        <span className="text-[11px] font-bold uppercase tracking-wider font-mono text-slate-400">
          {activeView === "explorer" && "Explorer"}
          {activeView === "search" && "Global Search"}
          {activeView === "git" && "Source Control"}
          {activeView === "debug" && "Run & Debugger"}
          {activeView === "extensions" && "Extensions Marketplace"}
          {activeView === "settings" && "GUI Settings Editor"}
        </span>
        
        {/* Context Quick Buttons */}
        {activeView === "explorer" && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setNewFileInput({ isOpen: true, type: "file", parent: "" })}
              title="New File at Root"
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
            >
              <FilePlus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setNewFileInput({ isOpen: true, type: "folder", parent: "" })}
              title="New Folder at Root"
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* SIDEBAR CONTENT BODY */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4">
        
        {/* ====================================================
            EXPLORER VIEW
           ==================================================== */}
        {activeView === "explorer" && (
          <div className="space-y-4">
            
            {/* Project Workspaces selector */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Active Workspace</span>
              <div className="relative">
                <select
                  value={activeProject || ""}
                  onChange={(e) => onOpenProject(e.target.value)}
                  className="w-full text-xs bg-[#18181C] border border-[#2D2D35] rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500 text-slate-200 font-mono"
                >
                  <option value="" disabled>-- Select Workspace Folder --</option>
                  {recentProjects.map((proj) => (
                    <option key={proj} value={proj}>
                      {proj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Input Overlay for creating file/folder */}
            {newFileInput.isOpen && (
              <div className="bg-[#18181C] border border-[#2D2D35] p-2.5 rounded space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Create {newFileInput.type === "file" ? "File" : "Folder"} {newFileInput.parent ? `in ${newFileInput.parent}` : "at Root"}
                  </span>
                  <button onClick={() => setNewFileInput({ isOpen: false, type: "file", parent: "" })} className="text-slate-500 hover:text-slate-300">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder={`Enter ${newFileInput.type} name...`}
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-slate-200"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const fullPath = newFileInput.parent ? `${newFileInput.parent}/${newFilename}` : newFilename;
                      if (newFileInput.type === "file") {
                        onCreateFile(fullPath);
                      } else {
                        onCreateFolder(fullPath);
                      }
                      setNewFilename("");
                      setNewFileInput({ isOpen: false, type: "file", parent: "" });
                    }
                  }}
                />
              </div>
            )}

            {/* Rename Input Overlay */}
            {renameInput.isOpen && (
              <div className="bg-[#18181C] border border-[#2D2D35] p-2.5 rounded space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Rename Path</span>
                  <button onClick={() => setRenameInput({ isOpen: false, path: "", name: "" })} className="text-slate-500 hover:text-slate-300">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2 py-1 focus:outline-none focus:border-blue-500 text-slate-200"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onRenamePath(renameInput.path, newFilename);
                      setNewFilename("");
                      setRenameInput({ isOpen: false, path: "", name: "" });
                    }
                  }}
                />
              </div>
            )}

            {/* File explorer listing */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block mb-1">Files Outline</span>
              {fileTree.length === 0 ? (
                <p className="text-xs text-slate-500 italic px-2">Workspace folder is empty.</p>
              ) : (
                <div className="space-y-0.5">{renderExplorerNodes(fileTree)}</div>
              )}
            </div>

          </div>
        )}

        {/* ====================================================
            SEARCH VIEW
           ==================================================== */}
        {activeView === "search" && (
          <div className="space-y-4">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="flex items-center bg-[#18181C] border border-[#2D2D35] rounded px-2.5 py-1.5">
                <input
                  type="text"
                  placeholder="Search project-wide..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-xs text-slate-200 focus:outline-none placeholder-slate-500"
                />
                <button type="submit" className="text-slate-400 hover:text-white shrink-0">
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {/* Search modifiers */}
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono px-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMatchCase}
                    onChange={(e) => setIsMatchCase(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Cc (Match Case)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isWholeWord}
                    onChange={(e) => setIsWholeWord(e.target.checked)}
                    className="accent-blue-500"
                  />
                  W (Whole Word)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRegex}
                    onChange={(e) => setIsRegex(e.target.checked)}
                    className="accent-blue-500"
                  />
                  .* (Regex)
                </label>
              </div>
            </form>

            {/* Results listing */}
            <div className="space-y-2.5 pt-2 border-t border-[#2D2D35]">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase font-mono">
                <span>Search Results</span>
                {searchResults.length > 0 && <span>{searchResults.length} files matched</span>}
              </div>

              {isSearching ? (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching workspace files...</span>
                </div>
              ) : searchResults.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No search results yet.</p>
              ) : (
                <div className="space-y-3.5 overflow-hidden">
                  {searchResults.map((res, idx) => (
                    <div key={idx} className="space-y-1">
                      {/* File Header */}
                      <button
                        onClick={() => onSelectFile(res.filePath)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:underline truncate text-left w-full"
                      >
                        <File className="w-3.5 h-3.5 shrink-0" />
                        <span>{res.filePath}</span>
                      </button>
                      
                      {/* Line matches */}
                      <div className="space-y-1 border-l border-slate-700 pl-3">
                        {res.matches.map((m, mIdx) => (
                          <div
                            key={mIdx}
                            className="text-[11px] text-slate-400 hover:text-slate-100 cursor-pointer flex gap-2 font-mono py-0.5 truncate"
                            onClick={() => onSelectFile(res.filePath)}
                          >
                            <span className="text-blue-500 font-bold">{m.line}:</span>
                            <span className="truncate">{m.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================
            SOURCE CONTROL (GIT) VIEW
           ==================================================== */}
        {activeView === "git" && (
          <div className="space-y-4">
            
            {/* Repo cloning form */}
            <div className="bg-[#18181C] border border-[#2D2D35] p-3 rounded-lg space-y-3">
              <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Clone Remote Repository</span>
              <input
                type="text"
                placeholder="Git URL (HTTPS e.g., github.com/...)"
                value={cloneUrl}
                onChange={(e) => setCloneUrl(e.target.value)}
                className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 focus:outline-none focus:border-blue-500 text-slate-200"
              />
              <button
                onClick={() => {
                  if (cloneUrl) {
                    onCloneRepo(cloneUrl);
                    setCloneUrl("");
                  }
                }}
                className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded transition-all flex items-center justify-center gap-1.5"
              >
                <GitBranch className="w-3.5 h-3.5" />
                Clone Repository
              </button>
            </div>

            {/* Commits & changes area */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Staged Changes</span>
                <button onClick={onRefreshGit} title="Refresh Git" className="text-slate-400 hover:text-white">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                placeholder="Commit message (Ctrl+Enter)..."
                value={commitMsg}
                onChange={(e) => setCommitMsg(e.target.value)}
                rows={2}
                className="w-full bg-[#18181C] border border-[#2D2D35] text-xs rounded p-2 focus:outline-none focus:border-blue-500 text-slate-200"
              />
              <button
                onClick={() => {
                  if (commitMsg) {
                    onGitCommit(commitMsg);
                    setCommitMsg("");
                  }
                }}
                className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-all"
              >
                Commit Changes
              </button>

              {/* Diffs List */}
              <div className="space-y-1.5 pt-2">
                {gitDiffs.length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">No unstaged changes in project workspace.</p>
                ) : (
                  gitDiffs.map((diff) => (
                    <div
                      key={diff.path}
                      onClick={async () => {
                        // Fetch diff details and set active
                        try {
                          const res = await fetch("/api/git/diff", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ filePath: diff.path, cwd: activeProject })
                          });
                          if (res.ok) {
                            const data = await res.json();
                            setActiveDiff({ ...diff, diffContent: data.diff });
                          }
                        } catch (e) {}
                      }}
                      className="flex items-center justify-between px-2 py-1 rounded text-xs hover:bg-[#18181C] cursor-pointer text-slate-300"
                    >
                      <span className="truncate flex items-center gap-1.5">
                        <File className="w-3.5 h-3.5 text-slate-400" />
                        {diff.path}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                        diff.status === 'modified' ? 'bg-amber-950/40 text-amber-400' :
                        diff.status === 'added' ? 'bg-emerald-950/40 text-emerald-400' :
                        'bg-rose-950/40 text-rose-400'
                      }`}>
                        {diff.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Git Commit History Timeline */}
            <div className="space-y-2 pt-4 border-t border-[#2D2D35]">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Recent Git Commit Logs</span>
              {gitHistory.length === 0 ? (
                <p className="text-xs text-slate-500 italic px-1">No commit history found.</p>
              ) : (
                <div className="space-y-2">
                  {gitHistory.map((cmt) => (
                    <div key={cmt.hash} className="bg-[#18181C] p-2 rounded text-[11px] font-mono space-y-1">
                      <div className="flex justify-between text-slate-400">
                        <span className="text-blue-400 font-bold">{cmt.hash}</span>
                        <span>{cmt.date}</span>
                      </div>
                      <p className="text-slate-200 truncate">{cmt.message}</p>
                      <span className="text-slate-500 text-[9px]">Author: {cmt.author}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Diff Modal overlay */}
            {activeDiff && (
              <div className="fixed inset-x-4 top-20 bottom-36 bg-[#18181C] border-2 border-slate-800 rounded-xl flex flex-col z-50 overflow-hidden shadow-2xl">
                <div className="bg-[#101014] px-3.5 py-2.5 border-b border-slate-800 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">File Diff:</span>
                    <span className="text-xs font-mono text-blue-400">{activeDiff.path}</span>
                  </div>
                  <button onClick={() => setActiveDiff(null)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-[11px] text-slate-300 leading-relaxed custom-scrollbar whitespace-pre bg-slate-950">
                  {activeDiff.diffContent || "Generating line diff output..."}
                </pre>
              </div>
            )}

          </div>
        )}

        {/* ====================================================
            RUN & DEBUGGER VIEW
           ==================================================== */}
        {activeView === "debug" && (
          <div className="space-y-4">
            
            {/* Controls */}
            <div className="flex items-center gap-2">
              {!debuggerState.isActive ? (
                <button
                  onClick={onStartDebugging}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-all flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Start Debugging
                </button>
              ) : (
                <div className="flex-1 flex gap-1">
                  <button
                    onClick={onStopDebugging}
                    className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded transition-all"
                  >
                    Stop
                  </button>
                  <button
                    onClick={onStepOver}
                    disabled={!debuggerState.isPaused}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 rounded text-xs"
                  >
                    Step Over
                  </button>
                  <button
                    onClick={onStepInto}
                    disabled={!debuggerState.isPaused}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-40 rounded text-xs"
                  >
                    Step In
                  </button>
                </div>
              )}
            </div>

            {/* Local Variables scope */}
            <div className="space-y-2 border-t border-[#2D2D35] pt-3">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Local Scope Variables</span>
              {!debuggerState.isActive ? (
                <p className="text-xs text-slate-500 italic px-1">Variables list is only active when debug targets are running.</p>
              ) : (
                <div className="space-y-1 bg-[#18181C] p-2 rounded font-mono text-[11px]">
                  {debuggerState.variables.map((v) => (
                    <div key={v.name} className="flex justify-between py-0.5 border-b border-slate-900/50 last:border-0">
                      <span className="text-amber-400">{v.name}:</span>
                      <span className="text-slate-300">{v.value} <span className="text-slate-600 text-[9px]">({v.type})</span></span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Watch expressions */}
            <div className="space-y-2 border-t border-[#2D2D35] pt-3">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Watch List Expressions</span>
              <div className="flex gap-1">
                <input
                  type="text"
                  placeholder="Add variable to watch..."
                  value={watchInput}
                  onChange={(e) => setWatchInput(e.target.value)}
                  className="flex-1 bg-[#18181C] border border-[#2D2D35] text-xs rounded px-2 py-1.5 focus:outline-none focus:border-blue-500 text-slate-200"
                />
                <button
                  onClick={() => {
                    if (watchInput) {
                      onAddWatch(watchInput);
                      setWatchInput("");
                    }
                  }}
                  className="px-2.5 bg-slate-800 hover:bg-slate-700 rounded"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1">
                {debuggerState.watchList.length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">No watches configured.</p>
                ) : (
                  debuggerState.watchList.map((expr) => (
                    <div key={expr} className="flex items-center justify-between px-2 py-1 bg-[#18181C] rounded font-mono text-xs">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">{expr}:</span>
                        <span className="text-blue-400">{debuggerState.isActive ? "10" : "undefined"}</span>
                      </div>
                      <button onClick={() => onRemoveWatch(expr)} className="text-slate-500 hover:text-rose-400">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Breakpoints checklist */}
            <div className="space-y-2 border-t border-[#2D2D35] pt-3">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Workspace Breakpoints</span>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {Object.keys(debuggerState.breakpoints).length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">Click the code lines column gutter in Monaco Editor to place breakpoints!</p>
                ) : (
                  Object.entries(debuggerState.breakpoints).map(([file, lines]) => (
                    <div key={file} className="space-y-0.5">
                      <div className="text-[10px] text-slate-400 font-semibold truncate px-1">{file}</div>
                      {lines.map((line) => (
                        <div key={line} className="flex justify-between items-center px-2.5 py-0.5 bg-[#18181C] rounded text-[11px] font-mono">
                          <span className="flex items-center gap-1.5 text-rose-400">
                            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                            Line {line}
                          </span>
                          <button onClick={() => onToggleBreakpoint(file, line)} className="text-slate-500 hover:text-rose-400">
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* ====================================================
            EXTENSIONS MARKETPLACE VIEW
           ==================================================== */}
        {activeView === "extensions" && (
          <div className="space-y-4">
            
            {/* Install VSIX Button Trigger */}
            <button
              onClick={() => setVsixOpen(!vsixOpen)}
              className="w-full py-1.5 bg-[#18181C] hover:bg-slate-800 border border-[#2D2D35] text-slate-300 rounded font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              Install VSIX Extension Package
            </button>

            {/* Offline VSIX Upload Dialog */}
            {vsixOpen && (
              <form onSubmit={handleInstallVSIXSubmit} className="bg-[#18181C] border border-[#2D2D35] p-3 rounded-lg space-y-3.5">
                <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">VSIX Package Installation Form</span>
                <input
                  type="text"
                  placeholder="Publisher (e.g., MS)"
                  value={vsixPublisher}
                  onChange={(e) => setVsixPublisher(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 text-slate-200"
                  required
                />
                <input
                  type="text"
                  placeholder="Extension Name ID"
                  value={vsixName}
                  onChange={(e) => setVsixName(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 text-slate-200"
                  required
                />
                <input
                  type="text"
                  placeholder="Display Name (optional)"
                  value={vsixDisplayName}
                  onChange={(e) => setVsixDisplayName(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 text-slate-200"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={vsixDescription}
                  onChange={(e) => setVsixDescription(e.target.value)}
                  className="w-full bg-[#1E1E24] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 text-slate-200"
                />
                <div className="flex gap-1.5">
                  <button type="submit" className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded">
                    Verify & Install
                  </button>
                  <button type="button" onClick={() => setVsixOpen(false)} className="px-3.5 py-1.5 bg-slate-800 text-slate-300 text-xs rounded">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Extensions List */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Available Extension Blueprints</span>
              <div className="space-y-3.5">
                {extensions.map((ext) => (
                  <div key={ext.id} className="bg-[#18181C] p-3 rounded-lg border border-transparent hover:border-slate-800 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                          {ext.displayName}
                          {ext.isVSIX && <span className="bg-rose-950/40 text-rose-400 border border-rose-900/30 text-[8px] font-mono font-bold px-1 py-0.2 rounded uppercase">VSIX</span>}
                        </h4>
                        <p className="text-[10px] text-slate-500">
                          {ext.publisher} • v{ext.version}
                        </p>
                      </div>
                      <Workflow className="w-4 h-4 text-[#00f5ff] shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{ext.description}</p>
                    
                    {/* Action button */}
                    <div className="flex justify-end gap-1.5 pt-1">
                      {ext.installed ? (
                        <>
                          <button
                            onClick={() => onToggleExtension(ext.id)}
                            className={`px-3 py-1 text-[10px] rounded font-semibold ${
                              ext.enabled ? "bg-amber-950/30 text-amber-400 border border-amber-900/30" : "bg-emerald-950/30 text-emerald-400 border border-emerald-900/30"
                            }`}
                          >
                            {ext.enabled ? "Disable" : "Enable"}
                          </button>
                          <button
                            onClick={() => onInstallExtension(ext.id)}
                            className="px-3 py-1 bg-rose-950/30 text-rose-400 border border-rose-900/30 text-[10px] rounded font-semibold"
                          >
                            Uninstall
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => onInstallExtension(ext.id)}
                          className="px-3.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] rounded font-bold"
                        >
                          Install
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ====================================================
            GUI SETTINGS VIEW
           ==================================================== */}
        {activeView === "settings" && (
          <div className="space-y-4">
            
            {/* Editor GUI adjustments */}
            <div className="space-y-3.5">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Color Theme</label>
                <select
                  value={settings.theme}
                  onChange={(e) => onUpdateSetting("theme", e.target.value as any)}
                  className="w-full text-xs bg-[#18181C] border border-[#2D2D35] rounded px-2 py-1.5 text-slate-200 font-mono"
                >
                  <option value="vs-dark">VS Code Dark+</option>
                  <option value="light">VS Code Light+</option>
                  <option value="monokai">Monokai Theme</option>
                  <option value="solarized">Solarized Dark</option>
                  <option value="one-dark">Atom One Dark</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Font Family</label>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => onUpdateSetting("fontFamily", e.target.value as any)}
                  className="w-full text-xs bg-[#18181C] border border-[#2D2D35] rounded px-2 py-1.5 text-slate-200 font-mono"
                >
                  <option value="JetBrains Mono">JetBrains Mono</option>
                  <option value="Fira Code">Fira Code</option>
                  <option value="Cascadia Code">Cascadia Code</option>
                  <option value="Hack">Hack Code</option>
                  <option value="Source Code Pro">Source Code Pro</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Font Size (px)</label>
                <input
                  type="number"
                  value={settings.fontSize}
                  onChange={(e) => onUpdateSetting("fontSize", parseInt(e.target.value) || 12)}
                  className="w-full bg-[#18181C] border border-[#2D2D35] text-xs rounded px-2.5 py-1.5 text-slate-200 font-mono"
                  min={8}
                  max={32}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Word Wrap</label>
                <select
                  value={settings.wordWrap}
                  onChange={(e) => onUpdateSetting("wordWrap", e.target.value as any)}
                  className="w-full text-xs bg-[#18181C] border border-[#2D2D35] rounded px-2 py-1.5 text-slate-200 font-mono"
                >
                  <option value="on">On (Wrap lines)</option>
                  <option value="off">Off (No wrap)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Auto Save Mode</label>
                <select
                  value={settings.autoSave}
                  onChange={(e) => onUpdateSetting("autoSave", e.target.value as any)}
                  className="w-full text-xs bg-[#18181C] border border-[#2D2D35] rounded px-2 py-1.5 text-slate-200 font-mono"
                >
                  <option value="off">Off (Save manually Ctrl+S)</option>
                  <option value="afterDelay">After Delay (Auto-save in background)</option>
                </select>
              </div>

              {/* Toggle indicators */}
              <div className="space-y-2.5 pt-2">
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.minimap}
                    onChange={(e) => onUpdateSetting("minimap", e.target.checked)}
                    className="accent-blue-500 shrink-0"
                  />
                  Enable Editor Minimap
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showTouchHelpers}
                    onChange={(e) => onUpdateSetting("showTouchHelpers", e.target.checked)}
                    className="accent-blue-500 shrink-0"
                  />
                  Enable Floating Touch Helper Toolbar
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.fontLigatures}
                    onChange={(e) => onUpdateSetting("fontLigatures", e.target.checked)}
                    className="accent-blue-500 shrink-0"
                  />
                  Enable Font Ligatures
                </label>
              </div>

              {/* JSON Editor Option */}
              <div className="pt-4 border-t border-[#2D2D35] space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Advanced Settings</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  To view and modify raw JSON parameters, open the file <span className="font-mono text-blue-400">vscode-db.json</span> under your editor workspace!
                </p>
              </div>

              {/* Workspace Backup & Export */}
              <div className="pt-4 border-t border-[#2D2D35] space-y-2">
                <span className="text-[10px] font-bold text-slate-500 font-mono uppercase block">Export & Backups</span>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Backup your work or download your complete codes locally:
                </p>
                <div className="space-y-1.5 pt-1">
                  <button
                    onClick={() => {
                      if (activeProject) {
                        window.open(`/api/fs/export-zip?project=${encodeURIComponent(activeProject)}`, "_blank");
                      } else {
                        alert("Please open a project first to download.");
                      }
                    }}
                    disabled={!activeProject}
                    className="w-full text-left px-3 py-2 bg-[#18181C] hover:bg-[#1E1E24] active:bg-[#25252D] text-xs font-mono font-semibold rounded-md border border-[#2D2D35] text-slate-200 transition-all flex items-center justify-between disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Download className="w-3.5 h-3.5 text-blue-400" />
                      <span>Active Project Code</span>
                    </span>
                    <span className="text-[10px] text-slate-500">{activeProject || "None"}</span>
                  </button>

                  <button
                    onClick={() => window.open("/api/fs/export-zip", "_blank")}
                    className="w-full text-left px-3 py-2 bg-[#18181C] hover:bg-[#1E1E24] active:bg-[#25252D] text-xs font-mono font-semibold rounded-md border border-[#2D2D35] text-slate-200 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-yellow-500" />
                    <span>All Workspaces ZIP</span>
                  </button>

                  <button
                    onClick={() => window.open("/api/fs/export-zip?type=simulator", "_blank")}
                    className="w-full text-left px-3 py-2 bg-[#18181C] hover:bg-[#1E1E24] active:bg-[#25252D] text-xs font-mono font-semibold rounded-md border border-[#2D2D35] text-slate-200 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Full Fullstack IDE Code</span>
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
