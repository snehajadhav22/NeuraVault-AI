import json
import datetime
from typing import List, Dict
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import User, Note, Document, Project, AIQuery
from app.schemas import AnalyticsDashboard, DashboardStats, CategoryCount, ActivityPoint, TagCount
from app.auth import get_current_user
from app.crud import get_user_queries_count

router = APIRouter(prefix="/api/analytics", tags=["Dashboard & Insights"])

@router.get("/", response_model=AnalyticsDashboard)
def get_user_analytics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user_id = current_user.id
    
    # 1. Total counts
    notes_count = db.query(Note).filter(Note.user_id == user_id).count()
    docs_count = db.query(Document).filter(Document.user_id == user_id).count()
    proj_count = db.query(Project).filter(Project.user_id == user_id).count()
    queries_count = get_user_queries_count(db, user_id)
    
    # Knowledge growth calculation (percentage growth in notes/documents compared to prior week)
    one_week_ago = datetime.datetime.utcnow() - datetime.timedelta(days=7)
    recent_notes = db.query(Note).filter(Note.user_id == user_id, Note.created_at >= one_week_ago).count()
    recent_docs = db.query(Document).filter(Document.user_id == user_id, Document.created_at >= one_week_ago).count()
    
    total_existing = (notes_count + docs_count) - (recent_notes + recent_docs)
    if total_existing == 0:
        # If everything is new, growth is 100% (or 0 if no items at all)
        growth_percent = 100.0 if (notes_count + docs_count) > 0 else 0.0
    else:
        growth_percent = round(((recent_notes + recent_docs) / total_existing) * 100, 1)

    stats = DashboardStats(
        total_notes=notes_count,
        total_pdfs=docs_count,
        total_projects=proj_count,
        ai_queries_used=queries_count,
        knowledge_growth_percent=growth_percent
    )

    # 2. Categories Grouping
    category_map = {}
    
    # Group notes by category
    note_cats = db.query(Note.category, func.count(Note.id)).filter(Note.user_id == user_id).group_by(Note.category).all()
    for cat, count in note_cats:
        cat_name = cat or "General"
        category_map[cat_name] = category_map.get(cat_name, 0) + count
        
    # Group documents by category
    doc_cats = db.query(Document.category, func.count(Document.id)).filter(Document.user_id == user_id).group_by(Document.category).all()
    for cat, count in doc_cats:
        cat_name = cat or "General"
        category_map[cat_name] = category_map.get(cat_name, 0) + count

    categories = [CategoryCount(category=k, count=v) for k, v in category_map.items()]
    # Sort categories by count descending
    categories.sort(key=lambda x: x.count, reverse=True)

    # 3. Weekly activity (last 7 days counts)
    weekly_activity = []
    today = datetime.datetime.utcnow().date()
    
    for i in range(6, -1, -1):
        date_day = today - datetime.timedelta(days=i)
        date_str = date_day.strftime("%b %d")
        
        # Start and end of day
        start_dt = datetime.datetime.combine(date_day, datetime.time.min)
        end_dt = datetime.datetime.combine(date_day, datetime.time.max)
        
        notes_created = db.query(Note).filter(
            Note.user_id == user_id,
            Note.created_at >= start_dt,
            Note.created_at <= end_dt
        ).count()
        
        docs_created = db.query(Document).filter(
            Document.user_id == user_id,
            Document.created_at >= start_dt,
            Document.created_at <= end_dt
        ).count()
        
        weekly_activity.append(ActivityPoint(
            date=date_str,
            notes_count=notes_created,
            documents_count=docs_created
        ))

    # 4. Frequently used tags
    tag_counts = {}
    
    # Count tags from notes
    notes = db.query(Note.tags_json).filter(Note.user_id == user_id).all()
    for (tags_str,) in notes:
        if tags_str:
            try:
                tags = json.loads(tags_str)
                for t in tags:
                    tag_counts[t] = tag_counts.get(t, 0) + 1
            except Exception:
                pass
                
    # Count tags from documents
    docs = db.query(Document.tags_json).filter(Document.user_id == user_id).all()
    for (tags_str,) in docs:
        if tags_str:
            try:
                tags = json.loads(tags_str)
                for t in tags:
                    tag_counts[t] = tag_counts.get(t, 0) + 1
            except Exception:
                pass
                
    top_tags = [TagCount(tag=k, count=v) for k, v in tag_counts.items()]
    top_tags.sort(key=lambda x: x.count, reverse=True)
    
    # Return top 10 tags
    top_tags = top_tags[:10]

    return AnalyticsDashboard(
        stats=stats,
        categories=categories,
        weekly_activity=weekly_activity,
        top_tags=top_tags
    )
