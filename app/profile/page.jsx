import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  History,
  Save,
  Calendar,
  Award,
  FileText,
  TrendingUp,
  AlertTriangle,
  X,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";

export const Profile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState({
    name: "",
    email: "",
    role: "",
    bio: "",
    skills: "",
  });
  const [history, setHistory] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("intervue_user");
    if (storedUser) {
      setUser((prev) => ({ ...prev, ...JSON.parse(storedUser) }));
    }

    const storedHistory = localStorage.getItem("intervue_history");
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleSaveProfile = () => {
    setIsSaving(true);

    setTimeout(() => {
      localStorage.setItem("intervue_user", JSON.stringify(user));

      try {
        const db = JSON.parse(
          localStorage.getItem("intervue_users_db") || "[]"
        );
        const updatedDb = db.map((u) =>
          u.email === user.email ? { ...u, ...user } : u
        );
        localStorage.setItem(
          "intervue_users_db",
          JSON.stringify(updatedDb)
        );
      } catch (e) {
        console.error("Failed to update user database", e);
      }

      setIsSaving(false);
      navigate("/");
    }, 800);
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  /* ---------- Session Detail Modal ---------- */
  const SessionDetailModal = ({ session, onClose }) => {
    const { reportData } = session;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="bg-white dark:bg-zinc-900 w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 flex justify-between items-center border-b">
            <div>
              <h3 className="text-xl font-bold">{session.role} Interview</h3>
              <p className="text-sm text-zinc-500">
                {formatDate(session.date)} • {session.round}
              </p>
            </div>
            <button onClick={onClose}>
              <X />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
            {/* Score */}
            <div className="flex justify-center">
              <div className="relative w-32 h-32">
                <svg className="-rotate-90 w-full h-full">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-zinc-200"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="351"
                    strokeDashoffset={
                      351 - (351 * reportData.score) / 100
                    }
                    className="text-purple-600"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-3xl font-bold">
                    {reportData.score}
                  </span>
                  <span className="text-xs text-zinc-500">Score</span>
                </div>
              </div>
            </div>

            {/* Feedback */}
            <div className="bg-zinc-50 p-4 rounded-lg">
              <h4 className="font-semibold flex items-center gap-2">
                <FileText size={16} /> Summary
              </h4>
              <p className="italic text-zinc-600">
                {reportData.feedback}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-green-700 flex items-center gap-2">
                  <TrendingUp size={16} /> Strengths
                </h4>
                <ul>
                  {reportData.strengths.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <CheckCircle size={14} /> {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-bold text-orange-700 flex items-center gap-2">
                  <AlertTriangle size={16} /> Improvements
                </h4>
                <ul>
                  {reportData.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <button
        onClick={() => navigate("/")}
        className="mb-6 flex items-center gap-2"
      >
        <ArrowLeft /> Back
      </button>

      <div className="flex gap-6 border-b mb-6">
        <button onClick={() => setActiveTab("profile")}>
          <User /> Profile
        </button>
        <button onClick={() => setActiveTab("history")}>
          <History /> History
        </button>
      </div>

      {activeTab === "profile" && (
        <div className="max-w-xl space-y-4">
          <input
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
            placeholder="Name"
          />
          <input value={user.email} disabled />
          <textarea
            value={user.bio}
            onChange={(e) => setUser({ ...user, bio: e.target.value })}
            placeholder="Bio"
          />
          <button onClick={handleSaveProfile} disabled={isSaving}>
            <Save /> {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      )}

      {activeTab === "history" &&
        history.map((s) => (
          <div key={s.id} onClick={() => setSelectedSession(s)}>
            {s.role} — {s.score}
          </div>
        ))}

      {selectedSession && (
        <SessionDetailModal
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
        />
      )}
    </div>
  );
};
