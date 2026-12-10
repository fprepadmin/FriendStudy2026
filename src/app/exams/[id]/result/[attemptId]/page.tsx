"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { formatDurationClock } from "@/lib/scoring";
import { MathText } from "@/components/ui/MathText";

export default function ExamResultPage() {
  const params = useParams<{ id: string; attemptId: string }>();
  const { exams, attempts } = useFriend();

  const exam = useMemo(
    () => exams.find((e) => e.id === params.id),
    [exams, params.id]
  );

  const attempt = useMemo(
    () => attempts.find((a) => a.id === params.attemptId),
    [attempts, params.attemptId]
  );

  const examLeaderboard = useMemo(
    () =>
      attempts
        .filter((a) => a.examId === params.id)
        .sort((a, b) => b.score - a.score || a.durationSeconds - b.durationSeconds)
        .slice(0, 10),
    [attempts, params.id]
  );

  if (!exam || !attempt) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-bold text-slate-600">
          Đang tải kết quả hoặc không tìm thấy bài làm...
        </p>
        <Link
          href="/exams"
          className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
        >
          Về kho đề chung
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto stagger-children">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/exams"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại ngân hàng đề
        </Link>
        <Link
          href={`/exams/${exam.id}/take`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Làm lại đề này
        </Link>
      </div>

      {/* Score Summary */}
      <section className="rounded-[28px] bg-gradient-to-br from-indigo-600 via-violet-600 to-pink-500 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-100">
            Kết quả bài làm của {attempt.userName}
          </div>
          <h1 className="text-2xl font-extrabold">{exam.title}</h1>
          <p className="text-sm text-indigo-100">
            Đúng {attempt.correctCount}/{attempt.totalQuestions} câu • Thời gian{" "}
            {formatDurationClock(attempt.durationSeconds)}
          </p>
        </div>

        <div className="w-32 h-32 rounded-3xl bg-white/15 backdrop-blur-xs border border-white/25 flex flex-col items-center justify-center shrink-0">
          <span className="text-4xl font-black">{attempt.score}</span>
          <span className="text-xs font-bold text-indigo-100">/ 10 điểm</span>
        </div>
      </section>

      {/* Shared Leaderboard for this exam */}
      <section className="rounded-3xl glass border p-5 space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          Bảng điểm bạn bè ở đề này
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {examLeaderboard.map((a, idx) => (
            <div
              key={a.id}
              className={`flex items-center justify-between p-3 rounded-2xl border ${
                a.id === attempt.id
                  ? "bg-indigo-50 border-indigo-200"
                  : "bg-white border-slate-200/80"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 text-xs font-extrabold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-xs font-extrabold text-slate-800 truncate">
                  {a.userName}
                </span>
              </div>
              <div className="text-xs font-extrabold text-indigo-700 shrink-0">
                {a.score}đ • {formatDurationClock(a.durationSeconds)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Question Review */}
      <section className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">
          Chi tiết đáp án & Giải thích
        </h2>
        {exam.questions.map((q, idx) => {
          const ans = attempt.answers[q.id];
          const ok = ans?.isCorrect;
          return (
            <div
              key={q.id}
              className={`rounded-3xl bg-white border-2 p-5 space-y-3 ${
                ok ? "border-emerald-200" : "border-rose-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700">
                  Câu {idx + 1}
                </span>
                {ok ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl">
                    <CheckCircle2 className="w-4 h-4" /> Chính xác
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-xl">
                    <XCircle className="w-4 h-4" /> Chưa đúng
                  </span>
                )}
              </div>

              <div className="text-sm font-semibold text-slate-900">
                <MathText content={q.content} />
              </div>

              {q.type === "multiple_choice" && q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((o) => {
                    const isCorrectOpt = o.id === q.correctAnswer;
                    const isUserOpt = o.id === ans?.selectedOption;
                    return (
                      <div
                        key={o.id}
                        className={`p-2.5 rounded-xl border ${
                          isCorrectOpt
                            ? "bg-emerald-50 border-emerald-300 font-bold text-emerald-900"
                            : isUserOpt
                            ? "bg-rose-50 border-rose-300 text-rose-900"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
                      >
                        <strong>{o.id}.</strong> <MathText content={o.text} />
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === "short_answer" && (
                <div className="text-xs space-y-1">
                  <div>
                    Bạn trả lời:{" "}
                    <strong>{ans?.shortAnswer || "(Bỏ trống)"}</strong>
                  </div>
                  <div className="text-emerald-700">
                    Đáp án đúng: <strong>{q.correctAnswer}</strong>
                  </div>
                </div>
              )}

              {q.explanation && (
                <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3 text-xs text-slate-700">
                  <strong className="text-indigo-700">Giải thích: </strong>
                  <MathText content={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
