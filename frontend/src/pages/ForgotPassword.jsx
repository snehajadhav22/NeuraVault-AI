import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { BrainCircuit, Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [err, setErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      await api.post("/api/auth/forgot-password", { email });
      setSuccess(true);
    } catch (error) {
      setErr(error.response?.data?.detail || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/20 p-2.5 rounded-2xl border border-primary/45">
          <BrainCircuit className="h-8 w-8 text-primary text-glow" />
        </div>
        <h1 className="font-extrabold text-3xl tracking-tight text-white">
          Neura<span className="text-primary">Vault</span> <span className="text-sm font-semibold text-primary/80">AI</span>
        </h1>
      </div>

      {/* Card */}
      <div className="w-full max-w-md p-8 rounded-3xl glass-panel border border-slate-700/50">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
          <p className="text-sm text-slate-400">We'll send you recovery details to access your vault</p>
        </div>

        {err && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-xs text-red-400">
            <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
            <span>{err}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto w-12 h-12 bg-success/20 border border-success/40 rounded-full flex items-center justify-center text-success mb-2">
              <CheckCircle2 className="h-6 w-6 text-glow" />
            </div>
            <h3 className="text-lg font-semibold text-white">Reset Link Sent</h3>
            <p className="text-xs text-slate-400 leading-relaxed px-2">
              If an account is associated with <strong>{email}</strong>, you will receive password reset instructions shortly.
            </p>
            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-2 text-xs text-primary hover:underline font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Login</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 bg-primary text-white font-bold rounded-xl border border-transparent hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50 text-sm flex items-center justify-center"
            >
              {loading ? "Sending link..." : "Send Reset Instructions"}
            </button>

            <div className="pt-2 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Login</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
