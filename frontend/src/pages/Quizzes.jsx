import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { 
  Award, HelpCircle, CheckCircle, XCircle, ChevronRight, 
  ArrowLeft, RefreshCw, AlertCircle, FileText, BookOpen
} from "lucide-react";

const Quizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Active Quiz taking states
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionIndex: selectedOption }
  const [quizFinished, setQuizFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchQuizzes = async () => {
    try {
      const response = await api.get("/api/learning/quizzes");
      setQuizzes(response.data);
    } catch (err) {
      console.error("Failed to load quizzes list", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const handleStartQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestionIdx(0);
    setAnswers({});
    setQuizFinished(false);
    setScore(0);
  };

  const handleOptionSelect = (option) => {
    if (quizFinished) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestionIdx]: option
    }));
  };

  const handleNext = () => {
    if (activeQuiz && currentQuestionIdx < activeQuiz.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setActionLoading(true);

    // Compute final score
    let correctCount = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (answers[idx] === q.correct_answer) {
        correctCount += 1;
      }
    });

    try {
      // Log score to DB
      await api.put(`/api/learning/quizzes/${activeQuiz.id}/submit`, {
        score: correctCount
      });
      
      setScore(correctCount);
      setQuizFinished(true);
      await fetchQuizzes();
    } catch (err) {
      console.error("Failed to log score", err);
      alert("Failed to submit score. Progress saved locally.");
      setScore(correctCount);
      setQuizFinished(true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetQuiz = () => {
    if (!activeQuiz) return;
    setCurrentQuestionIdx(0);
    setAnswers({});
    setQuizFinished(false);
    setScore(0);
  };

  const handleBackToList = () => {
    setActiveQuiz(null);
    setQuizFinished(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in select-none max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          AI Quiz Generator <Award className="h-6 w-6 text-primary text-glow" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Evaluate your understanding with interactive quizzes compiled from your knowledge vault.
        </p>
      </div>

      {!activeQuiz ? (
        /* Quiz Index View */
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1 text-xs text-slate-400">
            <span>Aggregated Revision Tests</span>
            <span>{quizzes.length} Quizzes Available</span>
          </div>

          {quizzes.length === 0 ? (
            <div className="p-8 text-center rounded-2xl glass-panel border border-slate-700/20 text-slate-500 py-16">
              <Award className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-400">Quiz Center Empty</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                You don't have any generated quizzes yet. Go to your <strong>Knowledge Vault</strong> or <strong>PDF Ingest</strong> tabs, open a note or PDF, and click the <strong>Quiz</strong> button to generate multiple choice questions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="p-5 rounded-2xl glass-panel border border-slate-800/80 hover:border-slate-700/60 transition-all flex flex-col justify-between h-44"
                >
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-500 block">
                      AI Generated Quiz
                    </span>
                    <h3 className="text-sm font-bold text-slate-200 line-clamp-2 leading-snug">{quiz.title}</h3>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/50 pt-3 mt-3">
                    <div className="flex flex-col">
                      <span className="text-[8px] text-slate-500 uppercase tracking-widest font-semibold">Prior score</span>
                      <span className="text-xs font-bold text-white">
                        {quiz.score} / {quiz.total_questions}
                      </span>
                    </div>
                    <button
                      onClick={() => handleStartQuiz(quiz)}
                      className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl border-glow hover:bg-blue-600 transition-all flex items-center gap-1"
                    >
                      <span>Take Quiz</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Quiz Active Taking View */
        <div className="space-y-6">
          {/* Active Navigation Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackToList}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to quizzes list</span>
            </button>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              {activeQuiz.title}
            </span>
          </div>

          {!quizFinished ? (
            /* Question taking layout */
            <div className="space-y-6">
              {/* Question card container */}
              <div className="p-6 rounded-3xl glass-panel border border-slate-700/40 space-y-6">
                {/* Question index */}
                <div className="flex justify-between items-center text-xs text-slate-400 pb-3 border-b border-slate-800">
                  <span className="font-semibold text-primary">Question {currentQuestionIdx + 1} of {activeQuiz.questions.length}</span>
                  <span>Answered: {Object.keys(answers).length} / {activeQuiz.questions.length}</span>
                </div>

                {/* Question Text */}
                <h2 className="text-base md:text-lg font-bold text-white select-text leading-snug">
                  {activeQuiz.questions[currentQuestionIdx]?.question}
                </h2>

                {/* Option Buttons */}
                <div className="space-y-3">
                  {activeQuiz.questions[currentQuestionIdx]?.options.map((option) => {
                    const isSelected = answers[currentQuestionIdx] === option;
                    return (
                      <button
                        key={option}
                        onClick={() => handleOptionSelect(option)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all text-xs font-medium ${
                          isSelected
                            ? "bg-primary/20 border-primary text-white"
                            : "bg-slate-950/10 border-slate-850 text-slate-300 hover:bg-slate-800/10"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Progress & Submit controls */}
              <div className="flex justify-between items-center bg-slate-900/30 p-4 rounded-2xl border border-slate-800">
                <div className="flex gap-2">
                  <button
                    onClick={handlePrev}
                    disabled={currentQuestionIdx === 0}
                    className="px-4 py-2 rounded-xl bg-slate-850 hover:bg-slate-750 border border-slate-800 text-xs font-semibold text-slate-300 disabled:opacity-40 transition-colors"
                  >
                    Previous
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={currentQuestionIdx === activeQuiz.questions.length - 1}
                    className="px-4 py-2 rounded-xl bg-slate-850 hover:bg-slate-750 border border-slate-800 text-xs font-semibold text-slate-300 disabled:opacity-40 transition-colors"
                  >
                    Next
                  </button>
                </div>

                {Object.keys(answers).length === activeQuiz.questions.length ? (
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={actionLoading}
                    className="px-5 py-2 bg-success text-white font-bold rounded-xl text-xs border-glow hover:bg-green-600 transition-colors"
                  >
                    {actionLoading ? "Evaluating..." : "Submit Answers"}
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-500 italic">Select answers for all questions to submit.</span>
                )}
              </div>
            </div>
          ) : (
            /* Results Screen Review Mode */
            <div className="space-y-6">
              {/* Score summary panel */}
              <div className="p-8 rounded-3xl glass-panel border border-slate-700/40 text-center space-y-4">
                <div className="mx-auto w-14 h-14 bg-primary/20 border border-primary/40 rounded-full flex items-center justify-center text-primary text-glow animate-pulse">
                  <Award className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Quiz Evaluation Completed</h2>
                  <p className="text-xs text-slate-400 mt-1">Review your results and explanation details below.</p>
                </div>
                <div className="text-3xl font-extrabold text-white tracking-tight">
                  {score} / {activeQuiz.questions.length} Correct
                </div>
                <div className="pt-2">
                  <button
                    onClick={handleResetQuiz}
                    className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700/60 rounded-xl"
                  >
                    Retake Quiz
                  </button>
                </div>
              </div>

              {/* Question list review with Explanations */}
              <div className="space-y-4 select-text">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Detailed Explanation Review</h3>
                
                {activeQuiz.questions.map((q, idx) => {
                  const userAns = answers[idx];
                  const isCorrect = userAns === q.correct_answer;
                  
                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-3 select-text"
                    >
                      <div className="flex items-start gap-2.5 justify-between">
                        <h4 className="text-xs font-bold text-white leading-normal select-text">
                          {idx + 1}. {q.question}
                        </h4>
                        {isCorrect ? (
                          <span className="text-[9px] uppercase tracking-wider bg-success/15 border border-success/30 text-success px-2 py-0.5 rounded font-bold flex items-center gap-0.5 flex-shrink-0">
                            <CheckCircle className="h-3 w-3" />
                            <span>Correct</span>
                          </span>
                        ) : (
                          <span className="text-[9px] uppercase tracking-wider bg-red-500/15 border border-red-500/30 text-red-400 px-2 py-0.5 rounded font-bold flex items-center gap-0.5 flex-shrink-0">
                            <XCircle className="h-3 w-3" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </div>

                      {/* Options listing */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] mt-2">
                        {q.options.map((opt) => {
                          const isUserSelected = userAns === opt;
                          const isCorrectOpt = q.correct_answer === opt;
                          return (
                            <div
                              key={opt}
                              className={`p-2.5 rounded-xl border ${
                                isCorrectOpt
                                  ? "bg-success/10 border-success/40 text-success-300 font-semibold"
                                  : isUserSelected
                                    ? "bg-red-500/10 border-red-500/40 text-red-400"
                                    : "bg-slate-950/20 border-slate-850 text-slate-400"
                              }`}
                            >
                              {opt}
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation box */}
                      <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-[11px] text-slate-400 leading-relaxed select-text mt-3">
                        <strong className="text-slate-300 font-semibold">AI Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
