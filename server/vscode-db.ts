import fs from "fs";
import path from "path";
import { VSCodeSettings, ExtensionItem } from "../src/types";

const DB_FILE = path.join(process.cwd(), "vscode-db.json");
const WORKSPACE_ROOT = path.join(process.cwd(), "workspaces");

// Ensure workspaces folder exists
if (!fs.existsSync(WORKSPACE_ROOT)) {
  fs.mkdirSync(WORKSPACE_ROOT, { recursive: true });
}

// Default settings
const DEFAULT_SETTINGS: VSCodeSettings = {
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
};

// Default Simulated Marketplace Extensions
const DEFAULT_EXTENSIONS: ExtensionItem[] = [
  {
    id: "ms-python",
    name: "python",
    displayName: "Python Intellisense",
    description: "Rich support for the Python language including linting and debugging.",
    version: "2026.1.0",
    publisher: "Microsoft",
    icon: "FileText",
    installed: true,
    enabled: true,
  },
  {
    id: "esbenp.prettier-vscode",
    name: "prettier",
    displayName: "Prettier - Code formatter",
    description: "Opinionated code formatter using Prettier.",
    version: "10.2.0",
    publisher: "Esben Petersen",
    icon: "Sliders",
    installed: true,
    enabled: true,
  },
  {
    id: "gemini.copilot",
    name: "copilot",
    displayName: "Gemini Copilot",
    description: "AI-powered code suggestions, explanations, and refactoring by Google Gemini.",
    version: "1.5.0",
    publisher: "Google",
    icon: "Cpu",
    installed: true,
    enabled: true,
  },
  {
    id: "dracula.theme",
    name: "dracula-theme",
    displayName: "Dracula Official",
    description: "A dark theme for many editors, shells, and more.",
    version: "2.24.0",
    publisher: "Dracula",
    icon: "Settings",
    installed: false,
    enabled: false,
  },
  {
    id: "github.copilot",
    name: "github-copilot",
    displayName: "GitHub Copilot",
    description: "Your AI pair programmer.",
    version: "1.250.0",
    publisher: "GitHub",
    icon: "Cpu",
    installed: false,
    enabled: false,
  },
  {
    id: "octref.vetur",
    name: "vetur",
    displayName: "Vetur Vue Tooling",
    description: "Vue tooling for VS Code.",
    version: "0.40.0",
    publisher: "Pine Wu",
    icon: "Layers",
    installed: false,
    enabled: false,
  },
];

interface VSCodeDBStructure {
  settings: VSCodeSettings;
  extensions: ExtensionItem[];
  recentProjects: string[];
}

function initDB(): VSCodeDBStructure {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData: VSCodeDBStructure = {
        settings: { ...DEFAULT_SETTINGS },
        extensions: [...DEFAULT_EXTENSIONS],
        recentProjects: [...DEFAULT_SETTINGS.recentProjects],
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
      return initialData;
    }
    const fileContent = fs.readFileSync(DB_FILE, "utf-8");
    const data = JSON.parse(fileContent) as VSCodeDBStructure;
    
    // Safety fallback properties
    if (!data.settings) data.settings = { ...DEFAULT_SETTINGS };
    if (!data.extensions) data.extensions = [...DEFAULT_EXTENSIONS];
    if (!data.recentProjects) data.recentProjects = [...DEFAULT_SETTINGS.recentProjects];

    return data;
  } catch (error) {
    console.error("Error initializing vscode-db.json, using fallback:", error);
    return {
      settings: { ...DEFAULT_SETTINGS },
      extensions: [...DEFAULT_EXTENSIONS],
      recentProjects: [...DEFAULT_SETTINGS.recentProjects],
    };
  }
}

let activeDB = initDB();

function saveToDisk() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(activeDB, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write VSCode DB file:", error);
  }
}

export function getVSCodeSettings(): VSCodeSettings {
  return activeDB.settings;
}

export function saveVSCodeSettings(settings: VSCodeSettings): VSCodeSettings {
  activeDB.settings = { ...activeDB.settings, ...settings };
  saveToDisk();
  return activeDB.settings;
}

export function getVSCodeExtensions(): ExtensionItem[] {
  return activeDB.extensions;
}

export function saveVSCodeExtensions(extensions: ExtensionItem[]): ExtensionItem[] {
  activeDB.extensions = extensions;
  saveToDisk();
  return activeDB.extensions;
}

export function addRecentProject(projectName: string) {
  if (!activeDB.recentProjects.includes(projectName)) {
    activeDB.recentProjects.unshift(projectName);
    if (activeDB.recentProjects.length > 8) {
      activeDB.recentProjects.pop();
    }
    activeDB.settings.recentProjects = activeDB.recentProjects;
    saveToDisk();
  }
}

// Generate some sample files and directories in workplaces so the editor loads with real content
export function populateSampleWorkspaces() {
  try {
    const defaultProjectDir = path.join(WORKSPACE_ROOT, "My Python Project");
    if (!fs.existsSync(defaultProjectDir)) {
      fs.mkdirSync(defaultProjectDir, { recursive: true });
      
      // Create calc.py
      fs.writeFileSync(
        path.join(defaultProjectDir, "calc.py"),
        `# Simple Python Calculator Demo
# You can run this file in the Integrated Terminal!

def add(x, y):
    return x + y

def subtract(x, y):
    return x - y

def multiply(x, y):
    return x * y

def divide(x, y):
    if y == 0:
        return "Error! Division by zero."
    return x / y

print("=" * 30)
print("   VS Code Mobile Python Demo")
print("=" * 30)
print("Adding 5 + 3:", add(5, 3))
print("Multiplying 4 * 7:", multiply(4, 7))
print("=" * 30)
`,
        "utf-8"
      );

      // Create main.js
      fs.writeFileSync(
        path.join(defaultProjectDir, "main.js"),
        `// Simple JavaScript File
const greet = (name) => {
  console.log(\`Hello, \${name}! Welcome to VS Code for Android.\`);
  console.log(\`Current Time: \${new Date().toLocaleTimeString()}\`);
};

greet("Developer");
`,
        "utf-8"
      );

      // Create index.html
      fs.writeFileSync(
        path.join(defaultProjectDir, "index.html"),
        `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hello World - VS Code Android</title>
    <style>
        body {
            font-family: system-ui, sans-serif;
            background-color: #121214;
            color: #ffffff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
        }
        h1 {
            color: #00f5ff;
        }
    </style>
</head>
<body>
    <h1>Hello, World!</h1>
    <p>This was edited using VS Code for Android.</p>
</body>
</html>
`,
        "utf-8"
      );

      // Create a secondary dummy project
      const ecommerceDir = path.join(WORKSPACE_ROOT, "E-Commerce App");
      fs.mkdirSync(ecommerceDir, { recursive: true });
      fs.writeFileSync(
        path.join(ecommerceDir, "package.json"),
        JSON.stringify({ name: "ecommerce-app", version: "1.0.0", dependencies: { express: "^4.18.2" } }, null, 2),
        "utf-8"
      );
      fs.mkdirSync(path.join(ecommerceDir, "src"), { recursive: true });
      fs.writeFileSync(
        path.join(ecommerceDir, "src", "server.js"),
        `const express = require('express');\nconst app = express();\nconst PORT = process.env.PORT || 8080;\n\napp.get('/', (req, res) => res.send('API running!'));\n\napp.listen(PORT, () => console.log(\`Server on port \${PORT}\`));`,
        "utf-8"
      );
    }
  } catch (error) {
    console.error("Error populating sample workspaces:", error);
  }
}
