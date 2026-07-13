import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Layout from "../components/Layout";
import Navbar from "../components/Navbar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function StatCard({ label, value, accent = "text-ink", hint }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate">{label}</p>
      <p className={`text-3xl font-display font-semibold mt-2 ${accent}`}>{value}</p>
      {hint && <p className="text-xs text-slate mt-1">{hint}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (user?.role !== "student") {
      setLoading(false);
      return;
    }
    api
      .get(`/students/${user._id}/dashboard`)
      .then((res) => setData(res.data))
      .catch((e) => setErr(e.response?.data?.message || "Could not load dashboard data"))
      .finally(() => setLoading(false));
  }, [user]);

  const chartData = (data?.latestMarks || []).map((m) => ({
    subject: m.subject,
    percent: Number(((m.marksObtained / m.maxMarks) * 100).toFixed(1)),
  }));

  return (
    <Layout>
      <Navbar
        title={`Welcome back, ${user?.name?.split(" ")[0] || ""}`}
        subtitle={`Signed in as ${user?.role}`}
      />

      {user?.role !== "student" ? (
        <div className="card p-8 text-center text-slate">
          <p className="font-medium text-ink mb-1">
            {user?.role === "admin" ? "Admin console" : user?.role === "teacher" ? "Teacher console" : "Parent console"}
          </p>
          <p className="text-sm">
            Use the sidebar to manage attendance and marks for your class. A dedicated{" "}
            {user?.role} dashboard (roster stats, pending approvals, fee collection, etc.) is a
            natural next module to build on top of this scaffold.
          </p>
        </div>
      ) : loading ? (
        <p className="text-slate text-sm">Loading dashboard…</p>
      ) : err ? (
        <div className="card p-5 text-coral text-sm">{err}</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Attendance"
              value={`${data.attendancePercent}%`}
              accent={data.attendancePercent < 75 ? "text-coral" : "text-signal"}
            />
            <StatCard label="Overall Score" value={`${data.overallPercent}%`} />
            <StatCard label="GPA" value={data.gpa} />
            <StatCard
              label="Pending Assignments"
              value={data.pendingAssignments}
              accent={data.pendingAssignments > 0 ? "text-amber" : "text-signal"}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card p-6 lg:col-span-2">
              <h3 className="font-display font-semibold text-ink mb-4">Latest performance</h3>
              {chartData.length === 0 ? (
                <p className="text-sm text-slate">No marks recorded yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E7EF" />
                    <XAxis dataKey="subject" tick={{ fontSize: 12, fill: "#3E5872" }} />
                    <YAxis tick={{ fontSize: 12, fill: "#3E5872" }} domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="percent" fill="#2FBF9F" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card p-6">
              <h3 className="font-display font-semibold text-ink mb-4">Upcoming deadlines</h3>
              {(data.upcomingDeadlines || []).length === 0 ? (
                <p className="text-sm text-slate">Nothing due soon.</p>
              ) : (
                <ul className="space-y-3">
                  {data.upcomingDeadlines.map((a) => (
                    <li key={a._id} className="text-sm">
                      <p className="font-medium text-ink">{a.title}</p>
                      <p className="text-slate text-xs">
                        Due {new Date(a.deadline).toLocaleDateString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 pt-5 border-t border-border">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate mb-1">
                  Fees status
                </p>
                <p className={`text-lg font-semibold ${data.pendingFees > 0 ? "text-amber" : "text-signal"}`}>
                  {data.pendingFees > 0 ? `₹${data.pendingFees} pending` : "All paid"}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
