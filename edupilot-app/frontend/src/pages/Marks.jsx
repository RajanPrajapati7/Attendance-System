import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const gradeColor = (grade) => {
  if (["A+", "A"].includes(grade)) return "text-signal";
  if (["B+", "B", "C"].includes(grade)) return "text-amber";
  return "text-coral";
};

export default function Marks() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "student") {
      setLoading(false);
      return;
    }
    Promise.all([
      api.get(`/marks/${user._id}`),
      api.get(`/marks/${user._id}/result`).catch(() => ({ data: null })),
    ])
      .then(([marksRes, resultRes]) => {
        setRecords(marksRes.data);
        setResult(resultRes.data);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <Layout>
      <Navbar title="Marks & Results" subtitle="Subject-wise scores and one-click result generation" />

      {user?.role !== "student" ? (
        <div className="card p-8 text-center text-slate text-sm">
          Marks upload for a class connects to{" "}
          <code className="text-xs bg-canvas px-1.5 py-0.5 rounded">POST /api/marks</code>. Build a
          gradebook-style entry table here for teachers.
        </div>
      ) : loading ? (
        <p className="text-slate text-sm">Loading results…</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-display font-semibold text-ink mb-4">All entries</h3>
            {records.length === 0 ? (
              <p className="text-sm text-slate">No marks recorded yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-slate border-b border-border">
                    <th className="py-2 font-semibold">Subject</th>
                    <th className="py-2 font-semibold">Exam</th>
                    <th className="py-2 font-semibold text-right">Score</th>
                    <th className="py-2 font-semibold text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r._id} className="border-b border-border last:border-0">
                      <td className="py-2.5 text-ink">{r.subject}</td>
                      <td className="py-2.5 text-slate capitalize">{r.examType.replace("_", " ")}</td>
                      <td className="py-2.5 text-right text-ink">
                        {r.marksObtained}/{r.maxMarks}
                      </td>
                      <td className="py-2.5 text-right font-medium text-ink">{r.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-display font-semibold text-ink mb-4">Result summary</h3>
            {!result ? (
              <p className="text-sm text-slate">Not enough data to generate a result yet.</p>
            ) : (
              <>
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-3xl font-display font-semibold">{result.overallPercent}%</span>
                  <span className={`text-xl font-display font-semibold ${gradeColor(result.overallGrade)}`}>
                    {result.overallGrade}
                  </span>
                </div>
                <p className="text-xs text-slate mb-5">GPA: {result.gpa} / 10</p>
                <div className="space-y-2">
                  {result.subjectResults.map((s) => (
                    <div key={s.subject} className="flex items-center justify-between text-sm">
                      <span className="text-ink">{s.subject}</span>
                      <span className={`font-medium ${gradeColor(s.grade)}`}>
                        {s.percent}% · {s.grade}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
