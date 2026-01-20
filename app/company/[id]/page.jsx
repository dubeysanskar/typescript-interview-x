"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { COMPANIES } from "@/app/data/companies";
import {
  ArrowLeft,
  Globe,
  MessageSquare,
  Users,
  Sparkles,
  PlayCircle,
  Briefcase,
  Plus,
  X,
  User,
  CheckCircle,
  EyeOff,
} from "lucide-react";
import { getSession } from "@/app/utils/auth";

export default function CompanyProfile() {
  const { id } = useParams();
  const router = useRouter();

  const [company, setCompany] = useState(null);
  const [activeTab, setActiveTab] = useState("questions");
  const [imgError, setImgError] = useState(false);

  const [communityQuestions, setCommunityQuestions] = useState([]);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    question: "",
    role: "",
    difficulty: "Medium",
    isAnonymous: false,
  });

  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const found = COMPANIES.find((c) => c.id === id);
    if (!found) {
      router.push("/");
      return;
    }
    setCompany(found);
    window.scrollTo(0, 0);
  }, [id, router]);

  useEffect(() => {
    setCurrentUser(getSession());

    const key = `intervue_community_questions_${id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      setCommunityQuestions(JSON.parse(stored));
    }
  }, [id]);

  const handlePractice = (question, role) => {
    router.push("/interview");
  };

  if (!company) return null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* HEADER */}
      <div className="bg-white dark:bg-zinc-900 border-b">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-sm text-zinc-500 mb-6"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="flex gap-8">
            <div className="w-32 h-32 bg-white rounded-xl border flex items-center justify-center">
              {imgError ? (
                <span className="font-bold">{company.name}</span>
              ) : (
                <img
                  src={company.logo}
                  alt={company.name}
                  onError={() => setImgError(true)}
                  className="object-contain"
                />
              )}
            </div>

            <div>
              <h1 className="text-4xl font-bold">{company.name}</h1>
              <div className="flex items-center gap-2 text-sm text-zinc-500 mt-2">
                <Briefcase size={14} /> {company.location}
              </div>

              <p className="mt-4 max-w-3xl text-zinc-600">
                {company.description}
              </p>

              {company.socials?.website && (
                <a
                  href={company.socials.website}
                  target="_blank"
                  className="inline-flex items-center gap-2 mt-6 px-4 py-2 border rounded-lg"
                >
                  <Globe size={16} /> Visit Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setActiveTab("questions")}
            className={`px-4 py-2 rounded-lg ${
              activeTab === "questions"
                ? "bg-white shadow font-bold"
                : "text-zinc-500"
            }`}
          >
            <MessageSquare size={16} /> Questions
          </button>

          <button
            onClick={() => setActiveTab("community")}
            className={`px-4 py-2 rounded-lg ${
              activeTab === "community"
                ? "bg-white shadow font-bold"
                : "text-zinc-500"
            }`}
          >
            <Users size={16} /> Community
          </button>
        </div>

        {/* QUESTIONS */}
        {activeTab === "questions" &&
          company.questions.map((q, i) => (
            <div
              key={q.id}
              className="bg-white border rounded-xl p-6 mb-4"
            >
              <h3 className="font-bold text-lg mb-2">
                {i + 1}. {q.question}
              </h3>
              <button
                onClick={() => handlePractice(q.question, q.role)}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg"
              >
                <PlayCircle size={16} /> Practice
              </button>
            </div>
          ))}

        {/* COMMUNITY */}
        {activeTab === "community" && (
          <div className="text-center py-20 text-zinc-500">
            <Sparkles size={40} className="mx-auto mb-4" />
            Community questions coming soon
          </div>
        )}
      </div>
    </div>
  );
}
