import json
import re
from typing import List, Dict, Optional
import google.generativeai as genai
from app.config import settings

# Initialize Gemini if key is provided
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

def get_embedding(text: str, is_query: bool = False) -> List[float]:
    """
    Generate embedding for a given text.
    If Gemini is not active, return a dummy embedding.
    """
    if not settings.GEMINI_API_KEY:
        # Return a mock 768-dimensional vector (filled with tiny random-like floats)
        # Using a deterministic hash of the text so same text gets same vector
        import hashlib
        h = hashlib.sha256(text.encode()).digest()
        vector = []
        for i in range(768):
            val = (h[i % 32] + i) / 300.0
            vector.append(val)
        return vector

    try:
        task_type = "retrieval_query" if is_query else "retrieval_document"
        result = genai.embed_content(
            model="models/text-embedding-004",
            content=text,
            task_type=task_type
        )
        return result['embedding']
    except Exception as e:
        print(f"Error calling Gemini Embedding API: {str(e)}")
        # Fallback dummy embedding
        return [0.1] * 768

def analyze_knowledge_content(title: str, content: str) -> dict:
    """
    Analyze notes or document content to produce:
    - short_summary
    - detailed_summary
    - key_takeaways (bullet points joined by newline)
    - important_concepts (formatted list of concepts)
    - tags (list of strings)
    """
    # Fallback/mock generator if no API key
    if not settings.GEMINI_API_KEY:
        words = content.split()
        short_text = " ".join(words[:25]) + "..." if len(words) > 25 else content
        return {
            "short_summary": f"Mock summary of '{title}': {short_text}",
            "detailed_summary": f"This is a detailed mock analysis of '{title}'. Since no GEMINI_API_KEY was provided in the .env file, the system is falling back to this placeholder layout. Full Content: {content}",
            "key_takeaways": f"- Takeaway 1: Review notes on {title}\n- Takeaway 2: Knowledge management structure works offline\n- Takeaway 3: Configure GEMINI_API_KEY to unlock actual summaries",
            "important_concepts": f"- {title}: Represents core theme\n- Second Brain: Personal organization\n- Setup: Configured without API credentials",
            "tags": [title.split()[0].lower() if title else "general", "vault", "draft"]
        }

    prompt = f"""
    Analyze the following document or note.
    Title: {title}
    Content:
    {content}

    You must output a raw JSON object (with no markdown code block backticks) containing the following fields:
    - "short_summary": A one-sentence summary of the content.
    - "detailed_summary": A detailed paragraph summarizing the content.
    - "key_takeaways": A bulleted list (using '-' characters and newlines) of key takeaways.
    - "important_concepts": A bulleted list (using '-' and newlines) of important concepts and their descriptions.
    - "tags": An array of 3-6 relevant lowercase tag names (strings).

    Ensure it is valid JSON.
    """
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean potential markdown JSON formatting
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        data = json.loads(text)
        # Ensure correct keys exist
        return {
            "short_summary": data.get("short_summary", ""),
            "detailed_summary": data.get("detailed_summary", ""),
            "key_takeaways": data.get("key_takeaways", ""),
            "important_concepts": data.get("important_concepts", ""),
            "tags": data.get("tags", [])
        }
    except Exception as e:
        print(f"Error during Gemini Analysis: {str(e)}")
        # Simple extraction backup
        return {
            "short_summary": f"Summary of {title}",
            "detailed_summary": content[:200] + "...",
            "key_takeaways": "- Main concept discussed",
            "important_concepts": f"- {title}: Primary topic",
            "tags": ["general", "imported"]
        }

def generate_chat_response(query: str, contexts: List[dict]) -> str:
    """
    Generate conversational answer using provided document fragments as context.
    """
    if not settings.GEMINI_API_KEY:
        context_str = "\n".join([f"[{c['type'].upper()}]: {c['title']} - {c['text_chunk'][:150]}..." for c in contexts])
        return f"Mock AI Response:\n\nBased on your database context:\n{context_str}\n\n(Note: To receive actual AI answers, please configure GEMINI_API_KEY in the backend .env file.)"

    context_prompt = ""
    for idx, c in enumerate(contexts):
        context_prompt += f"Context {idx+1} ({c['type']}: {c['title']}):\n{c['text_chunk']}\n\n"

    prompt = f"""
    You are NeuraVault AI, an intelligent Personal Knowledge Assistant.
    Answer the user's question using only the provided context. If the answer cannot be found in the context, politely say that you don't have that information in your database and answer based on general knowledge if possible, clearly indicating so.

    CONTEXT PROVIDED:
    {context_prompt}

    USER QUERY: {query}

    Answer clearly and concisely. Reference the sources by name where relevant.
    """
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Sorry, I encountered an error talking to Gemini API: {str(e)}"

def generate_flashcards(title: str, content: str) -> List[dict]:
    """
    Generate a list of flashcards (front/back) from note content.
    """
    if not settings.GEMINI_API_KEY:
        # Mock flashcards
        return [
            {"front": f"What is the main topic of {title}?", "back": f"The main topic is detailed in the content: {content[:50]}..."},
            {"front": f"Explain a key term in {title}.", "back": "Define and explain terms using flashcards for better memory retrieval!"}
        ]

    prompt = f"""
    Generate 3-5 high-quality revision flashcards from this text:
    Title: {title}
    Content: {content}

    You must output a raw JSON array of objects (no markdown blocks), where each object has:
    - "front": The question or prompt (string)
    - "back": The answer or definition (string)

    Example format:
    [
      {{"front": "Question 1", "back": "Answer 1"}},
      {{"front": "Question 2", "back": "Answer 2"}}
    ]
    """
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        return json.loads(text)
    except Exception as e:
        print(f"Error generating flashcards: {str(e)}")
        return [
            {"front": f"Core idea of {title}", "back": f"Refer to the note content: {content[:100]}..."}
        ]

def generate_quiz(title: str, content: str) -> List[dict]:
    """
    Generate multiple choice quiz questions.
    Each object contains:
    - question (string)
    - options (list of 4 strings)
    - correct_answer (string matching one of the options)
    - explanation (string)
    """
    if not settings.GEMINI_API_KEY:
        # Mock quiz
        return [
            {
                "question": f"What is NeuraVault AI used for?",
                "options": [
                    "Building a personal Second Brain",
                    "Playing video games",
                    "Ordering food online",
                    "Streaming movies"
                ],
                "correct_answer": "Building a personal Second Brain",
                "explanation": "NeuraVault AI is an AI-powered Personal Knowledge Management System and Second Brain."
            },
            {
                "question": f"What is the primary topic of the note titled '{title}'?",
                "options": [
                    "A specific personal knowledge item",
                    "Cooking recipes",
                    "Global financial markets",
                    "Space exploration"
                ],
                "correct_answer": "A specific personal knowledge item",
                "explanation": f"The quiz was generated directly from the content of your note: '{title}'."
            }
        ]

    prompt = f"""
    Generate a multiple-choice quiz of 3-5 questions based on the following text:
    Title: {title}
    Content: {content}

    You must output a raw JSON array of objects (no markdown blocks). Each object must have these exact keys:
    - "question": The question string
    - "options": An array of 4 options (strings)
    - "correct_answer": The correct option (string, must exactly match one of the options in the array)
    - "explanation": A detailed explanation of why the answer is correct

    Ensure it is valid JSON.
    """
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        return json.loads(text)
    except Exception as e:
        print(f"Error generating quiz: {str(e)}")
        return [
            {
                "question": f"What does '{title}' describe?",
                "options": [
                    "The saved content",
                    "An unrelated topic",
                    "Standard templates",
                    "General definitions"
                ],
                "correct_answer": "The saved content",
                "explanation": "The quiz generator is powered by Gemini to extract context from your documents."
            }
        ]
