import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { 
  Sparkles, CheckCircle, ChevronLeft, ChevronRight, 
  Trash2, RotateCw, AlertCircle, BookOpen, Layers
} from "lucide-react";

const Flashcards = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const fetchCards = async () => {
    try {
      const response = await api.get("/api/learning/flashcards");
      setCards(response.data);
      setCurrentIndex(0);
      setFlipped(false);
    } catch (err) {
      console.error("Failed to fetch flashcards", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
      }, 150);
    }
  };

  const handleDeleteCard = async (id, indexToDelete) => {
    if (!window.confirm("Delete this flashcard?")) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/learning/flashcards/${id}`);
      triggerToast("Flashcard deleted.");
      
      // If we deleted the currently active card, handle index shift
      if (currentIndex === indexToDelete && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      }
      setFlipped(false);
      await fetchCards();
    } catch (err) {
      console.error("Failed to delete card", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAsKnown = async (id, indexToDelete) => {
    // Delete the card since they know it, helping clean up the deck!
    setActionLoading(true);
    try {
      await api.delete(`/api/learning/flashcards/${id}`);
      triggerToast("Excellent! Card removed from study deck.");
      if (currentIndex === indexToDelete && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      }
      setFlipped(false);
      await fetchCards();
    } catch (err) {
      console.error("Failed to delete card", err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in select-none max-w-3xl mx-auto">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 bg-slate-900 border border-primary/40 text-slate-200 px-4 py-3 rounded-2xl shadow-xl z-50 text-xs flex items-center gap-2.5 max-w-sm border-glow">
          <Sparkles className="h-4.5 w-4.5 text-primary text-glow animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          AI Flashcards Deck <Sparkles className="h-6 w-6 text-primary text-glow" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Review concepts and prepare for exams or interviews. Click any card to reveal details.
        </p>
      </div>

      {cards.length === 0 ? (
        /* Empty Deck View */
        <div className="p-8 text-center rounded-2xl glass-panel border border-slate-700/20 text-slate-500 py-16">
          <Layers className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-400">Study Deck Empty</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
            You don't have any revision flashcards active. Navigate to your <strong>Knowledge Vault</strong> or <strong>PDF Ingest</strong> tabs, open a note/document, and click the <strong>Cards</strong> button to generate revision questions.
          </p>
        </div>
      ) : (
        /* Active Deck Study View */
        <div className="space-y-6">
          {/* Deck Counter */}
          <div className="flex justify-between items-center px-1 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Active Review Session</span>
            <span>Card {currentIndex + 1} of {cards.length}</span>
          </div>

          {/* Interactive 3D Card viewport */}
          <div 
            onClick={() => setFlipped(!flipped)}
            className="w-full h-80 perspective-1000 cursor-pointer relative"
          >
            {/* Card Inner Wrapper */}
            <div className={`w-full h-full duration-500 transform-style-3d relative rounded-3xl glass-panel border border-slate-700/40 p-6 flex flex-col items-center justify-center text-center ${
              flipped ? "rotate-y-180" : ""
            }`}>
              
              {/* Front Face */}
              <div className="absolute inset-0 p-6 flex flex-col justify-between items-center backface-hidden select-text">
                <span className="text-[9px] uppercase tracking-wider text-primary font-bold bg-primary/10 border border-primary/25 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  Question face
                </span>
                
                <h2 className="text-base md:text-lg font-bold text-white max-w-xl select-text leading-relaxed">
                  {cards[currentIndex]?.front}
                </h2>
                
                <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-medium">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Click to reveal answer</span>
                </span>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 p-6 flex flex-col justify-between items-center backface-hidden rotate-y-180 bg-slate-900/50 rounded-3xl select-text">
                <span className="text-[9px] uppercase tracking-wider text-success font-bold bg-success/10 border border-success/25 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  Answer face
                </span>
                
                <p className="text-sm text-slate-200 max-w-xl select-text leading-relaxed font-medium">
                  {cards[currentIndex]?.back}
                </p>
                
                <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-medium">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Click to see question</span>
                </span>
              </div>

            </div>
          </div>

          {/* Study deck navigation & response triggers */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900/30 p-4 rounded-2xl border border-slate-800/80">
            {/* Prev/Next buttons */}
            <div className="flex gap-2">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="p-2 rounded-xl bg-slate-850 hover:bg-slate-750 border border-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
                title="Previous card"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex === cards.length - 1}
                className="p-2 rounded-xl bg-slate-850 hover:bg-slate-750 border border-slate-800 text-slate-300 disabled:opacity-40 transition-colors"
                title="Next card"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Answer valuation triggers */}
            <div className="flex gap-2.5">
              <button
                onClick={() => handleDeleteCard(cards[currentIndex].id, currentIndex)}
                className="px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-all"
              >
                Delete Card
              </button>
              <button
                onClick={() => handleMarkAsKnown(cards[currentIndex].id, currentIndex)}
                className="px-5 py-2 bg-success text-white font-bold rounded-xl text-xs border-glow hover:bg-green-600 transition-colors flex items-center gap-1"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Mark as Known</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flashcards;
