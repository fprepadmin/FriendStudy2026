"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  Send,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { AttemptAnswer, FriendAttempt } from "@/types";
import { formatDurationClock, gradeExam } from "@/lib/scoring";
import { MathText } from "@/components/ui/MathText";

export default function TakeExamPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, exams, saveAttempt } = useFriend();

  const exam = useMemo(
    () => exams.find((e) => e.id === params.id),
    [exams, params.id]
  );

  const [startedAt] = useState(() => new Date().toISOString());
  const [secondsLeft, setSecondsLeft] = useState<number>(
    (exam?.durationMinutes || 45) * 60
  );
  const [drafts, setDrafts] = useState<Record<string, AttemptAnswer>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (exam) {
      setSecondsLeft(exam.durationMinutes * 60);
    }
  }, [exam?.id]);

  useEffect(() => {
    if (!exam || submitting) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [exam, submitting]);

  if (!exam) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-4">
        <p className="text-sm font-bold text-slate-600">
          Không tìm thấy đề thi này.
        </p>
        <Link
          href="/exams"
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
        >
          Quay lại kho đề
        </Link>
      </div>
    );
  }

  function updateDraft(questionId: string, patch: Partial<AttemptAnswer>) {
    setDrafts((prev) => {
      const current = prev[questionId] || {
        questionId,
        isCorrect: false,
        earnedRatio: 0,
      };
      return {
        ...prev,
        [questionId]: { ...current, ...patch },
      };
    });
  }

  async function handleSubmit() {
    if (!exam || !user || submitting) return;
    setSubmitting(true);
    try {
      const graded = gradeExam(exam.questions, drafts);
      const allowedSeconds = exam.durationMinutes * 60;
      const durationSeconds = Math.max(1, allowedSeconds - secondsLeft);
      const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      const attempt: FriendAttempt = {
        id: attemptId,
        examId: exam.id,
        examTitle: exam.title,
        examCategory: exam.category,
        examSubject: exam.subject,
        userId: user.uid,
        userName: user.displayName || "Bạn học",
        userPhoto: user.photoURL || "",
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestions: exam.questions.length,
        durationSeconds,
        allowedSeconds,
        answers: graded.answers,
        topicStats: graded.topicStats,
        startedAt,
        completedAt: new Date().toISOString(),
      };

      await saveAttempt(attempt);
      router.replace(`/exams/${exam.id}/result/${attemptId}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] pb-16">
      {/* Sticky Top Exam Header */}
      <header className="sticky top-0 z-30 glass border-b px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/exams"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {exam.title}
            </h1>
            <p className="text-[11px] text-slate-500">
              {exam.subject} • {exam.questions.length} câu hỏi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm font-extrabold border ${
              secondsLeft < 180
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-indigo-50 border-indigo-200 text-indigo-700"
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatDurationClock(secondsLeft)}
          </div>

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="btn-shine inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? "Đang nộp..." : "Nộp bài"}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
        {exam.questions.map((q, idx) => {
          const ans = drafts[q.id];
          return (
            <div
              key={q.id}
              className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-extrabold">
                  Câu {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft(q.id, { flagged: !ans?.flagged })
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    ans?.flagged
                      ? "bg-amber-100 text-amber-700"
                      : "text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  Đánh dấu
                </button>
              </div>

              {q.passage && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed">
                  {q.passageTitle && (
                    <div className="font-extrabold text-slate-900 mb-1">
                      {q.passageTitle}
                    </div>
                  )}
                  <MathText content={q.passage} />
                </div>
              )}

              <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                <MathText content={q.content} />
              </div>

              {q.imageUrl && (
                <img
                  src={q.imageUrl}
                  alt={`Hình câu ${idx + 1}`}
                  className="max-h-72 rounded-2xl border border-slate-200 object-contain"
                />
              )}

              {/* Multiple Choice */}
              {q.type === "multiple_choice" && q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const selected = ans?.selectedOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateDraft(q.id, { selectedOption: opt.id })
                        }
                        className={`text-left p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-start gap-3 ${
                          selected
                            ? "border-indigo-600 bg-indigo-50/70"
                            : "border-slate-200 hover:border-indigo-300 bg-white"
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${
                            selected
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {opt.id}
                        </span>
                        <div className="text-sm text-slate-800 pt-0.5">
                          <MathText content={opt.text} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* True False */}
              {q.type === "true_false" && q.statements && (
                <div className="space-y-2">
                  {q.statements.map((st) => {
                    const val = ans?.trueFalseAnswers?.[st.id];
                    return (
                      <div
                        key={st.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200"
                      >
                        <div className="text-sm text-slate-800">
                          <strong className="mr-1.5">{st.id})</strong>
                          <MathText content={st.text} />
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {[true, false].map((choice) => (
                            <button
                              key={String(choice)}
                              type="button"
                              onClick={() =>
                                updateDraft(q.id, {
                                  trueFalseAnswers: {
                                    ...(ans?.trueFalseAnswers || {}),
                                    [st.id]: choice,
                                  },
                                })
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                                val === choice
                                  ? choice
                                    ? "bg-emerald-600 text-white border-emerald-600"
                                    : "bg-rose-600 text-white border-rose-600"
                                  : "bg-white text-slate-600 border-slate-200"
                              }`}
                            >
                              {choice ? "Đúng" : "Sai"}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Short Answer */}
              {q.type === "short_answer" && (
                <input
                  type="text"
                  value={ans?.shortAnswer || ""}
                  onChange={(e) =>
                    updateDraft(q.id, { shortAnswer: e.target.value })
                  }
                  placeholder="Nhập đáp án ngắn của bạn..."
                  className="w-full sm:w-80 px-4 py-2.5 rounded-2xl border-2 border-slate-200 text-sm font-bold focus:outline-none focus:border-indigo-500"
                />
              )}

              {/* Essay */}
              {q.type === "essay" && (
                <textarea
                  rows={4}
                  value={ans?.essayAnswer || ""}
                  onChange={(e) =>
                    updateDraft(q.id, { essayAnswer: e.target.value })
                  }
                  placeholder="Viết bài làm tự luận của bạn..."
                  className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                />
              )}
            </div>
          );
        })}

        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="btn-shine inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-extrabold shadow-lg cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            {submitting ? "Đang chấm điểm..." : "Hoàn thành & Nộp bài"}
          </button>
        </div>
      </div>
    </div>
  );
}
