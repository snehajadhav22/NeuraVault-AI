import os
import json
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Document, Flashcard, Quiz
from app.schemas import DocumentOut, FlashcardOut, QuizOut
from app.auth import get_current_user
from app.crud import (
    create_document, get_document, get_user_documents, delete_document,
    create_flashcard, create_quiz_record
)
from app.services.pdf_service import extract_text_from_pdf
from app.services.gemini_service import (
    analyze_knowledge_content, generate_flashcards, generate_quiz
)
from app.services.vector_service import update_vector_index
from app.config import settings

router = APIRouter(prefix="/api/documents", tags=["Documents Ingestion"])

def format_document_response(doc: Document) -> DocumentOut:
    if not doc:
        return None
    try:
        tags = json.loads(doc.tags_json) if doc.tags_json else []
    except Exception:
        tags = []
    return DocumentOut(
        id=doc.id,
        user_id=doc.user_id,
        title=doc.title,
        filename=doc.filename,
        file_path=doc.file_path,
        category=doc.category,
        extracted_text=doc.extracted_text or "",
        short_summary=doc.short_summary or "",
        detailed_summary=doc.detailed_summary or "",
        key_takeaways=doc.key_takeaways or "",
        important_concepts=doc.important_concepts or "",
        tags=tags,
        created_at=doc.created_at,
        updated_at=doc.updated_at
    )

def process_document_ai_async(doc_id: int, user_id: int, db_session: Session):
    """
    Background worker to extract text, run Gemini analysis, and index PDF chunks.
    """
    db = db_session
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        return
        
    try:
        # 1. Extract text from PDF
        text = extract_text_from_pdf(doc.file_path)
        doc.extracted_text = text
        db.commit()
        
        if text:
            # 2. Call Gemini text analysis
            ai_data = analyze_knowledge_content(doc.title, text[:4000])  # limit prompt text context to 4k chars
            doc.short_summary = ai_data["short_summary"]
            doc.detailed_summary = ai_data["detailed_summary"]
            doc.key_takeaways = ai_data["key_takeaways"]
            doc.important_concepts = ai_data["important_concepts"]
            doc.tags_json = json.dumps(ai_data["tags"])
            db.commit()
            
            # 3. Update Vector Index for Semantic Search
            full_index_text = f"{doc.title}\n{text}\nSummary: {doc.short_summary}"
            update_vector_index(db, user_id, "document", doc.id, doc.title, full_index_text)
            
    except Exception as e:
        db.rollback()
        print(f"Error processing uploaded PDF document: {str(e)}")

@router.post("/upload", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
def upload_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form("General"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported"
        )
        
    # Generate unique filename to avoid collision
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    # Save the file locally
    try:
        with open(file_path, "wb") as f:
            f.write(file.file.read())
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
        
    # Create DB entry
    doc = create_document(db, current_user.id, title, file.filename, file_path, category)
    
    # Process text extraction & AI in the background
    background_tasks.add_task(process_document_ai_async, doc.id, current_user.id, db)
    
    return format_document_response(doc)

@router.get("/", response_model=List[DocumentOut])
def list_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = get_user_documents(db, current_user.id)
    return [format_document_response(d) for d in docs]

@router.get("/{document_id}", response_model=DocumentOut)
def read_document(document_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = get_document(db, document_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return format_document_response(doc)

@router.delete("/{document_id}")
def delete_existing_document(document_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = get_document(db, document_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
        
    # Remove physical file if it exists
    if os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except Exception as e:
            print(f"Error removing file {doc.file_path}: {str(e)}")
            
    success = delete_document(db, document_id, current_user.id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return {"message": "Document deleted successfully"}

# --- AI Sub-Features (Flashcards & Quizzes from PDF) ---

@router.post("/{document_id}/flashcards", response_model=List[FlashcardOut])
def generate_document_flashcards(document_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = get_document(db, document_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    text_content = doc.extracted_text or doc.title
    cards_data = generate_flashcards(doc.title, text_content[:5000])  # limit context to 5000 characters
    created_cards = []
    for card in cards_data:
        db_card = Flashcard(
            user_id=current_user.id,
            document_id=doc.id,
            front=card.get("front", ""),
            back=card.get("back", "")
        )
        db.add(db_card)
        created_cards.append(db_card)
    db.commit()
    return created_cards

@router.post("/{document_id}/quiz", response_model=QuizOut)
def generate_document_quiz(document_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = get_document(db, document_id, current_user.id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    text_content = doc.extracted_text or doc.title
    quiz_questions = generate_quiz(doc.title, text_content[:5000])  # limit context
    db_quiz = create_quiz_record(db, current_user.id, f"Quiz: {doc.title}", quiz_questions)
    
    return QuizOut(
        id=db_quiz.id,
        user_id=db_quiz.user_id,
        title=db_quiz.title,
        score=db_quiz.score,
        total_questions=db_quiz.total_questions,
        questions=quiz_questions,
        created_at=db_quiz.created_at
    )
