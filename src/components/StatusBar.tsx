import React from "react";
import {
  GitBranch,
  RefreshCw,
  Bell,
  Check,
  CheckCircle,
  Wifi,
  Cpu,
  Monitor
} from "lucide-react";
import { VSCodeSettings } from "../types";

interface StatusBarProps {
  settings: VSCodeSettings;
  activeProject: string | null;
  activeFile: string | null;
  gitBranch?: string;
  isSyncing?: boolean;
}

export default function StatusBar({
  settings,
  activeProject,
  activeFile,
  gitBranch = "main",
  isSyncing = false
}: StatusBarProps) {
  
  // File language name extractor for visual status
  const getLanguageName = (pathString: string | null): string => {
    if (!pathString) return "Plain Text";
    const ext = pathString.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "py": return "Python";
      case "js": return "JavaScript";
      case "jsx": return "React JS";
      case "ts": return "TypeScript";
      case "tsx": return "React TS";
      case "html": return "HTML5";
      case "css": return "CSS3";
      case "json": return "JSON";
      case "sh": return "Bash Shell";
      case "md": return "Markdown";
      default: return "Plain Text";
    }
  };

  return (
    <div className="h-6 bg-blue-600 text-white flex items-center justify-between px-3 text-[10.5px] font-sans select-none shrink-0 border-t border-blue-700">
      
      {/* LEFT SECTION */}
      <div className="flex items-center gap-3.5">
        
        {/* Branch / Git */}
        <div className="flex items-center gap-1 hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer transition-all">
          <GitBranch className="w-3.5 h-3.5" />
          <span>{gitBranch}</span>
        </div>

        {/* Sync Indicator */}
        <div className="flex items-center gap-1 hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer transition-all">
          <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
          <span>Sync Workspace</span>
        </div>

        {/* Workspace Title */}
        <div className="hidden sm:flex items-center gap-1.5 text-blue-200">
          <span>Project:</span>
          <span className="text-white font-semibold font-mono truncate max-w-[150px]">
            {activeProject || "None selected"}
          </span>
        </div>

        {/* Sync Telemetry Status */}
        <div className="hidden md:flex items-center gap-1 font-mono text-[9px] text-blue-100">
          <CheckCircle className="w-3 h-3 text-emerald-300" />
          <span>Termux Bridge Online</span>
        </div>

      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-3.5 font-mono">
        
        {/* File coordinates */}
        {activeFile && (
          <div className="hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer">
            Ln 1, Col 1
          </div>
        )}

        {/* Indent style */}
        <div className="hidden sm:block hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer">
          Spaces: 4
        </div>

        {/* Encoding */}
        <div className="hidden md:block hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer">
          UTF-8
        </div>

        {/* Active file language */}
        <div className="hover:bg-blue-700 px-1.5 py-0.5 rounded cursor-pointer font-sans font-medium">
          {getLanguageName(activeFile)}
        </div>

        {/* Device Mode Status */}
        <div className="flex items-center gap-1 hover:bg-blue-700 px-1.5 py-0.5 rounded text-[9.5px]">
          <Cpu className="w-3.5 h-3.5 shrink-0" />
          <span>ARMv8</span>
        </div>

      </div>

    </div>
  );
}
