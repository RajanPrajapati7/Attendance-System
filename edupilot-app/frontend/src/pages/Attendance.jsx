import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
  present: "bg-signal/10 text-signal",
  late: "bg-amber/10 text-amber",
  absent: "bg-coral/10 text-coral",
};

export default function Attendance() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const studentId = user.role === "student" ? user._id : null;
    if (!studentId) {
      setLoading(false);
      return;
    }
    api
      .get(`/attendance/${studentId}`)
      .then((res) => {
        setSummary(res.data.summary);
        setRecords(res.data.records);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <Layout>
      <Navbar title="Attendance" subtitle="Track daily presence and identify shortage risk early" />

      {user?.role !== "student" ? (
        <div className="card p-8 text-center text-slate text-sm">
          Attendance marking for a roster (bulk QR / face / manual entry) plugs into{" "}
          <code className="text-xs bg-canvas px-1.5 py-0.5 rounded">POST /api/attendance</code>. Build
          a class-selection + grid UI here for teachers/admins.
        </div>
      ) : loading ? (
        <p className="text-slate text-sm">Loading attendance…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate">Overall</p>
              <p className={`text-3xl font-display font-semibold mt-2 ${summary.percent < 75 ? "text-coral" : "text-signal"}`}>
                {summary.percent}%
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate">Present</p>
              <p className="text-3xl font-display font-semibold mt-2">{summary.presentDays}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate">Late</p>
              <p className="text-3xl font-display font-semibold mt-2 text-amber">{summary.lateDays}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate">Absent</p>
              <p className="text-3xl font-display font-semibold mt-2 text-coral">{summary.absentDays}</p>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-display font-semibold text-ink mb-4">Recent history</h3>
            {records.length === 0 ? (
              <p className="text-sm text-slate">No attendance recorded yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {records.slice(0, 15).map((r) => (
                  <div key={r._id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-ink">{new Date(r.date).toLocaleDateString()}</span>
                    <span className="text-slate text-xs">{r.subject}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[r.status]}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
