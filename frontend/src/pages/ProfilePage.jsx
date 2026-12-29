import { useEffect, useState } from "react";
import TopBar from "../components/TopBar";
import StatCard from "../components/StatCard";
import { CardIcon, DocIcon, QuizIcon } from "../components/Icons";
import { getDashboard } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let mounted = true;
    getDashboard()
      .then((data) => mounted && setStats(data))
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="animate-fade-in text-slate-100">
      <TopBar title="Profile" subtitle="Your account and learning activity" />

      <div className="px-8 pb-10">
        {error && (
          <div className="mb-6 bg-red-950/20 border border-red-900/30 text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            {user?.avatar && !imgError ? (
              <img
                src={user.avatar}
                alt={user.name}
                onError={() => setImgError(true)}
                className="w-20 h-20 rounded-2xl object-cover shadow border border-slate-800"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm">
                {user?.name ? user.name[0].toUpperCase() : "U"}
              </div>
            )}
            <div>
              <p className="text-xl font-bold text-white">{user?.name || "Learner"}</p>
              <p className="text-sm text-slate-500">{user?.email || "rankup@learn.app"}</p>
              <span className="inline-block mt-2 text-xs font-medium bg-indigo-950/30 text-indigo-400 border border-indigo-900/40 px-2.5 py-1 rounded-full">
                RankUp Student
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="self-start sm:self-center px-4 py-2 border border-red-950/50 hover:bg-red-950/30 text-red-400 text-sm font-semibold rounded-xl transition-all cursor-pointer shadow-sm"
          >
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <StatCard label="Documents" value={loading ? "—" : stats?.totalDocuments ?? 0} icon={<DocIcon className="w-5 h-5" />} />
          <StatCard label="Flashcards" value={loading ? "—" : stats?.totalFlashcards ?? 0} icon={<CardIcon className="w-5 h-5" />} />
          <StatCard label="Quiz Attempts" value={loading ? "—" : stats?.totalQuizzes ?? 0} icon={<QuizIcon className="w-5 h-5" />} />
          <StatCard label="Learning Streak" value={loading ? "—" : `${stats?.learningStreak ?? 0} day${(stats?.learningStreak ?? 0) === 1 ? "" : "s"}`} icon={<StreakIcon className="w-5 h-5" />} />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-white mb-2.5">About RankUp</h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            RankUp is your centralized hub for academic excellence. Upload study materials, generate flashcards,
            review summaries, and challenge peers in live multiplayer quiz battles.
          </p>
        </div>
      </div>
    </div>
  );
}

function StreakIcon(props) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.047 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18a3.75 3.75 0 003.75-3.75c0-1.168-.482-2.223-1.258-2.981A6.75 6.75 0 0012 7.5a6.75 6.75 0 00-2.492 3.769 4.201 4.201 0 00-1.258 2.981A3.75 3.75 0 0012 18z" />
    </svg>
  );
}
