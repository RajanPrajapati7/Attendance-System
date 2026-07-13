import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const levelStyles = {
  Weak: "bg-coral/10 text-coral",
  Medium: "bg-amber/10 text-amber",
  Strong: "bg-signal/10 text-signal",
};

export default function AIStudyCoach() {
  const { user } = useAuth();
  const [coach, setCoach] = useState(null);
  const [predictor, setPredictor] = useState(null);
  const [risk, setRisk] = useState(null);
  const [career, setCareer] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get(`/ai/study-coach/${user._id}`),
      api.get(`/ai/exam-predictor/${user._id}`),
      api.get(`/ai/attendance-risk/${user._id}`),
      api.get(`/ai/career-suggestion/${user._id}`),
    ])
      .then(([c, p, r, ca]) => {
        setCoach(c.data);
        setPredictor(p.data);
        setRisk(r.data);
        setCareer(ca.data);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const askDoubt = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setAnswer("");
    try {
      const res = await api.post("/ai/doubt-assistant", { question });
      setAnswer(res.data.answer);
    } catch {
      setAnswer("Something went wrong reaching the AI assistant.");
    } finally {
      setAsking(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Navbar title="AI Study Coach" />
        <p className="text-slate text-sm">Analyzing your performance…</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <Navbar title="AI Study Coach" subtitle="Rule-based insights generated from your own attendance and marks" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="font-display font-semibold text-ink mb-4">Subject-wise coaching</h3>
          {coach?.suggestions?.length ? (
            <div className="space-y-3">
              {coach.suggestions.map((s) => (
                <div key={s.subject} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-ink">{s.subject}</p>
                    <p className="text-xs text-slate mt-0.5">{s.advice}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-slate">{s.average}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate">{coach?.message || "No data yet."}</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-display font-semibold text-ink mb-4">Exam predictor</h3>
          {predictor?.predictedFinal !== undefined ? (
            <>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-3xl font-display font-semibold text-ink">
                  {predictor.predictedFinal}%
                </span>
                <span className="text-signal font-semibold">{predictor.predictedGrade}</span>
              </div>
              <p className="text-xs text-slate">
                Current average {predictor.currentPerformance}% · Pass probability{" "}
                {predictor.passProbability}
              </p>
            </>
          ) : (
            <p className="text-sm text-slate">{predictor?.message || "No data yet."}</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-display font-semibold text-ink mb-4">Attendance risk</h3>
          {risk && (
            <>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-3 ${
                  risk.atRisk ? "bg-coral/10 text-coral" : "bg-signal/10 text-signal"
                }`}
              >
                {risk.atRisk ? "At risk" : "Healthy"}
              </span>
              <p className="text-sm text-slate">{risk.message}</p>
            </>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-display font-semibold text-ink mb-4">Career suggestion</h3>
          {career?.ranked?.length ? (
            <div className="space-y-2">
              {career.ranked.slice(0, 3).map((c, idx) => (
                <div key={c.stream} className="flex items-center justify-between text-sm">
                  <span className={idx === 0 ? "font-semibold text-ink" : "text-slate"}>
                    {c.stream}
                  </span>
                  <span className="text-xs text-slate">{c.score}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate">Not enough data yet.</p>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-display font-semibold text-ink mb-4">AI doubt assistant</h3>
        <form onSubmit={askDoubt} className="flex gap-3 mb-4">
          <input
            className="input-field"
            placeholder="Ask a question, e.g. What is Binary Search?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button type="submit" disabled={asking} className="btn-primary shrink-0">
            {asking ? "Asking…" : "Ask"}
          </button>
        </form>
        {answer && <p className="text-sm text-ink bg-canvas rounded-lg p-4">{answer}</p>}
      </div>
    </Layout>
  );
}
