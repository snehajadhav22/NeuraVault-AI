import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Award, Target, Heart, Sparkles } from "lucide-react";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [name, setName] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [learningGoals, setLearningGoals] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Sync state with authenticated user data
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setSkills(user.skills || "");
      setInterests(user.interests || "");
      setLearningGoals(user.learning_goals || "");
    }
  }, [user]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile({
        name,
        skills,
        interests,
        learning_goals: learningGoals
      });
      triggerToast("Profile updated successfully!");
    } catch (err) {
      console.error("Failed to update profile", err);
      triggerToast("Failed to update profile details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in select-none max-w-2xl mx-auto">
      {/* Toast popup */}
      {toastMsg && (
        <div className="fixed top-5 right-5 bg-slate-900 border border-primary/40 text-slate-200 px-4 py-3 rounded-2xl shadow-xl z-50 text-xs flex items-center gap-2.5 max-w-sm border-glow">
          <Sparkles className="h-4.5 w-4.5 text-primary text-glow animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          User Profile <User className="h-6 w-6 text-primary" />
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Customize your profile metadata to help the AI Second Brain understand your preferences.
        </p>
      </div>

      {/* Profile Form Card */}
      <div className="rounded-3xl glass-panel border border-slate-700/50 p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email badge (Read only) */}
          <div className="p-4 rounded-2xl bg-slate-950/20 border border-slate-850 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Account Identity (Email)</p>
              <p className="text-xs font-bold text-white mt-0.5 select-text">{user?.email}</p>
            </div>
          </div>

          {/* Name Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-slate-500">
                <User className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          {/* Skills Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
              <Award className="h-4 w-4 text-primary" />
              <span>Professional Skills</span>
            </label>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="e.g. React.js, Python, PostgreSQL, Data Structures, Technical Writing"
              rows="3"
              className="w-full px-3 py-2 rounded-xl text-xs glass-input resize-none"
            />
          </div>

          {/* Interests Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
              <Heart className="h-4 w-4 text-red-400" />
              <span>Interests & Research Areas</span>
            </label>
            <textarea
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Artificial Intelligence, Machine Learning, Web Technologies, Cognitive Psychology"
              rows="3"
              className="w-full px-3 py-2 rounded-xl text-xs glass-input resize-none"
            />
          </div>

          {/* Learning Goals Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1">
              <Target className="h-4 w-4 text-success" />
              <span>Learning Goals</span>
            </label>
            <textarea
              value={learningGoals}
              onChange={(e) => setLearningGoals(e.target.value)}
              placeholder="e.g. Master system designs, prepare for technical frontend interviews, study vector search engines"
              rows="3"
              className="w-full px-3 py-2 rounded-xl text-xs glass-input resize-none"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl border-glow hover:bg-blue-600 disabled:opacity-40 transition-all text-xs"
            >
              {loading ? "Updating Details..." : "Save Preferences"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
