# 🌴 Free Palm | AI Press-On Nail Art Generator & Studio

Free Palm is a high-fashion, production-ready, full-stack web application designed for on-demand custom press-on nail art creation. It is an fully functional clone inspired by the publicly observable designs of `keepclaw.ai` but completely reimagined, newly written, and rebranded as **Free Palm**.

The entire platform is usable immediately by any visitor—**completely free with no login walls, subscriptions, or paywalls**.

---

## 🎨 Visual Identity & Core Values

- **Quiet Luxury Aesthetic**: High-contrast, dark slate canvas featuring soft rose-gold, pearl, and holographic accents coupled with elegant typography (**Space Grotesk** paired with **Inter** and **JetBrains Mono**).
- **Zero Friction**: High-fidelity AI generative studio, custom fingernail builders, sizing assistants, and community curation showcase fully accessible with **no user authentication required**.
- **Accurate Real-Time Mockups**: Detailed 2D vector try-on simulation displaying shape alterations, dynamic patterns, finishes, and 3D embellishments.

---

## 🛠️ Tech Stack & Key Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, and Motion.
- **Backend**: Node.js, Express v4.
- **AI Integration**: Server-side Google Gemini SDK (`gemini-3.5-flash`) for on-demand prompt expansions, palette crafting, and step-by-step DIY instructions.
- **Persistence**: Lightweight persistent JSON-file database (`server-db.json`) on the backend with in-memory caching for zero-setup deployments.

---

## 📂 Project Structure

```text
/
├── server.ts                 # Full-stack server entry point (Express + Vite middleware)
├── server/
│   └── db.ts                 # Local persistent JSON-file DB manager (serves server-db.json)
├── src/
│   ├── main.tsx              # React mounting root
│   ├── App.tsx               # Primary dashboard controller and navigational tabs shell
│   ├── index.css             # Global CSS and Tailwind v4 theme configurations
│   ├── types.ts              # Global TypeScript models (NailDesign, SizingProfile, etc.)
│   ├── config/
│   │   └── branding.ts       # Central branding and customizable configurations
│   ├── data/
│   │   └── premadeDesigns.ts # Professional predesigned nail collections
│   └── components/
│       ├── NailPreviewCard.tsx  # Dynamic 2D Try-on hand simulator (CSS vectors + gems)
│       ├── NailStudio.tsx       # AI prompt studio and individual finger editor panel
│       ├── SizingGuide.tsx      # Standard presets table & calibrated MM customizer
│       └── RecipeModal.tsx      # Printable instructions and PDF exporter sheet
├── Dockerfile                # Production multi-stage Docker build config
├── docker-compose.yml        # Orchestration schema for local compose launch
├── start-dev.sh              # Local development bash bootstrapper
└── package.json              # Dependencies and compilation scripts
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
# Google Gemini API Key - Required for dynamic AI generation
GEMINI_API_KEY="your-google-gemini-api-key"

# App URL - Used for links and self-references
APP_URL="http://localhost:3000"
```

*Note: If `GEMINI_API_KEY` is not present, the app gracefully falls back to a smart, contextual palette mock generator to ensure zero frustration.*

---

## 🚦 Installation & Getting Started

### Local Development

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```
   *The full-stack server will launch at `http://localhost:3000` with hot-reloading for the client.*

3. **Build & Start Production Mode locally**:
   ```bash
   npm run build
   # Run the self-contained production bundle
   npm start
   ```

---

## 🐳 Docker Deployment

Provide robust Docker deployment support out of the box.

### Launch with Docker Compose
```bash
# Set your Gemini key or pass it on command line
export GEMINI_API_KEY="your-key-here"

# Build and boot the containers
docker-compose up --build
```
The application will be packaged inside a optimized Alpine container and hosted at `http://localhost:3000`.

---

## ⚙️ Customizing Brand and Content

To easily change branding (colours, site names, SEO values, sizing guidelines), edit the single centralized file: `/src/config/branding.ts`

```typescript
export const BRAND_CONFIG = {
  name: "Free Palm",
  tagline: "AI-Powered Custom Press-On Nail Studio",
  description: "Create, customize, and preview nail art designs...",
  logo: {
    text: "free palm",
    subtext: "AI STUDIO"
  },
  // Customize shapes, finishes, standard sizes, and vibes in this single file!
};
```

---

## 📡 Rest API Documentation

### `GET /api/nail-designs`
- **Description**: Returns all premade and user-saved designs.
- **Response**: `200 OK` (JSON array of `NailDesign[]`)

### `POST /api/nail-designs`
- **Description**: Saves a customized user set.
- **Request Body**: A complete `NailDesign` JSON object.
- **Response**: `201 Created`

### `POST /api/nail-designs/:id/like`
- **Description**: Increments upvote/likes on a set.
- **Response**: `200 OK` with updated design object.

### `POST /api/nail-designs/generate`
- **Description**: Submits prompts and preferences to Gemini AI (`gemini-3.5-flash`) for bespoke palette and recipe generation.
- **Request Body**:
  ```json
  {
    "prompt": "neon cyan electric circuit lines",
    "shape": "Almond",
    "length": "Medium",
    "finish": "Glossy Gel",
    "vibe": "Quartz & Marble"
  }
  ```
- **Response**: `200 OK` with a fully decorated custom `NailDesign` object.
