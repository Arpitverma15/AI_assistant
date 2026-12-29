import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import { CardIcon, DocIcon, QuizIcon } from "../components/Icons";
import { getDashboard } from "../services/api";
import { useAuth } from "../context/AuthContext";

const ACTIVITY_LABELS = {
  accessed_document: "Accessed Document",
  attempted_quiz: "Attempted Quiz",
  generated_flashcards: "Generated Flashcards",
  generated_summary: "Generated Summary",
};

const ACTIVITY_COLORS = {
  accessed_document: "bg-blue-500",
  attempted_quiz: "bg-emerald-500",
  generated_flashcards: "bg-pink-500",
  generated_summary: "bg-violet-500",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(location.state?.roomClosedMessage || "");

  useEffect(() => {
    if (location.state?.roomClosedMessage) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    let mounted = true;
    getDashboard()
      .then((data) => mounted && setStats(data))
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  return (
    <div className="animate-fade-in text-slate-100">
      <TopBar title="Dashboard" subtitle="Your learning at a glance" />

      <div className="px-8 pb-10">
        {notice && (
          <div className="mb-6 bg-amber-950/20 border border-amber-900/30 text-amber-300 text-sm rounded-xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />
              <p className="font-medium">{notice}</p>
            </div>
            <button
              onClick={() => setNotice("")}
              className="text-amber-400 hover:text-amber-200 transition-colors font-semibold px-2 py-1 rounded-lg hover:bg-amber-950/40 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Welcome Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-7 mb-8 text-white relative">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight mb-2">Welcome back{user?.name ? `, ${user.name}` : ""}</h2>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Upload study materials, generate custom flashcards, review summaries, and challenge peers in multiplayer quiz rooms.
            </p>
            <Link
              to="/documents"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              <DocIcon className="w-4 h-4" />
              Go to Documents
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-950/20 border border-red-900/30 text-red-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <StatCard
            label="Documents"
            value={stats?.totalDocuments ?? "—"}
            icon={<DocIcon className="w-5 h-5" />}
            loading={loading}
          />
          <StatCard
            label="Flashcards"
            value={stats?.totalFlashcards ?? "—"}
            icon={<CardIcon className="w-5 h-5" />}
            loading={loading}
          />
          <StatCard
            label="Quiz Attempts"
            value={stats?.totalQuizzes ?? "—"}
            icon={<QuizIcon className="w-5 h-5" />}
            loading={loading}
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <ClockIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="font-semibold text-white">Recent Activity</h2>
          </div>

          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-slate-800/60 rounded-xl animate-pulse" />
              ))}
            </div>
          )}

          {!loading && (!stats?.recentActivity || stats.recentActivity.length === 0) && (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-indigo-950/30 flex items-center justify-center mx-auto mb-3">
                <DocIcon className="w-7 h-7 text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-slate-300 mb-1">No activity yet</p>
              <p className="text-xs text-slate-500">Upload a document to get started</p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {stats?.recentActivity?.map((a) => (
              <div
                key={a._id}
                className="flex items-center justify-between gap-4 border border-slate-800 rounded-xl px-4 py-3 hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${ACTIVITY_COLORS[a.type] || "bg-slate-400"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">
                      {ACTIVITY_LABELS[a.type] || a.type}: {a.documentName}
                      {a.type === "attempted_quiz" && a.meta?.score != null && (
                        <span className="text-slate-400"> — {a.meta.score}/{a.meta.total}</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                {a.documentId ? (
                  <Link
                    to={`/documents/${a.documentId}`}
                    className="text-sm text-indigo-400 font-medium hover:text-indigo-300 flex-shrink-0"
                  >
                    View →
                  </Link>
                ) : a.meta?.roomCode ? (
                  <Link
                    to={`/quizzes`}
                    state={{ roomCode: a.meta.roomCode }}
                    className="text-sm text-indigo-400 font-medium hover:text-indigo-300 flex-shrink-0"
                  >
                    View Room →
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClockIcon(props) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
