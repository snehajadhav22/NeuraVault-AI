import json
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Note, Document
from app.schemas import SearchResult
from app.auth import get_current_user
from app.services.vector_service import search_semantic

router = APIRouter(prefix="/api/search", tags=["Global Smart Search"])

@router.get("/", response_model=List[SearchResult])
def search_knowledge(
    q: str = Query(..., description="Search query string"),
    type: str = Query("all", description="Search type: lexical, semantic, or all"),
    category: Optional[str] = Query(None, description="Filter by category"),
    tag: Optional[str] = Query(None, description="Filter by tag"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    results = []
    
    # 1. Lexical search (LIKE query)
    lexical_results = []
    if type in ("lexical", "all"):
        search_pattern = f"%{q}%"
        # Search notes
        notes = db.query(Note).filter(
            Note.user_id == current_user.id,
            (Note.title.like(search_pattern) | Note.content.like(search_pattern) | Note.category.like(search_pattern))
        ).all()
        
        for note in notes:
            tags = json.loads(note.tags_json) if note.tags_json else []
            lexical_results.append(SearchResult(
                id=note.id,
                type="note",
                title=note.title,
                category=note.category,
                snippet=note.content[:200] + ("..." if len(note.content) > 200 else ""),
                tags=tags,
                created_at=note.created_at,
                score=1.0  # Default full match score for keyword matches
            ))
            
        # Search documents
        docs = db.query(Document).filter(
            Document.user_id == current_user.id,
            (Document.title.like(search_pattern) | Document.extracted_text.like(search_pattern) | Document.category.like(search_pattern))
        ).all()
        
        for doc in docs:
            tags = json.loads(doc.tags_json) if doc.tags_json else []
            lexical_results.append(SearchResult(
                id=doc.id,
                type="document",
                title=doc.title,
                category=doc.category,
                snippet=doc.extracted_text[:200] + ("..." if len(doc.extracted_text) > 200 else ""),
                tags=tags,
                created_at=doc.created_at,
                score=1.0
            ))
            
    # 2. Semantic search (using embeddings)
    semantic_results = []
    if type in ("semantic", "all"):
        raw_semantic = search_semantic(db, current_user.id, q, top_n=10)
        for r in raw_semantic:
            # Map raw cosine search results
            semantic_results.append(SearchResult(
                id=r["id"],
                type=r["type"],
                title=r["title"],
                category=r["category"],
                snippet=r["snippet"],
                tags=r["tags"],
                created_at=r["created_at"] if "created_at" in r else db.query(Note if r["type"]=="note" else Document).filter_by(id=r["id"]).first().created_at,
                score=r["score"]
            ))

    # Combine results
    if type == "lexical":
        results = lexical_results
    elif type == "semantic":
        results = semantic_results
    else:
        # For 'all', merge them. Prioritize semantic, but merge duplicate IDs.
        seen = set()
        # Add semantic matches first since they are sorted by relevance
        for r in semantic_results:
            key = (r.type, r.id)
            if key not in seen:
                results.append(r)
                seen.add(key)
        # Add lexical matches if not already present
        for r in lexical_results:
            key = (r.type, r.id)
            if key not in seen:
                results.append(r)
                seen.add(key)

    # 3. Apply Filters
    filtered_results = []
    for r in results:
        # Category filter
        if category and r.category.lower() != category.lower():
            continue
        # Tag filter
        if tag and not any(t.lower() == tag.lower() for t in r.tags):
            continue
        filtered_results.append(r)
        
    # Sort final list by score (or creation date if scores are equal)
    filtered_results.sort(key=lambda x: (x.score or 0.0, x.created_at), reverse=True)
    
    return filtered_results
