import React, { useState } from "react";
import { motion } from "motion/react";
import { X, Maximize2, Minimize2, Move, Plus, Minus, ArrowUpDown } from "lucide-react";

interface DraggableWindowProps {
  id: string;
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  zIndex: number;
  onFocus: () => void;
}

export default function DraggableWindow({
  id,
  title,
  isOpen,
  onClose,
  children,
  defaultPosition = { x: 20, y: 80 },
  defaultSize = { width: 320, height: 400 },
  zIndex,
  onFocus,
}: DraggableWindowProps) {
  const [size, setSize] = useState(defaultSize);
  const [isMaximized, setIsMaximized] = useState(false);

  if (!isOpen) return null;

  const handleWidthChange = (delta: number) => {
    setSize((prev) => ({
      ...prev,
      width: Math.max(260, Math.min(window.innerWidth - 40, prev.width + delta)),
    }));
  };

  const handleHeightChange = (delta: number) => {
    setSize((prev) => ({
      ...prev,
      height: Math.max(180, Math.min(window.innerHeight - 120, prev.height + delta)),
    }));
  };

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  const windowStyle = isMaximized
    ? {
        position: "absolute" as const,
        top: "40px",
        left: "12px",
        right: "12px",
        bottom: "40px",
        zIndex: zIndex + 100,
      }
    : {
        position: "absolute" as const,
        width: `${size.width}px`,
        height: `${size.height}px`,
        zIndex,
      };

  return (
    <motion.div
      initial={isMaximized ? {} : defaultPosition}
      drag={!isMaximized}
      dragHandleClassName="window-drag-handle"
      dragMomentum={false}
      dragElastic={0.05}
      dragConstraints={{
        left: -100,
        right: window.innerWidth - 100,
        top: 20,
        bottom: window.innerHeight - 100,
      }}
      onPointerDown={onFocus}
      style={windowStyle}
      className="flex flex-col bg-[#16161C] border border-[#3b3b4a] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden"
    >
      {/* Title / Drag Bar */}
      <div
        className={`window-drag-handle h-10 bg-[#1e1e26] border-b border-[#2d2d3d] flex items-center justify-between px-3 shrink-0 cursor-move select-none active:bg-[#252530] transition-colors`}
      >
        <div className="flex items-center gap-2 pointer-events-none">
          <Move className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-bold font-mono text-slate-200 tracking-wide">
            {title}
          </span>
        </div>

        {/* Tactile Controls (Extremely Helpful for Touch Devices!) */}
        <div className="flex items-center gap-1">
          {/* Quick Resizer step controllers */}
          {!isMaximized && (
            <div className="flex items-center bg-slate-900/50 rounded-lg px-1 py-0.5 border border-slate-800 mr-2 gap-1 select-none shrink-0 scale-90">
              <span className="text-[9px] font-mono font-bold text-slate-500 px-1">W:</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleWidthChange(-40); }}
                className="w-5 h-5 rounded hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                title="Narrow"
              >
                <Minus className="w-2.5 h-2.5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleWidthChange(40); }}
                className="w-5 h-5 rounded hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                title="Widen"
              >
                <Plus className="w-2.5 h-2.5" />
              </button>
              
              <div className="w-[1px] h-3 bg-slate-800 mx-0.5" />

              <span className="text-[9px] font-mono font-bold text-slate-500 px-1">H:</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleHeightChange(-40); }}
                className="w-5 h-5 rounded hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                title="Shorter"
              >
                <Minus className="w-2.5 h-2.5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleHeightChange(40); }}
                className="w-5 h-5 rounded hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                title="Taller"
              >
                <Plus className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          {/* Maximize */}
          <button
            onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}
            className={`p-1 rounded hover:bg-slate-800 transition-colors ${isMaximized ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 hover:text-white'}`}
            title={isMaximized ? "Restore Size" : "Maximize view"}
          >
            {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Close / Minimize to bar */}
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="p-1 rounded hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 transition-colors"
            title="Minimize Panel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Children Workspace (The actual panel content) */}
      <div className="flex-1 overflow-hidden relative flex flex-col min-h-0 bg-[#131318]">
        {children}
      </div>

      {/* Resize drag handle bar at bottom edge */}
      {!isMaximized && (
        <div className="h-1 bg-[#1e1e26] border-t border-[#2d2d3d] flex items-center justify-between px-3 py-1 text-[9px] text-slate-500 select-none pointer-events-none font-mono shrink-0">
          <span>{size.width} × {size.height}px</span>
          <span className="text-[8px] tracking-widest uppercase text-slate-600">Drag top to move</span>
        </div>
      )}
    </motion.div>
  );
}
