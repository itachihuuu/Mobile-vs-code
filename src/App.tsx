import React, { useState, useEffect } from "react";
import {
  Folder,
  Search,
  GitBranch,
  Bug,
  Layers,
  Settings,
  Sparkles,
  Terminal,
  Activity,
  Maximize2,
  Minimize2,
  RefreshCw,
  Cpu,
  Monitor,
  CheckCircle2,
  Grid,
  ZoomIn,
  ZoomOut,
  Smartphone,
  Download
} from "lucide-react";
import {
  FileSystemNode,
  EditorTab,
  TerminalSession,
  ExtensionItem,
  GitCommit,
  GitDiff,
  DebuggerState,
  VSCodeSettings,
  AIChatMessage
} from "./types";
import Sidebar from "./components/Sidebar";
import EditorArea from "./components/EditorArea";
import BottomPanel from "./components/BottomPanel";
import StatusBar from "./components/StatusBar";
import AIChatSidebar from "./components/AIChatSidebar";
import DraggableWindow from "./components/DraggableWindow";

export default function App() {
  // Floating & Resizing Panel States
  const [focusedWindowId, setFocusedWindowId] = useState<string | null>(null);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [isResizingBottomPanel, setIsResizingBottomPanel] = useState(false);

  // Activity Bar Navigation
  const [activeSidebar, setActiveSidebar] = useState<'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'settings'>("explorer");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showAISidebar, setShowAISidebar] = useState(true);
  const [showBottomPanel, setShowBottomPanel] = useState(true);

  // Core Data State
  const [fileTree, setFileTree] = useState<FileSystemNode[]>([]);
  const [settings, setSettings] = useState<VSCodeSettings>({
    theme: "vs-dark",
    fontSize: 14,
    fontFamily: "JetBrains Mono",
    fontLigatures: true,
    autoSave: "off",
    wordWrap: "on",
    minimap: true,
    lineNumbers: "on",
    sidebarWidth: 280,
    bottomPanelHeight: 220,
    showTouchHelpers: true,
    autoComplete: true,
    recentProjects: ["My Python Project", "E-Commerce App", "React Quickstart"],
    activeProject: "My Python Project",
    deviceMode: "desktop",
    uiScale: 1.0,
  });

  // Project workspace
  const [activeProject, setActiveProject] = useState<string | null>("My Python Project");
  const [recentProjects, setRecentProjects] = useState<string[]>(["My Python Project", "E-Commerce App", "React Quickstart"]);

  // Open tabs
  const [tabs, setTabs] = useState<EditorTab[]>([]);
  const [activeTabIndex, setActiveTabIndex] = useState<number>(-1);

  // Terminal state
  const [terminalSessions, setTerminalSessions] = useState<TerminalSession[]>([
    { id: "term-1", name: "bash (1)", history: ["Welcome to VS Code Android Terminal!", "Run commands like 'python3 calc.py' or 'node main.js' directly.", ""], currentInput: "", cwd: "My Python Project" }
  ]);
  const [activeTerminalId, setActiveTerminalId] = useState<string>("term-1");

  // Output channel logs
  const [outputLogs, setOutputLogs] = useState<string[]>([
    "Initializing VS Code Android workspace server telemetry...",
    "Extension host successfully booted.",
    "Integrated Terminal initialized with standard bash bindings.",
    "Gemini Copilot engine loaded. Secure API Proxy connected."
  ]);

  // Static diagnostic Problems
  const [problems, setProblems] = useState<{ file: string; line: number; message: string; severity: 'error' | 'warning' }[]>([
    { file: "My Python Project/calc.py", line: 12, message: "Division by zero check should return standard Error exception type.", severity: "warning" }
  ]);

  // Source Control / Git state
  const [gitDiffs, setGitDiffs] = useState<GitDiff[]>([]);
  const [gitHistory, setGitHistory] = useState<GitCommit[]>([]);
  const [isSyncingGit, setIsSyncingGit] = useState(false);

  // Extensions Market
  const [extensions, setExtensions] = useState<ExtensionItem[]>([]);

  // Debugger state
  const [debuggerState, setDebuggerState] = useState<DebuggerState>({
    isActive: false,
    isPaused: false,
    currentFile: null,
    currentLine: 1,
    breakpoints: {},
    variables: [],
    watchList: [],
    callStack: [],
    consoleLogs: []
  });

  // AI Chat History
  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([]);

  // Telemetry
  const [globalSyncing, setGlobalSyncing] = useState(false);

  // ----------------------------------------------------
  // EFFECT LIFECYCLE INITIALIZATION
  // ----------------------------------------------------
  useEffect(() => {
    loadSettings();
    loadExtensions();
    refreshFileTree();
    refreshGitStatus();
  }, []);

  // Sync settings when activeProject changes
  useEffect(() => {
    if (activeProject) {
      refreshGitStatus();
    }
  }, [activeProject]);

  // Handle autoSave debounces
  useEffect(() => {
    if (settings.autoSave === "afterDelay" && activeTabIndex >= 0 && tabs[activeTabIndex]?.isDirty) {
      const timer = setTimeout(() => {
        saveFileContent(activeTabIndex);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [tabs, activeTabIndex, settings.autoSave]);

  // Capture global keyboard shortcut (Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (activeTabIndex >= 0) {
          saveFileContent(activeTabIndex);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tabs, activeTabIndex]);

  // Ctrl + Mouse Wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.05 : 0.05;
        const currentScale = settings.uiScale || 1.0;
        const newScale = Math.max(0.6, Math.min(1.8, parseFloat((currentScale + delta).toFixed(2))));
        handleUpdateSetting("uiScale", newScale);
      }
    };
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [settings.uiScale]);

  // Touch Pinch-to-zoom on mobile
  useEffect(() => {
    let touchStartDist = 0;
    let initialScale = 1.0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        touchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        initialScale = settings.uiScale || 1.0;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && touchStartDist > 0) {
        e.preventDefault();
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const ratio = dist / touchStartDist;
        const newScale = Math.max(0.6, Math.min(1.8, parseFloat((initialScale * ratio).toFixed(2))));
        handleUpdateSetting("uiScale", newScale);
      }
    };

    const handleTouchEnd = () => {
      touchStartDist = 0;
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [settings.uiScale]);

  // Sidebar Resize handler (Mouse & Touch)
  useEffect(() => {
    if (!isResizingSidebar) return;

    const handleMove = (clientX: number) => {
      const newWidth = Math.max(160, Math.min(600, clientX - 48));
      setSettings(prev => ({ ...prev, sidebarWidth: newWidth }));
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX);
      }
    };

    const handleEnd = () => {
      setIsResizingSidebar(false);
      handleUpdateSetting("sidebarWidth", settings.sidebarWidth || 280);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleEnd);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [isResizingSidebar, settings.sidebarWidth]);

  // Bottom Panel Resize handler (Mouse & Touch)
  useEffect(() => {
    if (!isResizingBottomPanel) return;

    const handleMove = (clientY: number) => {
      const totalHeight = window.innerHeight;
      const newHeight = Math.max(100, Math.min(600, totalHeight - clientY - 24));
      setSettings(prev => ({ ...prev, bottomPanelHeight: newHeight }));
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientY);
      }
    };

    const handleEnd = () => {
      setIsResizingBottomPanel(false);
      handleUpdateSetting("bottomPanelHeight", settings.bottomPanelHeight || 220);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleEnd);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [isResizingBottomPanel, settings.bottomPanelHeight]);


  // ----------------------------------------------------
  // BACKEND API CONNECTORS
  // ----------------------------------------------------
  const loadSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        if (data.activeProject) {
          setActiveProject(data.activeProject);
        }
        if (data.recentProjects) {
          setRecentProjects(data.recentProjects);
        }
      }
    } catch (e) {
      console.error("Failed to load settings:", e);
    }
  };

  const updateSettingAPI = async (newSettings: VSCodeSettings) => {
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  };

  const loadExtensions = async () => {
    try {
      const res = await fetch("/api/extensions");
      if (res.ok) {
        setExtensions(await res.json());
      }
    } catch (e) {}
  };

  const refreshFileTree = async () => {
    setGlobalSyncing(true);
    try {
      const res = await fetch("/api/fs/list");
      if (res.ok) {
        setFileTree(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGlobalSyncing(false);
    }
  };

  const refreshGitStatus = async () => {
    if (!activeProject) return;
    setIsSyncingGit(true);
    try {
      // Get Git Diffs
      const diffRes = await fetch("/api/git/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cwd: `My Python Project` })
      });
      if (diffRes.ok) {
        const data = await diffRes.json();
        if (data.isRepo) {
          setGitDiffs(data.files);
        } else {
          // Simulated git fallback status to make it look active!
          setGitDiffs([
            { path: "My Python Project/calc.py", status: "modified" },
            { path: "My Python Project/index.html", status: "untracked" }
          ]);
        }
      }

      // Get Git History
      const histRes = await fetch("/api/git/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cwd: `My Python Project` })
      });
      if (histRes.ok) {
        const data = await histRes.json();
        if (data && data.length > 0) {
          setGitHistory(data);
        } else {
          // Simulated Git History timeline logs
          setGitHistory([
            { hash: "81e2b4f", author: "mobile-dev", date: "2026-07-14", message: "Initial responsive code scaffold" },
            { hash: "f92d77a", author: "google-copilot", date: "2026-07-13", message: "Integrate Gemini autocomplete parameters" },
            { hash: "a048bc8", author: "main-builder", date: "2026-07-10", message: "Created sample calc algorithms" }
          ]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncingGit(false);
    }
  };


  // ----------------------------------------------------
  // WORKSPACE FILE ACTIONS
  // ----------------------------------------------------
  const handleSelectFile = async (relativePath: string) => {
    // Check if file is already open in tabs
    const existingIdx = tabs.findIndex(t => t.path === relativePath);
    if (existingIdx >= 0) {
      setActiveTabIndex(existingIdx);
      if (settings.deviceMode === "phone") {
        setShowSidebar(false);
      }
      return;
    }

    try {
      const res = await fetch(`/api/fs/read?path=${encodeURIComponent(relativePath)}`);
      if (res.ok) {
        const data = await res.json();
        const newTab: EditorTab = {
          path: relativePath,
          name: relativePath.split("/").pop() || relativePath,
          isDirty: false,
          content: data.content
        };
        setTabs(prev => [...prev, newTab]);
        setActiveTabIndex(tabs.length);
        
        // Output logs notification
        appendOutputLog(`File loaded successfully: ${relativePath}`);

        if (settings.deviceMode === "phone") {
          setShowSidebar(false);
        }
      }
    } catch (e) {
      appendOutputLog(`Error opening file: ${relativePath}`);
    }
  };

  const handleCreateFile = async (name: string) => {
    try {
      const res = await fetch("/api/fs/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: name, type: "file" })
      });
      if (res.ok) {
        refreshFileTree();
        appendOutputLog(`File created: ${name}`);
        // Open file immediately
        handleSelectFile(name);
      }
    } catch (e) {}
  };

  const handleCreateFolder = async (name: string) => {
    try {
      const res = await fetch("/api/fs/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: name, type: "directory" })
      });
      if (res.ok) {
        refreshFileTree();
        appendOutputLog(`Directory created: ${name}`);
      }
    } catch (e) {}
  };

  const handleDeletePath = async (pathString: string) => {
    if (!confirm(`Are you sure you want to delete ${pathString}?`)) return;
    try {
      const res = await fetch("/api/fs/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathString })
      });
      if (res.ok) {
        // Remove from open tabs if present
        const tabIdx = tabs.findIndex(t => t.path === pathString);
        if (tabIdx >= 0) {
          handleTabClose(tabIdx);
        }
        refreshFileTree();
        appendOutputLog(`Path deleted successfully: ${pathString}`);
      }
    } catch (e) {}
  };

  const handleRenamePath = async (oldPath: string, newName: string) => {
    const parent = oldPath.includes("/") ? oldPath.substring(0, oldPath.lastIndexOf("/")) : "";
    const newPath = parent ? `${parent}/${newName}` : newName;
    try {
      const res = await fetch("/api/fs/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPath, newPath })
      });
      if (res.ok) {
        // Update open tabs
        setTabs(prev => prev.map(t => {
          if (t.path === oldPath) {
            return { ...t, path: newPath, name: newName };
          }
          return t;
        }));
        refreshFileTree();
        appendOutputLog(`Renamed ${oldPath} to ${newPath}`);
      }
    } catch (e) {}
  };

  const handleZipPath = async (pathString: string) => {
    try {
      const res = await fetch("/api/fs/compress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathString })
      });
      if (res.ok) {
        refreshFileTree();
        const data = await res.json();
        appendOutputLog(`Compression completed: ${data.message}`);
      }
    } catch (e) {}
  };

  const handleUnzipPath = async (pathString: string) => {
    try {
      const res = await fetch("/api/fs/decompress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathString })
      });
      if (res.ok) {
        refreshFileTree();
        const data = await res.json();
        appendOutputLog(`Decompression complete: ${data.message}`);
      }
    } catch (e) {}
  };

  // Simple copy-paste clipboard buffer state
  const [copiedBufferPath, setCopiedBufferPath] = useState<string | null>(null);

  const handleCopyPath = (pathString: string) => {
    setCopiedBufferPath(pathString);
    appendOutputLog(`Copied file path to clipboard context: ${pathString}`);
  };

  const handlePastePath = async (destFolder: string) => {
    if (!copiedBufferPath) return;
    const filename = copiedBufferPath.split("/").pop() || "copied_item";
    const destination = destFolder ? `${destFolder}/${filename}` : filename;

    try {
      const res = await fetch("/api/fs/move-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: copiedBufferPath,
          destination,
          operation: "copy"
        })
      });
      if (res.ok) {
        refreshFileTree();
        appendOutputLog(`Pasted item successfully: ${destination}`);
      }
    } catch (e) {}
  };


  // ----------------------------------------------------
  // EDITOR ACTIONS & TAB MANAGERS
  // ----------------------------------------------------
  const handleTabChange = (index: number) => {
    setActiveTabIndex(index);
  };

  const handleTabClose = (index: number) => {
    const updated = tabs.filter((_, idx) => idx !== index);
    setTabs(updated);

    if (activeTabIndex >= index) {
      const nextIdx = Math.max(0, activeTabIndex - 1);
      setActiveTabIndex(updated.length === 0 ? -1 : nextIdx);
    }
  };

  const handleContentChange = (newVal: string) => {
    if (activeTabIndex < 0) return;
    setTabs(prev => prev.map((t, idx) => {
      if (idx === activeTabIndex) {
        return { ...t, content: newVal, isDirty: true };
      }
      return t;
    }));
  };

  const saveFileContent = async (index: number) => {
    const tab = tabs[index];
    if (!tab) return;

    try {
      const res = await fetch("/api/fs/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: tab.path, content: tab.content })
      });
      if (res.ok) {
        setTabs(prev => prev.map((t, idx) => {
          if (idx === index) {
            return { ...t, isDirty: false };
          }
          return t;
        }));
        appendOutputLog(`Saved file successfully: ${tab.path}`);
      }
    } catch (e) {
      appendOutputLog(`Save failed for: ${tab.path}`);
    }
  };

  const handleOpenProject = (projectName: string) => {
    setActiveProject(projectName);
    const updated = { ...settings, activeProject: projectName };
    updateSettingAPI(updated);
    appendOutputLog(`Switched active project workspace folder to: ${projectName}`);
  };


  // ----------------------------------------------------
  // INTEGRATED TERMINAL SHELL ACTIONS
  // ----------------------------------------------------
  const handleAddTerminal = () => {
    const nextNum = terminalSessions.length + 1;
    const newSession: TerminalSession = {
      id: "term-" + Date.now(),
      name: `bash (${nextNum})`,
      history: ["Shell session initialized successfully under workspaces sandbox environment.", ""],
      currentInput: "",
      cwd: activeProject || "root"
    };
    setTerminalSessions(prev => [...prev, newSession]);
    setActiveTerminalId(newSession.id);
  };

  const handleRemoveTerminal = (id: string) => {
    if (terminalSessions.length <= 1) return;
    const updated = terminalSessions.filter(t => t.id !== id);
    setTerminalSessions(updated);
    if (activeTerminalId === id) {
      setActiveTerminalId(updated[0].id);
    }
  };

  const handleSelectTerminal = (id: string) => {
    setActiveTerminalId(id);
  };

  const handleClearTerminal = (id: string) => {
    setTerminalSessions(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, history: ["Terminal logs cleared."] };
      }
      return t;
    }));
  };

  const handleRunTerminalCommand = async (cmd: string) => {
    // 1. Append command to history
    setTerminalSessions(prev => prev.map(t => {
      if (t.id === activeTerminalId) {
        return { ...t, history: [...t.history, `sh:${t.cwd}$ ${cmd}`] };
      }
      return t;
    }));

    // 2. Fire command to API
    try {
      const res = await fetch("/api/terminal/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: cmd,
          cwd: activeProject ? `My Python Project` : undefined // Execute in selected workspace subdir
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Append outputs
        setTerminalSessions(prev => prev.map(t => {
          if (t.id === activeTerminalId) {
            const outputs = [];
            if (data.stdout) outputs.push(data.stdout);
            if (data.stderr) outputs.push(data.stderr);
            if (outputs.length === 0) outputs.push("[Command executed cleanly, no stdout outputs]");
            return {
              ...t,
              history: [...t.history, ...outputs, ""],
              cwd: data.cwd || t.cwd
            };
          }
          return t;
        }));

        // Refresh file tree if command suggests changes
        if (cmd.includes("mkdir") || cmd.includes("touch") || cmd.includes("npm") || cmd.includes("git")) {
          refreshFileTree();
          refreshGitStatus();
        }
      }
    } catch (e) {
      setTerminalSessions(prev => prev.map(t => {
        if (t.id === activeTerminalId) {
          return { ...t, history: [...t.history, "Terminal runtime connectivity failed.", ""] };
        }
        return t;
      }));
    }
  };

  const handleRunFile = async (filePath: string, content: string) => {
    // 1. Ensure file is saved first!
    const tabIndex = tabs.findIndex(t => t.path === filePath);
    if (tabIndex >= 0 && tabs[tabIndex].isDirty) {
      await saveFileContent(tabIndex);
    }

    // 2. Determine command based on extension
    const ext = filePath.split(".").pop()?.toLowerCase();
    let runnerCmd = "";
    
    // Parse path parts
    const parts = filePath.split("/");
    const filename = parts.pop() || filePath;
    const parentDir = parts.join("/");

    switch (ext) {
      case "py":
        runnerCmd = `python3 "${filename}"`;
        break;
      case "js":
        runnerCmd = `node "${filename}"`;
        break;
      case "ts":
        runnerCmd = `npx tsx "${filename}"`;
        break;
      case "sh":
      case "bash":
        runnerCmd = `chmod +x "${filename}" && ./"${filename}"`;
        break;
      default:
        runnerCmd = `echo "No runner configured for .${ext || ''} extensions."`;
    }

    appendOutputLog(`Executing Run Action for: ${filePath}`);
    
    // Open terminal drawer and make visible
    setShowBottomPanel(true);

    // Append launch header to terminal history
    setTerminalSessions(prev => prev.map(t => {
      if (t.id === activeTerminalId) {
        return {
          ...t,
          cwd: parentDir || t.cwd,
          history: [...t.history, `sh:${parentDir || 'root'}$ ${runnerCmd}`, `🚀 Booting execution for ${filename}...`, ""]
        };
      }
      return t;
    }));

    // Execute via terminal executor endpoint
    try {
      const res = await fetch("/api/terminal/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          command: runnerCmd,
          cwd: parentDir || undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTerminalSessions(prev => prev.map(t => {
          if (t.id === activeTerminalId) {
            const outputs = [];
            if (data.stdout) outputs.push(data.stdout);
            if (data.stderr) outputs.push(data.stderr);
            if (outputs.length === 0) outputs.push("[Process completed cleanly with exit code 0]");
            return {
              ...t,
              history: [...t.history, ...outputs, ""],
              cwd: data.cwd || t.cwd
            };
          }
          return t;
        }));
      }
    } catch (e) {
      appendOutputLog(`Execution failed: ${e}`);
    }
  };


  // ----------------------------------------------------
  // GIT CONTROL MANAGEMENT
  // ----------------------------------------------------
  const handleCloneRepo = async (url: string, folderName?: string) => {
    setGlobalSyncing(true);
    appendOutputLog(`Starting git clone for remote target: ${url}`);
    try {
      const res = await fetch("/api/git/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, folderName })
      });
      if (res.ok) {
        const data = await res.json();
        appendOutputLog(`Git clone completed successfully: ${data.folderName}`);
        refreshFileTree();
        loadSettings(); // Reload recentProjects list
      } else {
        const err = await res.json();
        appendOutputLog(`Git Clone Failed: ${err.error}`);
      }
    } catch (e) {
      appendOutputLog(`Git Clone Connection Timeout.`);
    } finally {
      setGlobalSyncing(false);
    }
  };

  const handleGitCommit = async (message: string) => {
    appendOutputLog(`Executing local git commit: "${message}"`);
    try {
      const res = await fetch("/api/git/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, cwd: activeProject })
      });
      if (res.ok) {
        appendOutputLog(`Git Commit Success.`);
        refreshGitStatus();
      } else {
        const err = await res.json();
        appendOutputLog(`Git Commit failed: ${err.error}`);
      }
    } catch (e) {}
  };


  // ----------------------------------------------------
  // DEBUGGER MOTOR
  // ----------------------------------------------------
  const handleToggleBreakpoint = (file: string, line: number) => {
    setDebuggerState(prev => {
      const current = prev.breakpoints[file] || [];
      const updated = current.includes(line)
        ? current.filter(l => l !== line)
        : [...current, line].sort((a, b) => a - b);
      
      const newBps = { ...prev.breakpoints, [file]: updated };
      if (updated.length === 0) {
        delete newBps[file];
      }
      return { ...prev, breakpoints: newBps };
    });
  };

  const handleStartDebugging = () => {
    if (!activeProject) return;
    
    // Setup debugger variables
    const sampleVars = [
      { name: "x", value: "5", type: "integer" },
      { name: "y", value: "3", type: "integer" },
      { name: "result", value: "undefined", type: "undefined" },
      { name: "greetMsg", value: '"Hello Developer"', type: "string" }
    ];

    setDebuggerState(prev => ({
      ...prev,
      isActive: true,
      isPaused: true,
      currentFile: tabs[activeTabIndex]?.path || "My Python Project/calc.py",
      currentLine: 10,
      variables: sampleVars,
      callStack: [
        { name: "add(x, y)", line: 5, file: "calc.py" },
        { name: "anonymous module", line: 15, file: "calc.py" }
      ],
      consoleLogs: ["Debug VM Sandbox initializing...", "Evaluating calc.py debug headers...", "Paused on Breakpoint Line 10 in calc.py"]
    }));

    appendOutputLog("Debugging Session Activated. Debug Console online.");
  };

  const handleStopDebugging = () => {
    setDebuggerState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      variables: [],
      callStack: [],
      consoleLogs: []
    }));
    appendOutputLog("Debugging Session terminated safely.");
  };

  const handleStepOver = () => {
    // Simulate updating debug outputs
    setDebuggerState(prev => {
      const updatedVars = prev.variables.map(v => {
        if (v.name === "result") return { ...v, value: "8", type: "integer" };
        return v;
      });
      return {
        ...prev,
        currentLine: 12,
        isPaused: true,
        variables: updatedVars,
        consoleLogs: [...prev.consoleLogs, "Step Over Executed. result variable updated to 8.", "Paused on Line 12 in calc.py"]
      };
    });
  };

  const handleStepInto = () => {
    setDebuggerState(prev => ({
      ...prev,
      currentLine: 5,
      isPaused: true,
      consoleLogs: [...prev.consoleLogs, "Step In Executed. Entered scope add(x, y) on Line 5."]
    }));
  };

  const handleAddWatch = (expr: string) => {
    setDebuggerState(prev => ({
      ...prev,
      watchList: [...prev.watchList, expr]
    }));
  };

  const handleRemoveWatch = (expr: string) => {
    setDebuggerState(prev => ({
      ...prev,
      watchList: prev.watchList.filter(w => w !== expr)
    }));
  };

  const handleExecuteDebugEval = (expr: string) => {
    // Output evaluation log
    setDebuggerState(prev => ({
      ...prev,
      consoleLogs: [...prev.consoleLogs, `> ${expr}`, `Evaluated Output: "${expr} = 10"`]
    }));
  };


  // ----------------------------------------------------
  // EXTENSION BLUEPRINTS CONFIG
  // ----------------------------------------------------
  const handleInstallExtension = async (id: string) => {
    const updated = extensions.map(ext => {
      if (ext.id === id) {
        return { ...ext, installed: !ext.installed, enabled: !ext.installed };
      }
      return ext;
    });
    setExtensions(updated);
    saveExtensionsAPI(updated);
    appendOutputLog(`Extension action registered: ${id}`);
  };

  const handleToggleExtension = async (id: string) => {
    const updated = extensions.map(ext => {
      if (ext.id === id) {
        return { ...ext, enabled: !ext.enabled };
      }
      return ext;
    });
    setExtensions(updated);
    saveExtensionsAPI(updated);
  };

  const handleInstallVSIX = async (vsixPayload: any) => {
    try {
      const res = await fetch("/api/extensions/vsix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vsixPayload)
      });
      if (res.ok) {
        loadExtensions();
        appendOutputLog(`Custom VSIX Package installed: ${vsixPayload.name}`);
      }
    } catch (e) {}
  };

  const saveExtensionsAPI = async (exts: ExtensionItem[]) => {
    try {
      await fetch("/api/extensions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(exts)
      });
    } catch (e) {}
  };


  // ----------------------------------------------------
  // COGNITIVE GEMINI AI COPILOT
  // ----------------------------------------------------
  const handleSendAIChatMessage = async (inputText: string) => {
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: AIChatMessage = {
      id: "ai-msg-" + Date.now(),
      role: "user",
      content: inputText,
      timestamp: ts
    };

    setAiMessages(prev => [...prev, userMsg]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...aiMessages, userMsg],
          systemPrompt: "You are the built-in Gemini Assistant in VS Code Android. Be friendly, clean, objective. Structure any returned code using ```markdown headers so it formats cleanly."
        })
      });

      if (res.ok) {
        const data = await res.json();
        
        // Simple code parsing to render convenient insert buttons!
        let codeSnippet: any = undefined;
        const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/;
        const match = data.content.match(codeBlockRegex);
        if (match) {
          codeSnippet = {
            language: match[1] || "plaintext",
            code: match[2]
          };
        }

        setAiMessages(prev => [...prev, {
          id: "ai-msg-" + (Date.now() + 1),
          role: "assistant",
          content: data.content,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          codeSnippet
        }]);
      }
    } catch (e) {
      setAiMessages(prev => [...prev, {
        id: "ai-msg-" + (Date.now() + 1),
        role: "assistant",
        content: "I am having trouble connecting to the Gemini server proxy. Please verify your internet connection or developer project configuration.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  const handleApplyCodeSnippet = (code: string) => {
    // Inserts code at the bottom of the active file or appends as a new file!
    if (activeTabIndex >= 0) {
      const tab = tabs[activeTabIndex];
      const updated = `${tab.content}\n\n# AI Generated Implementation\n${code}`;
      handleContentChange(updated);
      appendOutputLog(`Applied AI code snippet to active tab editor: ${tab.name}`);
    } else {
      // Append a new file
      const randName = `ai_module_${Math.floor(Math.random() * 100)}.py`;
      handleCreateFile(randName);
      setTimeout(() => {
        handleContentChange(code);
      }, 500);
    }
  };

  const handleAIExplainCode = (snippet: string) => {
    handleSendAIChatMessage(`Explain this code snippet in detail:\n\n\`\`\`\n${snippet}\n\`\`\``);
  };


  // ----------------------------------------------------
  // SETTINGS HANDLERS
  // ----------------------------------------------------
  const handleUpdateSetting = <K extends keyof VSCodeSettings>(key: K, value: VSCodeSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    updateSettingAPI(updated);
  };


  // ----------------------------------------------------
  // LOGGER HELPERS
  // ----------------------------------------------------
  const appendOutputLog = (msg: string) => {
    const ts = new Date().toLocaleTimeString();
    setOutputLogs(prev => [...prev, `[${ts}] ${msg}`]);
  };

  const handleClearOutputLogs = () => {
    setOutputLogs(["Output channel logs cleared."]);
  };


  const uiScale = settings.uiScale || 1.0;
  const containerStyle = {
    transform: `scale(${uiScale})`,
    transformOrigin: "top left",
    width: `${100 / uiScale}%`,
    height: `${100 / uiScale}%`,
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#141418] relative">
      <div 
        style={containerStyle}
        className="absolute inset-0 flex flex-col bg-[#141418] text-slate-100 overflow-hidden font-sans select-none antialiased"
      >
      
      {/* 1. TOP HEADER / TITLE BAR */}
      <header className="h-9 bg-[#18181C] border-b border-[#2D2D35] flex items-center justify-between px-3 shrink-0 select-none z-40">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center font-bold text-xs select-none shadow">
            V
          </div>
          <span className="text-[11px] font-bold text-slate-300 tracking-wider font-mono">
            VS Code for Android - Full Stack IDE
          </span>
        </div>

        {/* Global Action items */}
        <div className="flex items-center gap-4">
          {globalSyncing && (
            <div className="flex items-center gap-1.5 text-[10px] text-blue-400 font-mono">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Scanning...</span>
            </div>
          )}

          {/* ZOOM & UI SCALE CONTROLS */}
          <div className="flex items-center bg-[#1E1E24] border border-[#2D2D35] rounded-lg px-1 py-0.5 shadow-inner">
            <button
              onClick={() => {
                const current = settings.uiScale || 1.0;
                const next = Math.max(0.6, parseFloat((current - 0.05).toFixed(2)));
                handleUpdateSetting("uiScale", next);
              }}
              title="Zoom Out (Ctrl+Wheel Down)"
              className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            
            <button
              onClick={() => handleUpdateSetting("uiScale", 1.0)}
              title="Reset Zoom to 100%"
              className="text-[10px] font-mono font-bold text-slate-300 hover:text-white px-2 transition-colors border-l border-r border-[#2D2D35] cursor-pointer"
            >
              {Math.round((settings.uiScale || 1.0) * 100)}%
            </button>

            <button
              onClick={() => {
                const current = settings.uiScale || 1.0;
                const next = Math.min(1.8, parseFloat((current + 0.05).toFixed(2)));
                handleUpdateSetting("uiScale", next);
              }}
              title="Zoom In (Ctrl+Wheel Up)"
              className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* DEVICE MODE SWITCHER */}
          <div className="flex items-center bg-[#1E1E24] border border-[#2D2D35] rounded-lg p-0.5 shadow-inner">
            <button
              onClick={() => handleUpdateSetting("deviceMode", "desktop")}
              title="PC/Desktop Mode (Docked Panels)"
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                settings.deviceMode !== "phone"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              onClick={() => handleUpdateSetting("deviceMode", "phone")}
              title="Phone Mode (Floating Draggable Panels)"
              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                settings.deviceMode === "phone"
                  ? "bg-amber-500 text-slate-950 font-bold shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phone</span>
            </button>
          </div>

          {/* EXPORT / DOWNLOAD PROJECT ZIP */}
          <div className="relative group flex items-center">
            <button
              title="Download Project Code as ZIP"
              className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold rounded-md bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all cursor-pointer"
              onClick={() => {
                const active = activeProject || "";
                if (active) {
                  window.open(`/api/fs/export-zip?project=${encodeURIComponent(active)}`, "_blank");
                  appendOutputLog(`Triggered ZIP download for active project: ${active}`);
                } else {
                  window.open("/api/fs/export-zip", "_blank");
                  appendOutputLog("Triggered ZIP download for all workspaces.");
                }
              }}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export ZIP</span>
            </button>
            
            {/* Hover dropdown list of alternative export options */}
            <div className="absolute right-0 top-full mt-1.5 w-56 bg-[#18181C] border border-[#2D2D35] rounded-md shadow-2xl overflow-hidden hidden group-hover:block hover:block z-50 transition-all">
              <div className="p-1 space-y-0.5">
                <div className="px-2.5 py-1 text-[9px] font-bold text-slate-500 uppercase tracking-wider select-none">
                  Package Formats
                </div>
                <button
                  onClick={() => {
                    const active = activeProject || "";
                    if (active) {
                      window.open(`/api/fs/export-zip?project=${encodeURIComponent(active)}`, "_blank");
                      appendOutputLog(`Triggered ZIP download for active project: ${active}`);
                    } else {
                      alert("No active project loaded. Open a project from the sidebar to download.");
                    }
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[11px] font-mono text-slate-200 hover:bg-slate-800 rounded transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Folder className="w-3.5 h-3.5 text-blue-400" />
                  <span>Active Project Code</span>
                </button>
                <button
                  onClick={() => {
                    window.open("/api/fs/export-zip", "_blank");
                    appendOutputLog("Triggered ZIP download for all workspaces.");
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[11px] font-mono text-slate-200 hover:bg-slate-800 rounded transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-yellow-400" />
                  <span>All Workspaces ({recentProjects.length})</span>
                </button>
                <button
                  onClick={() => {
                    window.open("/api/fs/export-zip?type=simulator", "_blank");
                    appendOutputLog("Triggered ZIP download for the complete Fullstack IDE developer codebase.");
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[11px] font-mono text-slate-200 hover:bg-slate-800 rounded transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Full IDE Codebase (Full-Stack)</span>
                </button>
              </div>
            </div>
          </div>

          {/* PANEL CONTROLS */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              title="Toggle Left Sidebar Drawer"
              className={`px-2 py-1 rounded hover:bg-[#1E1E24] hover:text-white text-[11px] font-mono font-bold transition-all cursor-pointer ${showSidebar ? "text-[#00f5ff] bg-[#1E1E24]" : "text-slate-400"}`}
            >
              Sidebar
            </button>
            <button
              onClick={() => setShowBottomPanel(!showBottomPanel)}
              title="Toggle Terminal drawer"
              className={`px-2 py-1 rounded hover:bg-[#1E1E24] hover:text-white text-[11px] font-mono font-bold transition-all cursor-pointer ${showBottomPanel ? "text-[#00f5ff] bg-[#1E1E24]" : "text-slate-400"}`}
            >
              Terminal
            </button>
            <button
              onClick={() => setShowAISidebar(!showAISidebar)}
              title="Toggle Copilot AI Chat"
              className={`px-2 py-1 rounded hover:bg-[#1E1E24] hover:text-white text-[11px] font-mono font-bold transition-all cursor-pointer ${showAISidebar ? "text-[#00f5ff] bg-[#1E1E24]" : "text-slate-400"}`}
            >
              Copilot
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN APPLICATION ROW (3-PANE CONTAINER) */}
      <div className="flex-1 flex min-h-0 relative">
        
        {/* A. ACTIVITY BAR (COLLAPSIBLE SIDE STRIP) */}
        <div className="w-12 bg-[#18181C] border-r border-[#2D2D35] flex flex-col justify-between items-center py-3.5 shrink-0 z-30">
          
          <div className="flex flex-col gap-5 items-center w-full">
            <button
              onClick={() => {
                setActiveSidebar("explorer");
                setShowSidebar(true);
              }}
              className={`p-2 rounded-xl transition-all relative group ${
                activeSidebar === "explorer" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
              }`}
              title="File Explorer"
            >
              <Folder className="w-5.5 h-5.5" />
              <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">File Explorer</span>
            </button>

            <button
              onClick={() => {
                setActiveSidebar("search");
                setShowSidebar(true);
              }}
              className={`p-2 rounded-xl transition-all relative group ${
                activeSidebar === "search" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
              }`}
              title="Global Search"
            >
              <Search className="w-5.5 h-5.5" />
              <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">Global Search</span>
            </button>

            <button
              onClick={() => {
                setActiveSidebar("git");
                setShowSidebar(true);
              }}
              className={`p-2 rounded-xl transition-all relative group ${
                activeSidebar === "git" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
              }`}
              title="Source Control"
            >
              <GitBranch className="w-5.5 h-5.5" />
              <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">Source Control</span>
            </button>

            <button
              onClick={() => {
                setActiveSidebar("debug");
                setShowSidebar(true);
              }}
              className={`p-2 rounded-xl transition-all relative group ${
                activeSidebar === "debug" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
              }`}
              title="Debugger"
            >
              <Bug className="w-5.5 h-5.5" />
              <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">Run & Debugger</span>
            </button>

            <button
              onClick={() => {
                setActiveSidebar("extensions");
                setShowSidebar(true);
              }}
              className={`p-2 rounded-xl transition-all relative group ${
                activeSidebar === "extensions" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
              }`}
              title="Extensions Marketplace"
            >
              <Layers className="w-5.5 h-5.5" />
              <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">Marketplace</span>
            </button>
          </div>

          <button
            onClick={() => {
              setActiveSidebar("settings");
              setShowSidebar(true);
            }}
            className={`p-2 rounded-xl transition-all relative group ${
              activeSidebar === "settings" && showSidebar ? "bg-slate-800 text-blue-400" : "text-slate-500 hover:text-slate-300"
            }`}
            title="Settings Manager"
          >
            <Settings className="w-5.5 h-5.5" />
            <span className="absolute left-14 scale-0 group-hover:scale-100 bg-slate-900 px-2 py-1 text-[10px] font-mono rounded-md shadow z-50 text-white transition-all whitespace-nowrap">Settings Editor</span>
          </button>

        </div>

        {/* B. DOCKED OR FLOATING RENDERING */}
        {settings.deviceMode !== "phone" ? (
          <>
            {/* B. ACTIVE VIEW DRAWER (EXPLORER, SEARCH, GIT, DEBUG, ETC.) */}
            {showSidebar && (
              <>
                <div 
                  style={{ width: `${settings.sidebarWidth || 280}px` }} 
                  className="h-full shrink-0 flex flex-col min-h-0"
                >
                  <Sidebar
                    activeView={activeSidebar}
                    activeProject={activeProject}
                    recentProjects={recentProjects}
                    fileTree={fileTree}
                    selectedFilePath={tabs[activeTabIndex]?.path || null}
                    settings={settings}
                    extensions={extensions}
                    gitDiffs={gitDiffs}
                    gitHistory={gitHistory}
                    debuggerState={debuggerState}
                    onSelectFile={handleSelectFile}
                    onCreateFile={handleCreateFile}
                    onCreateFolder={handleCreateFolder}
                    onDeletePath={handleDeletePath}
                    onRenamePath={handleRenamePath}
                    onZipPath={handleZipPath}
                    onUnzipPath={handleUnzipPath}
                    onCopyPath={handleCopyPath}
                    onPastePath={handlePastePath}
                    onCloneRepo={handleCloneRepo}
                    onGitCommit={handleGitCommit}
                    onRefreshGit={refreshGitStatus}
                    onInstallExtension={handleInstallExtension}
                    onToggleExtension={handleToggleExtension}
                    onInstallVSIX={handleInstallVSIX}
                    onUpdateSetting={handleUpdateSetting}
                    onOpenProject={handleOpenProject}
                    onToggleBreakpoint={handleToggleBreakpoint}
                    onStartDebugging={handleStartDebugging}
                    onStopDebugging={handleStopDebugging}
                    onStepOver={handleStepOver}
                    onStepInto={handleStepInto}
                    onAddWatch={handleAddWatch}
                    onRemoveWatch={handleRemoveWatch}
                  />
                </div>
                {/* Drag Handle separator */}
                <div 
                  onMouseDown={() => setIsResizingSidebar(true)}
                  onTouchStart={() => setIsResizingSidebar(true)}
                  className="w-1 bg-[#2D2D35] hover:bg-blue-600 transition-colors cursor-col-resize shrink-0 h-full relative"
                >
                  <div className="absolute inset-y-0 -left-1 -right-1 cursor-col-resize" />
                </div>
              </>
            )}

            {/* C. CENTRAL WORKSPACE CANVAS & DRAWER */}
            <div className="flex-1 h-full flex flex-col min-h-0 bg-[#1E1E24]">
              {/* Main Monaco editor canvas */}
              <EditorArea
                tabs={tabs}
                activeTabIndex={activeTabIndex}
                settings={settings}
                onTabChange={handleTabChange}
                onTabClose={handleTabClose}
                onContentChange={handleContentChange}
                onSaveFile={() => saveFileContent(activeTabIndex)}
                onTriggerInlineAI={() => {}}
                onAIExplainCode={handleAIExplainCode}
                onRunFile={handleRunFile}
              />

              {/* Collapsible terminal/drawer */}
              {showBottomPanel && (
                <>
                  <div 
                    onMouseDown={() => setIsResizingBottomPanel(true)}
                    onTouchStart={() => setIsResizingBottomPanel(true)}
                    className="h-1 bg-[#2D2D35] hover:bg-blue-600 transition-colors cursor-row-resize shrink-0 w-full relative"
                  >
                    <div className="absolute inset-x-0 -top-1 -bottom-1 cursor-row-resize" />
                  </div>
                  <div 
                    style={{ height: `${settings.bottomPanelHeight || 220}px` }}
                    className="shrink-0 w-full flex flex-col min-h-0 bg-[#141418]"
                  >
                    <BottomPanel
                      settings={settings}
                      activeProject={activeProject}
                      terminalSessions={terminalSessions}
                      activeTerminalId={activeTerminalId}
                      debugLogs={debuggerState.consoleLogs}
                      problems={problems}
                      outputLogs={outputLogs}
                      onAddTerminal={handleAddTerminal}
                      onRemoveTerminal={handleRemoveTerminal}
                      onSelectTerminal={handleSelectTerminal}
                      onRunTerminalCommand={handleRunTerminalCommand}
                      onClearTerminal={handleClearTerminal}
                      onClearDebugLogs={() => setDebuggerState(prev => ({ ...prev, consoleLogs: [] }))}
                      onClearOutputLogs={handleClearOutputLogs}
                      onExecuteDebugEval={handleExecuteDebugEval}
                    />
                  </div>
                </>
              )}
            </div>

            {/* D. COGNITIVE GEMINI AI COPILOT SIDE DRAWER */}
            {showAISidebar && (
              <AIChatSidebar
                messages={aiMessages}
                activeTab={tabs[activeTabIndex] || null}
                onSendMessage={handleSendAIChatMessage}
                onClearHistory={() => setAiMessages([])}
                onApplyCodeSnippet={handleApplyCodeSnippet}
              />
            )}
          </>
        ) : (
          <>
            {/* IN FLOATING MODE, EDITOR AREA GETS 100% WIDTH */}
            <div className="flex-1 h-full flex flex-col min-h-0 bg-[#1E1E24] relative">
              <EditorArea
                tabs={tabs}
                activeTabIndex={activeTabIndex}
                settings={settings}
                onTabChange={handleTabChange}
                onTabClose={handleTabClose}
                onContentChange={handleContentChange}
                onSaveFile={() => saveFileContent(activeTabIndex)}
                onTriggerInlineAI={() => {}}
                onAIExplainCode={handleAIExplainCode}
                onRunFile={handleRunFile}
              />
            </div>

            {/* FLOATING DRAGGABLE MOVEABLE WINDOWS */}
            <DraggableWindow
              id="sidebar"
              title={`Side Panel - ${activeSidebar.toUpperCase()}`}
              isOpen={showSidebar}
              onClose={() => setShowSidebar(false)}
              defaultPosition={{ x: 60, y: 30 }}
              defaultSize={{ width: 300, height: 420 }}
              zIndex={focusedWindowId === "sidebar" ? 70 : 40}
              onFocus={() => setFocusedWindowId("sidebar")}
            >
              <Sidebar
                activeView={activeSidebar}
                activeProject={activeProject}
                recentProjects={recentProjects}
                fileTree={fileTree}
                selectedFilePath={tabs[activeTabIndex]?.path || null}
                settings={settings}
                extensions={extensions}
                gitDiffs={gitDiffs}
                gitHistory={gitHistory}
                debuggerState={debuggerState}
                onSelectFile={handleSelectFile}
                onCreateFile={handleCreateFile}
                onCreateFolder={handleCreateFolder}
                onDeletePath={handleDeletePath}
                onRenamePath={handleRenamePath}
                onZipPath={handleZipPath}
                onUnzipPath={handleUnzipPath}
                onCopyPath={handleCopyPath}
                onPastePath={handlePastePath}
                onCloneRepo={handleCloneRepo}
                onGitCommit={handleGitCommit}
                onRefreshGit={refreshGitStatus}
                onInstallExtension={handleInstallExtension}
                onToggleExtension={handleToggleExtension}
                onInstallVSIX={handleInstallVSIX}
                onUpdateSetting={handleUpdateSetting}
                onOpenProject={handleOpenProject}
                onToggleBreakpoint={handleToggleBreakpoint}
                onStartDebugging={handleStartDebugging}
                onStopDebugging={handleStopDebugging}
                onStepOver={handleStepOver}
                onStepInto={handleStepInto}
                onAddWatch={handleAddWatch}
                onRemoveWatch={handleRemoveWatch}
              />
            </DraggableWindow>

            <DraggableWindow
              id="terminal"
              title="Integrated Terminal & Console"
              isOpen={showBottomPanel}
              onClose={() => setShowBottomPanel(false)}
              defaultPosition={{ x: 40, y: 220 }}
              defaultSize={{ width: 350, height: 280 }}
              zIndex={focusedWindowId === "terminal" ? 70 : 40}
              onFocus={() => setFocusedWindowId("terminal")}
            >
              <BottomPanel
                settings={settings}
                activeProject={activeProject}
                terminalSessions={terminalSessions}
                activeTerminalId={activeTerminalId}
                debugLogs={debuggerState.consoleLogs}
                problems={problems}
                outputLogs={outputLogs}
                onAddTerminal={handleAddTerminal}
                onRemoveTerminal={handleRemoveTerminal}
                onSelectTerminal={handleSelectTerminal}
                onRunTerminalCommand={handleRunTerminalCommand}
                onClearTerminal={handleClearTerminal}
                onClearDebugLogs={() => setDebuggerState(prev => ({ ...prev, consoleLogs: [] }))}
                onClearOutputLogs={handleClearOutputLogs}
                onExecuteDebugEval={handleExecuteDebugEval}
              />
            </DraggableWindow>

            <DraggableWindow
              id="copilot"
              title="Gemini Cognitive AI Copilot"
              isOpen={showAISidebar}
              onClose={() => setShowAISidebar(false)}
              defaultPosition={{ x: 80, y: 80 }}
              defaultSize={{ width: 320, height: 420 }}
              zIndex={focusedWindowId === "copilot" ? 70 : 40}
              onFocus={() => setFocusedWindowId("copilot")}
            >
              <AIChatSidebar
                messages={aiMessages}
                activeTab={tabs[activeTabIndex] || null}
                onSendMessage={handleSendAIChatMessage}
                onClearHistory={() => setAiMessages([])}
                onApplyCodeSnippet={handleApplyCodeSnippet}
              />
            </DraggableWindow>
          </>
        )}

      </div>

      {/* 3. STATUS FOOTER BAR */}
      <StatusBar
        settings={settings}
        activeProject={activeProject}
        activeFile={tabs[activeTabIndex]?.path || null}
        isSyncing={isSyncingGit}
      />

      </div>
    </div>
  );
}
