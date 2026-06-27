from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import ChatRequest, ChatResponse
from app.auth import get_current_user
from app.crud import log_ai_query
from app.services.vector_service import search_semantic
from app.services.gemini_service import generate_chat_response

router = APIRouter(prefix="/api/chat", tags=["AI Conversational Chat"])

@router.post("/", response_model=ChatResponse)
def chat_with_second_brain(
    req: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not req.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Chat message cannot be empty"
        )
        
    # 1. Fetch relevant vector contexts from Notes/PDFs
    matched_chunks = search_semantic(db, current_user.id, req.message, top_n=5)
    
    # 2. Structure context details for Gemini and source tracing
    contexts = []
    sources = []
    for c in matched_chunks:
        # Only include high-relevance items if they have an acceptable score, 
        # or include top items to attempt context matching.
        # Cosine similarity is typically 0.3+ for loose relevance in text-embedding-004.
        # We will use all top matches.
        contexts.append({
            "type": c.type,
            "title": c.title,
            "text_chunk": c.snippet
        })
        
        sources.append({
            "id": c.id,
            "type": c.type,
            "title": c.title,
            "category": c.category
        })
        
    # Remove duplicate sources from list
    unique_sources = []
    seen_sources = set()
    for s in sources:
        key = (s["type"], s["id"])
        if key not in seen_sources:
            unique_sources.append(s)
            seen_sources.add(key)

    # 3. Generate response using Gemini
    ai_answer = generate_chat_response(req.message, contexts)
    
    # 4. Log the query to the DB for user activity tracking
    log_ai_query(db, current_user.id, req.message, ai_answer)
    
    return ChatResponse(
        response=ai_answer,
        sources=unique_sources
    )
