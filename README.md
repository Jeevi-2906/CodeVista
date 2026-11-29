# CodeVista – AI-Powered Code Review and Analysis Platform

> **"Write Better Code. Build Smarter. Powered by AI."**

CodeVista is a modern, full-stack AI-driven web application designed to help developers inspect, optimize, and secure their source code. Powered by Google Gemini and the Vercel AI SDK, CodeVista delivers real-time, streaming code reviews that pinpoint logical errors, identify performance bottlenecks, diagnose security vulnerabilities, and generate clean, idiomatic refactored code.

---

## 1. Project Overview

CodeVista operates as your personal AI senior software engineer. Developers can input source code across 9 supported languages (Python, JavaScript, TypeScript, Java, C, C++, SQL, HTML, CSS), customize analysis settings, and receive a structured, 7-part evaluation streamed progressively in real-time.

---

## 2. Problem Statement

Manual peer code reviews are time-consuming, prone to developer fatigue, and frequently miss subtle edge cases such as memory leaks, async race conditions, off-by-one errors, and SQL injection risks. Existing linters only catch static syntax errors without understanding business logic or algorithmic complexity.

**CodeVista solves this by providing:**
- Instant, non-blocking code evaluation with progressive token streaming.
- Contextual comprehension across multiple modern programming paradigms.
- Actionable, explainable code refactoring suggestions that developers can drop straight into production.
- Safe static analysis where user code is analyzed purely as untrusted data without execution on the server.

---

## 3. Key Features

- **Intelligent Bug Detection**: Detects unhandled exceptions, incorrect edge-case logic, null pointer dereferences, and async pitfalls.
- **Code Quality Analysis**: Evaluates readability, maintainability, cyclomatic complexity, and language-specific idioms.
- **Performance Optimization**: Pinpoints algorithmic bottlenecks (Big-O analysis), redundant computations, and resource allocation flaws.
- **Security Scanner**: Flags injection vulnerabilities (SQLi, XSS), unsafe memory operations (buffer overflows), and sensitive data exposures.
- **Improved Code Generator**: Delivers refactored, drop-in replacement snippets with line-by-line rationales.
- **Genuine Server-to-Client Streaming**: Progressive rendering as tokens arrive from Google Gemini.
- **Integrated Monaco Code Editor**: Full syntax highlighting, line numbers, indentation, and responsive design.
- **Built-in Sample Snippets**: One-click loading of realistic bug and performance test cases for all 9 supported languages.
- **Local Review History**: Browser `localStorage` persistence of past reviews with restoration, individual deletion, and clear-all capabilities.
- **Export & Clipboard Tools**: One-click copy for the entire review, isolated copy for improved code blocks, and `.txt` report downloads.
- **Dark/Light Theme**: Accessible system-aware theme toggle with smooth transitions.

---

## 4. Technology Stack

- **Frontend Framework**: Next.js 16 (React 19, App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Code Editor**: Monaco Editor (`@monaco-editor/react`)
- **AI Integration**: Vercel AI SDK (`ai`), `@ai-sdk/google`
- **LLM Provider**: Google Gemini API (`gemini-2.5-flash` / `gemini-1.5-flash`)
- **Markdown & Streaming**: `react-markdown`, `remark-gfm`
- **State & Theme**: `next-themes`
- **Deployment Target**: Vercel

---

## 5. Application Architecture & Folder Structure

```
CodeVista/
├── app/
│   ├── layout.tsx            # Root layout with ThemeProvider and fonts
│   ├── page.tsx              # Landing page (Hero, Features, How It Works, Footer)
│   ├── globals.css           # Tailwind v4 styling and dark mode variables
│   │
│   ├── reviewer/
│   │   └── page.tsx          # Dual-panel code reviewer workspace
│   │
│   └── api/
│       └── review/
│           └── route.ts      # Serverless route handler (Streaming Gemini API)
│
├── components/
│   ├── Navbar.tsx            # Responsive navigation bar with branding & theme toggle
│   ├── Hero.tsx              # Hero section with interactive preview mockup
│   ├── FeatureSection.tsx    # 6 core capability feature cards
│   ├── HowItWorks.tsx        # 3-step developer workflow
│   ├── Footer.tsx            # Footer with tech stack & disclaimers
│   ├── CodeEditor.tsx        # Monaco editor with dynamic SSR-safe loading
│   ├── LanguageSelector.tsx  # Supported language dropdown
│   ├── ReviewPanel.tsx       # Markdown renderer for 7 structured review sections
│   ├── LoadingState.tsx      # Multi-step animated progressive loader
│   ├── ErrorMessage.tsx      # Resilient error alerts with retry & configuration help
│   ├── HistoryPanel.tsx      # Slide-out drawer managing localStorage review history
│   ├── ThemeProvider.tsx     # Theme context wrapper
│   └── ThemeToggle.tsx       # Light / Dark mode toggle switch
│
├── lib/
│   ├── gemini.ts             # Server-side Gemini API client & stream generator
│   ├── prompts.ts            # System instructions and prompt templates
│   ├── validation.ts         # Input verification (size, whitespace, language)
│   ├── samples.ts            # 9 language sample snippets with intentional flaws
│   └── history.ts            # LocalStorage persistence utilities
│
├── scripts/
│   ├── test-validation.mjs   # Automated unit tests for validation rules
│   └── test-endpoint.mjs     # Automated HTTP tests against API route
│
├── .env.local.example        # Environment variable template
├── .gitignore                # Git exclusions ensuring credentials remain private
├── package.json              # Project scripts and dependencies
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Complete documentation
```

---

## 6. Installation & Local Setup

### Prerequisites
- Node.js `v20.x` or `v22.x`
- npm `v10+` or `v11+`
- A Google Gemini API Key (Get a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey))

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/codevista.git
cd codevista
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```

Open `.env.local` and paste your Google Gemini API key:
```env
GEMINI_API_KEY=AIzaSy...your_actual_key_here
```

*(Optional) You can also specify a model override if desired:*
```env
GEMINI_MODEL=gemini-2.5-flash
```

### Step 4: Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view CodeVista.

---

## 7. Testing & Quality Verification

CodeVista includes automated test scripts and strict linting:

### Run Validation Tests
```bash
node scripts/test-validation.mjs
```
*Validates empty inputs, whitespace rejection, character limit enforcement (15,000 max), and supported languages.*

### Run Endpoint HTTP Tests
```bash
# Ensure local dev server is running on port 3000
node scripts/test-endpoint.mjs
```
*Tests live HTTP 200 responses for pages, HTTP 400 validation failures, and HTTP 500 error boundaries.*

### Run Linting & Type Checks
```bash
npm run lint
npm run build
```

---

## 8. Backend API Reference

### `POST /api/review`
Processes source code and returns a progressive streaming text response.

**Request Headers:**
```http
Content-Type: application/json
```

**Request Body:**
```json
{
  "code": "def divide(a, b):\n    return a / b",
  "language": "python"
}
```

**Validation Constraints:**
- `code`: Non-empty string, maximum 15,000 characters.
- `language`: Must be one of `python`, `javascript`, `typescript`, `java`, `c`, `cpp`, `sql`, `html`, `css`.

**Success Response (200 OK):**
- Progressive text/event stream containing the 7-part structured review formatted in Markdown.

**Error Response (400 Bad Request):**
```json
{
  "error": "Source code cannot be empty or contain only whitespace."
}
```

**Error Response (500 Internal Server Error):**
```json
{
  "error": "GEMINI_API_KEY is missing on the server. Please add your Gemini API key to .env.local (locally) or Vercel Environment Variables."
}
```

---

## 9. Deployment to Vercel

CodeVista is optimized for deployment on Vercel:

1. Push your code to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of CodeVista platform"
   git branch -M main
   git remote add origin https://github.com/your-username/codevista.git
   git push -u origin main
   ```

2. Sign in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import your `codevista` repository.
4. In the **Environment Variables** section, add:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: *Your Gemini API Key from Google AI Studio*
5. Click **"Deploy"**.
6. Once deployed, Vercel will provide a public URL (e.g., `https://codevista-ai.vercel.app`).

---

## 10. Security & Ethical Considerations

- **Server-Side API Key**: The Gemini API key is accessed strictly on the server in Next.js Route Handlers and is never exposed to the client.
- **Untrusted Input**: User code is wrapped in safe prompt boundaries to prevent prompt injection via source code comments or strings.
- **Zero Execution**: CodeVista is a **pure static analyzer**. It never executes, compiles, or runs user-submitted code on the server, guaranteeing isolation.

---

## 11. Future Enhancements

- Multi-file code review (e.g., uploading a zip or analyzing an entire component folder).
- Direct GitHub Pull Request integration via GitHub App webhook.
- Custom organization review rules (e.g., enforcing company-specific style guides).
- Export to PDF with printable executive summaries.

---

## 12. License

MIT License. Designed and built with Next.js, Google Gemini, and Tailwind CSS.
