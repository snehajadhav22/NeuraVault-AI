from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Project, ProjectTask
from app.schemas import ProjectCreate, ProjectUpdate, ProjectOut, ProjectTaskCreate, ProjectTaskOut, ProjectLinkRequest
from app.auth import get_current_user
from app.crud import (
    create_project, update_project, get_project, get_user_projects, delete_project,
    create_project_task, toggle_task, delete_task, link_items_to_project
)
from app.routers.notes import format_note_response
from app.routers.documents import format_document_response

router = APIRouter(prefix="/api/projects", tags=["Project Management"])

def format_project_response(proj: Project) -> ProjectOut:
    if not proj:
        return None
    return ProjectOut(
        id=proj.id,
        user_id=proj.user_id,
        title=proj.title,
        description=proj.description,
        progress=proj.progress,
        created_at=proj.created_at,
        updated_at=proj.updated_at,
        tasks=[ProjectTaskOut.from_orm(t) for t in proj.tasks],
        notes=[format_note_response(n) for n in proj.notes],
        documents=[format_document_response(d) for d in proj.documents]
    )

@router.post("/", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_new_project(proj_in: ProjectCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = create_project(db, proj_in, current_user.id)
    return format_project_response(proj)

@router.get("/", response_model=List[ProjectOut])
def list_projects(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    projects = get_user_projects(db, current_user.id)
    return [format_project_response(p) for p in projects]

@router.get("/{project_id}", response_model=ProjectOut)
def read_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = get_project(db, project_id, current_user.id)
    if not proj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return format_project_response(proj)

@router.put("/{project_id}", response_model=ProjectOut)
def update_existing_project(project_id: int, proj_in: ProjectUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = update_project(db, project_id, proj_in, current_user.id)
    if not proj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return format_project_response(proj)

@router.delete("/{project_id}")
def delete_existing_project(project_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = delete_project(db, project_id, current_user.id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return {"message": "Project deleted successfully"}

# --- Task Management Inside Projects ---

@router.post("/{project_id}/tasks", response_model=ProjectTaskOut)
def add_task_to_project(project_id: int, task_in: ProjectTaskCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    proj = get_project(db, project_id, current_user.id)
    if not proj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    task = create_project_task(db, task_in, project_id)
    return ProjectTaskOut.from_orm(task)

@router.put("/tasks/{task_id}/toggle", response_model=ProjectTaskOut)
def toggle_project_task(task_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = toggle_task(db, task_id, current_user.id)
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found or access denied")
    return ProjectTaskOut.from_orm(task)

@router.delete("/tasks/{task_id}")
def delete_project_task(task_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = delete_task(db, task_id, current_user.id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found or access denied")
    return {"message": "Task deleted successfully"}

# --- Linking Notes/Documents to Projects ---

@router.post("/{project_id}/link")
def link_resources_to_project(project_id: int, req: ProjectLinkRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = link_items_to_project(
        db, 
        project_id, 
        current_user.id, 
        note_ids=req.note_ids, 
        document_ids=req.document_ids
    )
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return {"message": "Resources linked successfully"}
