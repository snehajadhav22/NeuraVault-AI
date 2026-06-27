import json
import numpy as np
from typing import List, Dict, Tuple
from sqlalchemy.orm import Session
from app.models import EmbeddingStore, Note, Document
from app.services.gemini_service import get_embedding

def chunk_text(text: str, chunk_size: int = 800, overlap: int = 150) -> List[str]:
    """
    Split text into chunks of chunk_size characters with a given overlap.
    """
    if not text:
        return []
    
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        # If we reached the end of the text, break
        if end >= len(text):
            break
        start += (chunk_size - overlap)
        
    return chunks

def update_vector_index(db: Session, user_id: int, content_type: str, content_id: int, title: str, text: str):
    """
    Chunks the text, computes embeddings for each chunk, and stores them in the DB.
    First deletes existing chunks for the same item.
    """
    # Delete old embeddings
    db.query(EmbeddingStore).filter(
        EmbeddingStore.user_id == user_id,
        EmbeddingStore.content_type == content_type,
        EmbeddingStore.content_id == content_id
    ).delete()
    db.commit()

    if not text:
        return

    # Add title context to each chunk to help queries match metadata
    chunks = chunk_text(text)
    for chunk in chunks:
        context_text = f"Title: {title}\nContent: {chunk}"
        vector = get_embedding(context_text, is_query=False)
        
        db_embedding = EmbeddingStore(
            user_id=user_id,
            content_type=content_type,
            content_id=content_id,
            text_chunk=chunk,
            embedding_json=json.dumps(vector)
        )
        db.add(db_embedding)
    
    db.commit()

def remove_from_vector_index(db: Session, user_id: int, content_type: str, content_id: int):
    """
    Remove embeddings for deleted items.
    """
    db.query(EmbeddingStore).filter(
        EmbeddingStore.user_id == user_id,
        EmbeddingStore.content_type == content_type,
        EmbeddingStore.content_id == content_id
    ).delete()
    db.commit()

def search_semantic(db: Session, user_id: int, query: str, top_n: int = 5) -> List[dict]:
    """
    Perform semantic search using cosine similarity.
    Returns list of matched chunks with their note/document information.
    """
    query_vector = np.array(get_embedding(query, is_query=True))
    
    # Retrieve all embeddings for this user
    stored_embeddings = db.query(EmbeddingStore).filter(EmbeddingStore.user_id == user_id).all()
    if not stored_embeddings:
        return []
        
    results = []
    for item in stored_embeddings:
        # Load vector
        vector = np.array(json.loads(item.embedding_json))
        
        # Calculate cosine similarity
        dot_product = np.dot(query_vector, vector)
        norm_q = np.linalg.norm(query_vector)
        norm_v = np.linalg.norm(vector)
        
        similarity = float(dot_product / (norm_q * norm_v)) if (norm_q > 0 and norm_v > 0) else 0.0
        
        # Get source metadata
        title = "Untitled"
        category = "General"
        tags = []
        
        if item.content_type == "note":
            note = db.query(Note).filter(Note.id == item.content_id).first()
            if note:
                title = note.title
                category = note.category
                tags = json.loads(note.tags_json)
        elif item.content_type == "document":
            doc = db.query(Document).filter(Document.id == item.content_id).first()
            if doc:
                title = doc.title
                category = doc.category
                tags = json.loads(doc.tags_json)
                
        results.append({
            "id": item.content_id,
            "type": item.content_type,
            "title": title,
            "category": category,
            "snippet": item.text_chunk,
            "tags": tags,
            "score": similarity
        })
        
    # Sort by similarity score descending
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:top_n]
