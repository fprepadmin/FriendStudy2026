"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  Clock,
  FileJson,
  FolderPlus,
  Play,
  Search,
  Trophy,
  User,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { CATEGORY_MAP, EXAM_CATEGORIES } from "@/lib/constants";
import { ExamCategory } from "@/types";
import { FriendMascot } from "@/components/svg/FriendGraphics";

export default function ExamsPage() {
  const { exams, attempts } = useFriend();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"ALL" | ExamCategory>("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams
      .filter((e) => (category === "ALL" ? true : e.category === category))
      .filter((e) =>
        !q
          ? true
          : e.title.toLowerCase().includes(q) ||
            e.subject.toLowerCase().includes(q) ||
            e.createdByName.toLowerCase().includes(q)
      );
  }, [exams, category, search]);

  return (
    <div className="space-y-6 stagger-children">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-indigo-600" />
            Ngân hàng đề chung
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kho đề thi dùng chung của cả nhóm — làm bài trực tiếp, chấm điểm tự động và xem bảng điểm bạn bè.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/import"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-xs font-extrabold shadow-xs"
          >
            <FileJson className="w-4 h-4 text-indigo-600" />
            Nhập JSON
          </Link>
          <Link
            href="/manage"
            className="btn-shine inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold shadow-md shadow-indigo-200/70"
          >
            <FolderPlus className="w-4 h-4" />
            Tạo đề mới
          </Link>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              category === "ALL"
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            Tất cả ({exams.length})
          </button>
          {EXAM_CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                category === c.value
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {c.shortLabel}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm đề, môn học, người tạo..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Exams Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl glass border p-10 text-center space-y-3">
          <FriendMascot size={60} mood="studying" className="mx-auto" />
          <p className="text-sm font-bold text-slate-600">
            Chưa có đề nào trong ngân hàng đề chung.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/import"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
            >
              Nhập đề từ JSON
            </Link>
            <Link
              href="/manage"
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold"
            >
              Tạo đề thủ công
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((exam) => {
            const cat = CATEGORY_MAP[exam.category] || CATEGORY_MAP.KHAC;
            const examAttempts = attempts.filter((a) => a.examId === exam.id);
            const bestScore =
              examAttempts.length > 0
                ? Math.max(...examAttempts.map((a) => a.score))
                : null;

            return (
              <div
                key={exam.id}
                className="card-lift rounded-3xl glass border p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg border ${cat.bg} ${cat.color} ${cat.border}`}
                    >
                      {cat.label}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {exam.subject}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 line-clamp-2">
                    {exam.title}
                  </h3>

                  {exam.description && (
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {exam.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 text-[11px] font-bold text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {exam.durationMinutes} phút
                    </span>
                    <span>• {exam.questions.length} câu</span>
                    {bestScore !== null && (
                      <span className="flex items-center gap-1 text-amber-600">
                        <Trophy className="w-3.5 h-3.5" />
                        Cao nhất: {bestScore}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{exam.createdByName}</span>
                  </div>

                  <Link
                    href={`/exams/${exam.id}/take`}
                    className="btn-shine inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    Làm đề ({examAttempts.length})
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
