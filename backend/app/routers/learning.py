import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Flashcard, Quiz
from app.schemas import FlashcardOut, QuizOut, QuizSubmit
from app.auth import get_current_user
from app.crud import get_user_flashcards, delete_flashcard, get_user_quizzes, get_quiz, submit_quiz_score

router = APIRouter(prefix="/api/learning", tags=["Learning & Revision Tools"])

@router.get("/flashcards", response_model=List[FlashcardOut])
def read_flashcards(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_user_flashcards(db, current_user.id)

@router.delete("/flashcards/{card_id}")
def delete_user_flashcard(card_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = delete_flashcard(db, card_id, current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    return {"message": "Flashcard deleted successfully"}

@router.get("/quizzes", response_model=List[QuizOut])
def read_quizzes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db_quizzes = get_user_quizzes(db, current_user.id)
    formatted = []
    for q in db_quizzes:
        try:
            questions = json.loads(q.questions_json)
        except Exception:
            questions = []
        formatted.append(QuizOut(
            id=q.id,
            user_id=q.user_id,
            title=q.title,
            score=q.score,
            total_questions=q.total_questions,
            questions=questions,
            created_at=q.created_at
        ))
    return formatted

@router.get("/quizzes/{quiz_id}", response_model=QuizOut)
def read_quiz(quiz_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    q = get_quiz(db, quiz_id, current_user.id)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz not found")
    try:
        questions = json.loads(q.questions_json)
    except Exception:
        questions = []
    return QuizOut(
        id=q.id,
        user_id=q.user_id,
        title=q.title,
        score=q.score,
        total_questions=q.total_questions,
        questions=questions,
        created_at=q.created_at
    )

@router.put("/quizzes/{quiz_id}/submit", response_model=QuizOut)
def submit_quiz(quiz_id: int, submission: QuizSubmit, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    q = submit_quiz_score(db, quiz_id, submission.score, current_user.id)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz not found")
    try:
        questions = json.loads(q.questions_json)
    except Exception:
        questions = []
    return QuizOut(
        id=q.id,
        user_id=q.user_id,
        title=q.title,
        score=q.score,
        total_questions=q.total_questions,
        questions=questions,
        created_at=q.created_at
    )
