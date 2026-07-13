import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-11 h-11 rounded-xl bg-signal mx-auto flex items-center justify-center text-ink font-display font-bold mb-4">
            EP
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">EduPilot AI</h1>
          <p className="text-white/50 text-sm mt-1">Sign in to your campus account</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-7 space-y-4">
          {error && (
            <div className="text-sm text-coral bg-coral/10 border border-coral/20 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input-field"
              placeholder="you@school.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              className="input-field"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full mt-2">
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-white/50 text-sm mt-5">
          Don't have an account?{" "}
          <Link to="/register" className="text-signal hover:underline">
            Create one
          </Link>
        </p>

        <div className="mt-6 text-center text-white/30 text-xs">
          Demo (after running <code>npm run seed</code>): admin@edupilot.ai / teacher@edupilot.ai / student@edupilot.ai — password123
        </div>
      </div>
    </div>
  );
}
