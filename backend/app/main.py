from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
from app.routers import auth, notes, documents, projects, search, chat, analytics, profile, admin, learning

# Initialize database tables
try:
    Base.metadata.create_all(bind=engine)
    print("Database tables initialized successfully.")
except Exception as e:
    print(f"Error initializing database tables: {str(e)}")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered Second Brain & Personal Knowledge Management SaaS",
    version="1.0.0"
)

# Configure CORS Middleware
# Allows React frontend (usually running on localhost:5173 or localhost:3000) to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/")
def read_root():
    return {
        "status": "Online",
        "service": "NeuraVault AI Backend API",
        "documentation": "/docs"
    }

# Register Routers
app.include_router(auth.router)
app.include_router(notes.router)
app.include_router(documents.router)
app.include_router(projects.router)
app.include_router(search.router)
app.include_router(chat.router)
app.include_router(analytics.router)
app.include_router(profile.router)
app.include_router(admin.router)
app.include_router(learning.router)
