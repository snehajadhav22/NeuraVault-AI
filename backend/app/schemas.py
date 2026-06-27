from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Any
from datetime import datetime

# --- Token & Auth Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

# --- User Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    skills: Optional[str] = None
    interests: Optional[str] = None
    learning_goals: Optional[str] = None

class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    skills: str
    interests: str
    learning_goals: str
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Note Schemas ---
class NoteCreate(BaseModel):
    title: str
    category: Optional[str] = "General"
    content: str
    tags: Optional[List[str]] = []

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None

class NoteOut(BaseModel):
    id: int
    user_id: int
    title: str
    category: str
    content: str
    tags: List[str] = []  # Extracted from tags_json in router/crud
    short_summary: str
    detailed_summary: str
    key_takeaways: str
    important_concepts: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Document Schemas ---
class DocumentOut(BaseModel):
    id: int
    user_id: int
    title: str
    filename: str
    file_path: str
    category: str
    extracted_text: str
    short_summary: str
    detailed_summary: str
    key_takeaways: str
    important_concepts: str
    tags: List[str] = []  # Extracted from tags_json
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Task Schemas ---
class ProjectTaskCreate(BaseModel):
    title: str

class ProjectTaskOut(BaseModel):
    id: int
    project_id: int
    title: str
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Project Schemas ---
class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = ""

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    progress: Optional[int] = None

class ProjectOut(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    progress: int
    created_at: datetime
    updated_at: datetime
    tasks: List[ProjectTaskOut] = []
    notes: List[NoteOut] = []
    documents: List[DocumentOut] = []

    class Config:
        from_attributes = True

# --- Link Schemas ---
class ProjectLinkRequest(BaseModel):
    note_ids: Optional[List[int]] = None
    document_ids: Optional[List[int]] = None

# --- Flashcard Schemas ---
class FlashcardCreate(BaseModel):
    note_id: Optional[int] = None
    document_id: Optional[int] = None
    front: str
    back: str

class FlashcardOut(BaseModel):
    id: int
    user_id: int
    note_id: Optional[int] = None
    document_id: Optional[int] = None
    front: str
    back: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Quiz Schemas ---
class QuizCreate(BaseModel):
    note_id: Optional[int] = None
    document_id: Optional[int] = None
    title: str

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str

class QuizOut(BaseModel):
    id: int
    user_id: int
    title: str
    score: int
    total_questions: int
    questions: List[QuizQuestion] = []
    created_at: datetime

    class Config:
        from_attributes = True

class QuizSubmit(BaseModel):
    score: int

# --- AI & Chat Schemas ---
class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    sources: List[dict] = []  # Sources utilized for matching

class AIQueryOut(BaseModel):
    id: int
    user_id: int
    prompt: str
    response: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Search Schemas ---
class SearchResult(BaseModel):
    id: int
    type: str  # "note" or "document"
    title: str
    category: str
    snippet: str
    tags: List[str] = []
    created_at: datetime
    score: Optional[float] = None  # Similarity score for semantic search

# --- Analytics & Dashboard Schemas ---
class DashboardStats(BaseModel):
    total_notes: int
    total_pdfs: int
    total_projects: int
    ai_queries_used: int
    knowledge_growth_percent: float

class CategoryCount(BaseModel):
    category: str
    count: int

class ActivityPoint(BaseModel):
    date: str
    notes_count: int
    documents_count: int

class TagCount(BaseModel):
    tag: str
    count: int

class AnalyticsDashboard(BaseModel):
    stats: DashboardStats
    categories: List[CategoryCount]
    weekly_activity: List[ActivityPoint]
    top_tags: List[TagCount]
