# 🧠 NeuraVault AI

### AI-Powered Second Brain & Personal Knowledge Management Platform

NeuraVault AI is a modern AI-powered knowledge management platform that helps users capture, organize, search, and interact with their personal knowledge.

The platform combines intelligent note-taking, PDF analysis, semantic search, AI-powered conversations, flashcards, quizzes, knowledge graphs, and analytics into a unified workspace.

Designed for students, developers, researchers, and professionals, NeuraVault AI transforms scattered information into a searchable and intelligent knowledge ecosystem.

---

## ✨ Features

### 📝 Smart Knowledge Vault

* Create and organize notes
* Rich text editing support
* Categories and tags
* Project-based organization
* Auto-generated metadata

### 📄 PDF Intelligence

* Upload PDF documents
* Automatic text extraction
* AI-generated summaries
* Key concept extraction
* Smart keyword generation

### 🔍 Semantic Search

* Search notes and documents
* AI-powered contextual retrieval
* Tag-based filtering
* Fast knowledge discovery

### 💬 AI Knowledge Assistant

Ask questions like:

* "Summarize my React notes"
* "Show my Machine Learning projects"
* "What interview preparation notes do I have?"
* "Find all notes related to FastAPI"

The AI searches your knowledge base and provides contextual answers.

### 🧠 Knowledge Graph Visualization

* Interactive graph relationships
* Linked notes and documents
* Visual exploration of knowledge
* Dynamic connections based on tags and topics

### 🎓 AI Flashcards

* Automatic flashcard generation
* Revision-friendly learning
* Interactive card system
* Exam preparation support

### 📝 AI Quiz Generator

* Generate quizzes from notes
* Multiple-choice questions
* Instant grading
* Explanations and feedback

### 📊 Analytics Dashboard

Track:

* Total Notes
* Total Documents
* Total Projects
* Knowledge Growth
* Learning Trends
* Most Studied Topics

### 🔒 Secure Authentication

* JWT Authentication
* Password Hashing
* Protected Routes
* Secure User Sessions

---

## 🏗️ Architecture

```text
Frontend (React + Tailwind CSS)
            ↓
      FastAPI Backend
            ↓
    PostgreSQL Database
            ↓
      Gemini AI Engine
            ↓
      Semantic Search
```

---

## 🛠️ Technology Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router
* Axios
* Recharts
* Lucide React

### Backend

* FastAPI
* Python
* SQLAlchemy
* Pydantic
* JWT Authentication
* Bcrypt

### Database

* PostgreSQL
* SQLite (Development)

### AI & Search

* Google Gemini API
* Vector Embeddings
* Semantic Search
* AI Summarization

### File Processing

* PyPDF
* Document Parsing
* Text Extraction

---

## 📂 Project Structure

```text
NeuraVault-AI/
│
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── auth/
│   │   ├── config/
│   │   └── database/
│   │
│   ├── uploads/
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### Backend Setup

Clone the repository:

```bash
git clone https://github.com/yourusername/NeuraVault-AI.git
cd NeuraVault-AI/backend
```

Create virtual environment:

```bash
python -m venv venv
```

Activate environment:

Windows:

```bash
.\venv\Scripts\activate
```

Linux/Mac:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `.env`

```env
DATABASE_URL=sqlite:///./neuravault.db
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Run backend:

```bash
uvicorn app.main:app --reload
```

Backend URL:

```text
http://localhost:8000
```

API Documentation:

```text
http://localhost:8000/docs
```

---

### Frontend Setup

Navigate to frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run application:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🎯 Use Cases

### Students

* Store study notes
* Generate flashcards
* Create quizzes
* Organize learning material

### Developers

* Save code snippets
* Store project documentation
* Build a personal knowledge base

### Researchers

* Upload research papers
* Generate summaries
* Connect related topics
* Discover insights

### Professionals

* Manage meeting notes
* Organize documents
* Retrieve information instantly

---

## 📈 Highlights

* Full Stack SaaS Application
* JWT Authentication
* AI-Powered Search
* Semantic Retrieval
* PDF Intelligence
* Knowledge Graph Visualization
* AI Chat Assistant
* Flashcard Generator
* Quiz Generator
* Analytics Dashboard
* Responsive Design
* Production-Ready Architecture

---

## 🔮 Future Enhancements

* Voice-Based AI Assistant
* Mobile Application
* Multi-User Collaboration
* Cloud File Storage
* Team Workspaces
* AI Writing Assistant
* Calendar Integration
* Email Integration
* Advanced RAG Pipelines
* Real-Time Collaboration

---

## 👩‍💻 Author

**Sneha Jadhav**

Built with React, FastAPI, PostgreSQL, and Gemini AI.
