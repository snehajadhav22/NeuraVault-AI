import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Note, Flashcard, Quiz
from app.schemas import NoteCreate, NoteUpdate, NoteOut, FlashcardOut, QuizOut
from app.auth import get_current_user
from app.crud import (
    create_note, update_note, get_note, get_user_notes, delete_note,
    create_flashcard, create_quiz_record
)
from app.services.gemini_service import (
    analyze_knowledge_content, generate_flashcards, generate_quiz
)
from app.services.vector_service import update_vector_index

router = APIRouter(prefix="/api/notes", tags=["Notes Vault"])

def format_note_response(note: Note) -> NoteOut:
    if not note:
        return None
    try:
        tags = json.loads(note.tags_json) if note.tags_json else []
    except Exception:
        tags = []
    return NoteOut(
        id=note.id,
        user_id=note.user_id,
        title=note.title,
        category=note.category,
        content=note.content,
        tags=tags,
        short_summary=note.short_summary or "",
        detailed_summary=note.detailed_summary or "",
        key_takeaways=note.key_takeaways or "",
        important_concepts=note.important_concepts or "",
        created_at=note.created_at,
        updated_at=note.updated_at
    )

def process_note_ai_async(note_id: int, user_id: int, db_session: Session):
    """
    Background worker task to trigger Gemini analysis and update vector index
    """
    db = db_session
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        return
        
    try:
        # 1. Run Gemini text analysis
        ai_data = analyze_knowledge_content(note.title, note.content)
        note.short_summary = ai_data["short_summary"]
        note.detailed_summary = ai_data["detailed_summary"]
        note.key_takeaways = ai_data["key_takeaways"]
        note.important_concepts = ai_data["important_concepts"]
        
        # If user did not supply tags, merge with auto-generated tags
        current_tags = json.loads(note.tags_json) if note.tags_json else []
        if not current_tags:
            note.tags_json = json.dumps(ai_data["tags"])
            
        db.commit()
        
        # 2. Update Vector Index for Semantic Search
        full_index_text = f"{note.title}\n{note.content}\nSummary: {note.short_summary}"
        update_vector_index(db, user_id, "note", note.id, note.title, full_index_text)
        
    except Exception as e:
        db.rollback()
        print(f"Error during note background AI indexing: {str(e)}")

@router.post("/", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_new_note(note_in: NoteCreate, background_tasks: BackgroundTasks, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = create_note(db, note_in, current_user.id)
    # Queue AI summarization and indexing in the background
    background_tasks.add_task(process_note_ai_async, note.id, current_user.id, db)
    return format_note_response(note)

@router.get("/", response_model=List[NoteOut])
def list_notes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    notes = get_user_notes(db, current_user.id)
    return [format_note_response(n) for n in notes]

@router.get("/{note_id}", response_model=NoteOut)
def read_note(note_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = get_note(db, note_id, current_user.id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    return format_note_response(note)

@router.put("/{note_id}", response_model=NoteOut)
def update_existing_note(note_id: int, note_in: NoteUpdate, background_tasks: BackgroundTasks, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = update_note(db, note_id, note_in, current_user.id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    # Queue AI updates
    background_tasks.add_task(process_note_ai_async, note.id, current_user.id, db)
    return format_note_response(note)

@router.delete("/{note_id}")
def delete_existing_note(note_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = delete_note(db, note_id, current_user.id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    return {"message": "Note deleted successfully"}

# --- AI Sub-Features (Flashcards & Quizzes) ---

@router.post("/{note_id}/flashcards", response_model=List[FlashcardOut])
def generate_note_flashcards(note_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = get_note(db, note_id, current_user.id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    cards_data = generate_flashcards(note.title, note.content)
    created_cards = []
    for card in cards_data:
        db_card = Flashcard(
            user_id=current_user.id,
            note_id=note.id,
            front=card.get("front", ""),
            back=card.get("back", "")
        )
        db.add(db_card)
        created_cards.append(db_card)
    db.commit()
    return created_cards

@router.post("/{note_id}/quiz", response_model=QuizOut)
def generate_note_quiz(note_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    note = get_note(db, note_id, current_user.id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
        
    quiz_questions = generate_quiz(note.title, note.content)
    db_quiz = create_quiz_record(db, current_user.id, f"Quiz: {note.title}", quiz_questions)
    
    # Return formatted quiz
    return QuizOut(
        id=db_quiz.id,
        user_id=db_quiz.user_id,
        title=db_quiz.title,
        score=db_quiz.score,
        total_questions=db_quiz.total_questions,
        questions=quiz_questions,
        created_at=db_quiz.created_at
    )
