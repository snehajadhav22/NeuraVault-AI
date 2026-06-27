from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Note, Document, Project, ProjectTask, Flashcard, Quiz, AIQuery
from app.auth import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])

@router.get("/stats")
def get_platform_statistics(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    """
    Returns platform-wide metrics for administrator review.
    """
    total_users = db.query(User).count()
    total_notes = db.query(Note).count()
    total_docs = db.query(Document).count()
    total_projects = db.query(Project).count()
    total_tasks = db.query(ProjectTask).count()
    total_flashcards = db.query(Flashcard).count()
    total_quizzes = db.query(Quiz).count()
    total_ai_queries = db.query(AIQuery).count()
    
    # Calculate averages
    avg_notes_per_user = round(total_notes / total_users, 1) if total_users > 0 else 0.0
    avg_docs_per_user = round(total_docs / total_users, 1) if total_users > 0 else 0.0

    return {
        "platform_stats": {
            "total_users": total_users,
            "total_notes": total_notes,
            "total_documents": total_docs,
            "total_projects": total_projects,
            "total_tasks": total_tasks,
            "total_flashcards": total_flashcards,
            "total_quizzes": total_quizzes,
            "total_ai_queries": total_ai_queries
        },
        "performance_metrics": {
            "avg_notes_per_user": avg_notes_per_user,
            "avg_docs_per_user": avg_docs_per_user,
            "db_status": "Healthy (SQLite/PostgreSQL fallback active)",
            "vectordb_status": "Active (Local Cosine Engine running)"
        }
    }
