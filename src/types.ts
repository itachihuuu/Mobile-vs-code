export interface FileSystemNode {
  name: string;
  path: string; // Relative to workspaces root
  type: 'file' | 'directory';
  children?: FileSystemNode[];
  size?: number;
  updatedAt?: string;
}

export interface EditorTab {
  path: string;
  name: string;
  isDirty: boolean;
  content: string;
  cursorLine?: number;
  cursorColumn?: number;
}

export interface TerminalSession {
  id: string;
  name: string;
  history: string[];
  currentInput: string;
  cwd: string;
}

export interface ExtensionItem {
  id: string;
  name: string;
  displayName: string;
  description: string;
  version: string;
  publisher: string;
  icon: string; // lucide icon name
  installed: boolean;
  enabled: boolean;
  isVSIX?: boolean;
}

export interface GitCommit {
  hash: string;
  author: string;
  date: string;
  message: string;
}

export interface GitDiff {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked';
  diffContent?: string;
}

export interface DebugVariable {
  name: string;
  value: string;
  type: string;
}

export interface DebugFrame {
  name: string;
  line: number;
  file: string;
}

export interface DebuggerState {
  isActive: boolean;
  isPaused: boolean;
  currentFile: string | null;
  currentLine: number;
  breakpoints: Record<string, number[]>; // file path -> line numbers
  variables: DebugVariable[];
  watchList: string[];
  callStack: DebugFrame[];
  consoleLogs: string[];
}

export interface VSCodeSettings {
  theme: 'vs-dark' | 'light' | 'monokai' | 'solarized' | 'one-dark';
  fontSize: number;
  fontFamily: 'JetBrains Mono' | 'Fira Code' | 'Cascadia Code' | 'Hack' | 'Source Code Pro';
  fontLigatures: boolean;
  autoSave: 'off' | 'afterDelay' | 'onFocusChange';
  wordWrap: 'on' | 'off';
  minimap: boolean;
  lineNumbers: 'on' | 'off';
  sidebarWidth: number;
  bottomPanelHeight: number;
  showTouchHelpers: boolean;
  autoComplete: boolean;
  recentProjects: string[];
  activeProject: string | null;
  deviceMode?: 'phone' | 'desktop';
  uiScale?: number;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
}
