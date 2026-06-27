# NeuraVault AI — Personal Second Brain & Knowledge Management SaaS

NeuraVault AI is a production-ready, startup-quality SaaS application designed to help professionals, students, developers, and researchers store, organize, search, and interact with their personal knowledge vault using Google Gemini AI.

The platform provides a unified dark-themed dashboard, Markdown-supported rich notes vault, PDF file ingestion with OCR text extraction, conversational memory assistant chat, smart lexical and semantic search, interactive force-directed knowledge graphs, quizzes, revision flashcards, and platform analytics.

---

## Technical Stack

### Backend
- **Framework**: Python FastAPI
- **Database**: PostgreSQL (Production) / SQLite (Local fallback out-of-the-box)
- **OR/M**: SQLAlchemy
- **Security**: JWT Authentication & Password Hashing (Bcrypt)
- **Vector Search**: Custom Local Cosine Similarity Engine (Numpy)
- **AI Integrations**: Google Gemini API (`google-generativeai` SDK)
- **PDF Extraction**: PyPDF Text OCR extraction

### Frontend
- **Framework**: React.js (Vite template)
- **Styling**: Tailwind CSS & Glassmorphism design system
- **Routing**: React Router v6
- **Network Client**: Axios API wrappers
- **Analytics Charts**: Recharts
- **Interactive Visualizations**: Custom Physics SVG Force-Directed Graph
- **Iconographies**: Lucide React Icons

---

## Folder Structure

```text
NeuraVault AI/
├── backend/
│   ├── app/
│   │   ├── routers/          # Modular API endpoints (auth, notes, chat, admin, etc.)
│   │   ├── services/         # Integrations (Gemini API, local vector similarity, PyPDF)
│   │   ├── config.py         # Pydantic environment configuration
│   │   ├── database.py       # Session managers & SQLite/Postgres connection pooling
│   │   ├── models.py         # SQLAlchemy schemas
│   │   ├── schemas.py        # Pydantic input/output serializers
│   │   ├── auth.py           # JWT helper utilities
│   │   └── crud.py           # Database transaction logics
│   ├── uploads/              # Local storage for physical PDF files
│   ├── .env                  # Port variables, database urls & Gemini API key
│   └── requirements.txt      # Python dependencies list
└── frontend/
    ├── src/
    │   ├── components/       # Reusable components (Navbar, RichTextEditor, Graph Visualizer)
    │   ├── context/          # Auth Context (sessions, tokens, registration)
    │   ├── pages/            # View workspaces (Dashboard, Vault, Ingestion, AI Chat, etc.)
    │   ├── utils/            # Axios API config
    │   ├── App.jsx           # Routing & Auth gates
    │   └── index.css         # Tailwind & glassmorphism theme globals
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── index.html
```

---

## Installation & Setup Guide

### 1. Prerequisites
- **Python**: 3.12+
- **Node.js**: v22+
- **Google Gemini API Key**: Get a key from Google AI Studio.

---

### 2. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install package dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure your environment variables:
   Open the `.env` file in the `backend/` directory and paste your **Google Gemini API Key**:
   ```ini
   GEMINI_API_KEY="AIzaSyYourGeminiAPIKeyHere"
   ```
5. Run the FastAPI server:
   ```bash
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   The backend API is now running at `http://127.0.0.1:8000`. You can inspect the interactive Swagger API docs at `http://127.0.0.1:8000/docs`.

---

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Boot the Vite React server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

---

## Core Features & AI Workflows

### 🧠 1. Automatic Ingestion & Indexing
When notes are saved or PDFs are uploaded, a background thread handles OCR extraction. It then asks Google Gemini to analyze the text and generate a brief summary, a detailed summary, key bullet points, important concepts, and auto-tags. Chunks of the text are then converted to vector embeddings using `text-embedding-004` and indexed in the local database.

### 💬 2. Conversational memory Assistant
Type queries like *"Summarize my React notes"* or *"What project ideas did I save last month?"*. NeuraVault AI performs semantic vector searches to fetch matching contexts, feeds them to Gemini, and delivers a conversational answer citing the exact note and document titles used.

### 🔗 3. Force-Directed SVG Knowledge Graph
Visualize relationships between notes, PDFs, and projects. Tapping nodes highlights detail inspections, and connections are drawn dynamically where notes are linked to projects, or where they share overlapping auto-tags.

### 📝 4. Interactive AI Quizzes & Flashcards
Turn lecture sheets or code drafts into interactive multiple-choice tests or 3D flipping flashcards with one-click AI generation. Quizzes display grading reviews and explanations.
