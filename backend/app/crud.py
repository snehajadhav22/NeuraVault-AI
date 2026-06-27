import datetime
import json
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import User, Note, Document, Project, ProjectTask, Flashcard, Quiz, AIQuery, EmbeddingStore, project_notes, project_documents
from app.schemas import UserCreate, UserUpdate, NoteCreate, NoteUpdate, ProjectCreate, ProjectUpdate, ProjectTaskCreate, FlashcardCreate
from app.auth import get_password_hash
from app.services.vector_service import update_vector_index, remove_from_vector_index

# --- User CRUD ---
def get_user(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(func.lower(User.email) == email.lower()).first()

def create_user(db: Session, user: UserCreate):
    hashed_pw = get_password_hash(user.password)
    # Check if this is the first user; if so, make them admin
    users_count = db.query(User).count()
    is_admin = users_count == 0
    
    db_user = User(
        email=user.email,
        name=user.name,
        hashed_password=hashed_pw,
        is_admin=is_admin
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user_profile(db: Session, user_id: int, user_update: UserUpdate):
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    for key, value in user_update.dict(exclude_unset=True).items():
        setattr(db_user, key, value)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- Note CRUD ---
def create_note(db: Session, note_in: NoteCreate, user_id: int):
    tags = note_in.tags or []
    db_note = Note(
        user_id=user_id,
        title=note_in.title,
        category=note_in.category,
        content=note_in.content,
        tags_json=json.dumps(tags)
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

def update_note(db: Session, note_id: int, note_in: NoteUpdate, user_id: int):
    db_note = db.query(Note).filter(Note.id == note_id, Note.user_id == user_id).first()
    if not db_note:
        return None
        
    update_data = note_in.dict(exclude_unset=True)
    if "tags" in update_data:
        tags = update_data.pop("tags")
        db_note.tags_json = json.dumps(tags)
        
    for key, value in update_data.items():
        setattr(db_note, key, value)
        
    db_note.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(db_note)
    return db_note

def get_note(db: Session, note_id: int, user_id: int):
    return db.query(Note).filter(Note.id == note_id, Note.user_id == user_id).first()

def get_user_notes(db: Session, user_id: int):
    return db.query(Note).filter(Note.user_id == user_id).order_by(Note.updated_at.desc()).all()

def delete_note(db: Session, note_id: int, user_id: int):
    db_note = db.query(Note).filter(Note.id == note_id, Note.user_id == user_id).first()
    if db_note:
        # Remove from vector index
        remove_from_vector_index(db, user_id, "note", note_id)
        db.delete(db_note)
        db.commit()
        return True
    return False

# --- Document CRUD ---
def create_document(db: Session, user_id: int, title: str, filename: str, file_path: str, category: str = "General"):
    db_doc = Document(
        user_id=user_id,
        title=title,
        filename=filename,
        file_path=file_path,
        category=category,
        tags_json=json.dumps([])
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    return db_doc

def get_document(db: Session, document_id: int, user_id: int):
    return db.query(Document).filter(Document.id == document_id, Document.user_id == user_id).first()

def get_user_documents(db: Session, user_id: int):
    return db.query(Document).filter(Document.user_id == user_id).order_by(Document.created_at.desc()).all()

def delete_document(db: Session, document_id: int, user_id: int):
    db_doc = db.query(Document).filter(Document.id == document_id, Document.user_id == user_id).first()
    if db_doc:
        remove_from_vector_index(db, user_id, "document", document_id)
        db.delete(db_doc)
        db.commit()
        return True
    return False

# --- Project CRUD ---
def recalculate_project_progress(db: Session, project_id: int):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        return
    total_tasks = db.query(ProjectTask).filter(ProjectTask.project_id == project_id).count()
    if total_tasks == 0:
        project.progress = 0
    else:
        completed_tasks = db.query(ProjectTask).filter(
            ProjectTask.project_id == project_id, 
            ProjectTask.is_completed == True
        ).count()
        project.progress = int((completed_tasks / total_tasks) * 100)
    db.commit()

def create_project(db: Session, proj: ProjectCreate, user_id: int):
    db_proj = Project(
        user_id=user_id,
        title=proj.title,
        description=proj.description
    )
    db.add(db_proj)
    db.commit()
    db.refresh(db_proj)
    return db_proj

def update_project(db: Session, project_id: int, proj_in: ProjectUpdate, user_id: int):
    db_proj = db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()
    if not db_proj:
        return None
    for key, value in proj_in.dict(exclude_unset=True).items():
        setattr(db_proj, key, value)
    db_proj.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(db_proj)
    return db_proj

def get_project(db: Session, project_id: int, user_id: int):
    return db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()

def get_user_projects(db: Session, user_id: int):
    return db.query(Project).filter(Project.user_id == user_id).order_by(Project.updated_at.desc()).all()

def delete_project(db: Session, project_id: int, user_id: int):
    db_proj = db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()
    if db_proj:
        db.delete(db_proj)
        db.commit()
        return True
    return False

# --- Project Task CRUD ---
def create_project_task(db: Session, task_in: ProjectTaskCreate, project_id: int):
    db_task = ProjectTask(
        project_id=project_id,
        title=task_in.title
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    recalculate_project_progress(db, project_id)
    return db_task

def toggle_task(db: Session, task_id: int, user_id: int):
    task = db.query(ProjectTask).join(Project).filter(
        ProjectTask.id == task_id, 
        Project.user_id == user_id
    ).first()
    if not task:
        return None
    task.is_completed = not task.is_completed
    db.commit()
    db.refresh(task)
    recalculate_project_progress(db, task.project_id)
    return task

def delete_task(db: Session, task_id: int, user_id: int):
    task = db.query(ProjectTask).join(Project).filter(
        ProjectTask.id == task_id, 
        Project.user_id == user_id
    ).first()
    if task:
        project_id = task.project_id
        db.delete(task)
        db.commit()
        recalculate_project_progress(db, project_id)
        return True
    return False

# --- Link CRUD ---
def link_items_to_project(db: Session, project_id: int, user_id: int, note_ids: list = None, document_ids: list = None):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()
    if not project:
        return False
        
    if note_ids is not None:
        notes = db.query(Note).filter(Note.id.in_(note_ids), Note.user_id == user_id).all()
        project.notes = notes
        
    if document_ids is not None:
        docs = db.query(Document).filter(Document.id.in_(document_ids), Document.user_id == user_id).all()
        project.documents = docs
        
    db.commit()
    return True

# --- Flashcard CRUD ---
def create_flashcard(db: Session, card_in: FlashcardCreate, user_id: int):
    db_card = Flashcard(
        user_id=user_id,
        note_id=card_in.note_id,
        document_id=card_in.document_id,
        front=card_in.front,
        back=card_in.back
    )
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card

def get_user_flashcards(db: Session, user_id: int):
    return db.query(Flashcard).filter(Flashcard.user_id == user_id).order_by(Flashcard.created_at.desc()).all()

def delete_flashcard(db: Session, card_id: int, user_id: int):
    card = db.query(Flashcard).filter(Flashcard.id == card_id, Flashcard.user_id == user_id).first()
    if card:
        db.delete(card)
        db.commit()
        return True
    return False

# --- Quiz CRUD ---
def create_quiz_record(db: Session, user_id: int, title: str, questions: list):
    db_quiz = Quiz(
        user_id=user_id,
        title=title,
        score=0,
        total_questions=len(questions),
        questions_json=json.dumps(questions)
    )
    db.add(db_quiz)
    db.commit()
    db.refresh(db_quiz)
    return db_quiz

def get_user_quizzes(db: Session, user_id: int):
    return db.query(Quiz).filter(Quiz.user_id == user_id).order_by(Quiz.created_at.desc()).all()

def get_quiz(db: Session, quiz_id: int, user_id: int):
    return db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == user_id).first()

def submit_quiz_score(db: Session, quiz_id: int, score: int, user_id: int):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == user_id).first()
    if quiz:
        quiz.score = score
        db.commit()
        db.refresh(quiz)
        return quiz
    return None

# --- AIQuery CRUD ---
def log_ai_query(db: Session, user_id: int, prompt: str, response: str):
    db_query = AIQuery(
        user_id=user_id,
        prompt=prompt,
        response=response
    )
    db.add(db_query)
    db.commit()
    db.refresh(db_query)
    return db_query

def get_user_queries_count(db: Session, user_id: int) -> int:
    return db.query(AIQuery).filter(AIQuery.user_id == user_id).count()
