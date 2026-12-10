"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  FileJson,
  FolderKanban,
  Play,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import {
  CATEGORY_MAP,
  EXAM_CATEGORIES,
  SUBJECT_SUGGESTIONS,
} from "@/lib/constants";
import { ExamCategory, Question, QuestionType } from "@/types";
import { ImageUploader } from "@/components/ui/ImageUploader";

function createEmptyQuestion(num: number): Question {
  return {
    id: `q_${Date.now()}_${num}`,
    number: num,
    type: "multiple_choice",
    content: "",
    options: [
      { id: "A", text: "" },
      { id: "B", text: "" },
      { id: "C", text: "" },
      { id: "D", text: "" },
    ],
    correctAnswer: "A",
    explanation: "",
    topic: "Tổng hợp",
  };
}

export default function ManageExamsPage() {
  const router = useRouter();
  const { user, exams, saveExam, deleteExam } = useFriend();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Toán học");
  const [category, setCategory] = useState<ExamCategory>("ON_TAP");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([
    createEmptyQuestion(1),
  ]);
  const [saving, setSaving] = useState(false);

  function updateQuestion(idx: number, patch: Partial<Question>) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  }

  function changeQuestionType(idx: number, type: QuestionType) {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== idx) return q;
        if (type === "multiple_choice") {
          return {
            ...q,
            type,
            options: q.options || [
              { id: "A", text: "" },
              { id: "B", text: "" },
              { id: "C", text: "" },
              { id: "D", text: "" },
            ],
            correctAnswer: q.correctAnswer || "A",
          };
        }
        if (type === "true_false") {
          return {
            ...q,
            type,
            statements: q.statements || [
              { id: "a", text: "", isTrue: true },
              { id: "b", text: "", isTrue: false },
              { id: "c", text: "", isTrue: true },
              { id: "d", text: "", isTrue: false },
            ],
          };
        }
        return { ...q, type };
      })
    );
  }

  async function handleSaveExam(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || questions.length === 0) return;
    setSaving(true);
    try {
      const saved = await saveExam({
        title,
        subject,
        category,
        durationMinutes,
        description,
        questions: questions.map((q, i) => ({ ...q, number: i + 1 })),
      });
      setTitle("");
      setDescription("");
      setQuestions([createEmptyQuestion(1)]);
      setShowCreate(false);
      router.push(`/exams/${saved.id}/take`);
    } finally {
      setSaving(false);
    }
  }

  function exportExamJson(examId: string) {
    const exam = exams.find((e) => e.id === examId);
    if (!exam) return;
    const blob = new Blob([JSON.stringify(exam, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exam.title.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 stagger-children">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-indigo-600" />
            Tạo & Quản lý đề chung
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tạo đề thi mới (hỗ trợ ảnh Cloudinary & công thức LaTeX) hoặc xuất JSON để chia sẻ.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/import"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold"
          >
            <FileJson className="w-4 h-4 text-indigo-600" />
            Nhập JSON
          </Link>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="btn-shine inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showCreate ? "Đóng trình tạo đề" : "Tạo đề thủ công"}
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleSaveExam}
          className="rounded-3xl bg-white border border-indigo-200 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <h2 className="text-base font-extrabold text-slate-900">
            📝 Thông tin đề thi mới
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Tên đề thi *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Đề kiểm tra 15p Hóa hữu cơ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Môn học</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Thời gian (phút)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Phân loại</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExamCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {EXAM_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Mô tả</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ghi chú phạm vi kiến thức..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800">
                Danh sách câu hỏi ({questions.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setQuestions((prev) => [
                    ...prev,
                    createEmptyQuestion(prev.length + 1),
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-extrabold cursor-pointer hover:bg-indigo-100"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm câu hỏi
              </button>
            </div>

            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-indigo-700">
                    Câu {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={q.type}
                      onChange={(e) =>
                        changeQuestionType(idx, e.target.value as QuestionType)
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    >
                      <option value="multiple_choice">Trắc nghiệm (A/B/C/D)</option>
                      <option value="true_false">Đúng / Sai (4 ý)</option>
                      <option value="short_answer">Trả lời ngắn</option>
                      <option value="essay">Tự luận</option>
                    </select>

                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setQuestions((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  rows={2}
                  required
                  value={q.content}
                  onChange={(e) =>
                    updateQuestion(idx, { content: e.target.value })
                  }
                  placeholder="Nội dung câu hỏi (có thể dùng $...$ cho công thức toán)..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm"
                />

                <ImageUploader
                  label="Ảnh minh họa câu hỏi (Cloudinary)"
                  value={q.imageUrl}
                  onChange={(url) => updateQuestion(idx, { imageUrl: url })}
                  folder="friendstudy/exams"
                  compact
                />

                {q.type === "multiple_choice" && q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct_${q.id}`}
                          checked={q.correctAnswer === opt.id}
                          onChange={() =>
                            updateQuestion(idx, { correctAnswer: opt.id })
                          }
                          title="Chọn làm đáp án đúng"
                        />
                        <span className="text-xs font-extrabold text-slate-600 w-4">
                          {opt.id}
                        </span>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => {
                            const nextOpts = q.options!.map((o, j) =>
                              j === oIdx ? { ...o, text: e.target.value } : o
                            );
                            updateQuestion(idx, { options: nextOpts });
                          }}
                          placeholder={`Đáp án ${opt.id}`}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {q.type === "true_false" && q.statements && (
                  <div className="space-y-2">
                    {q.statements.map((st, sIdx) => (
                      <div key={st.id} className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-600 w-5">
                          {st.id})
                        </span>
                        <input
                          type="text"
                          value={st.text}
                          onChange={(e) => {
                            const nextSt = q.statements!.map((s, j) =>
                              j === sIdx ? { ...s, text: e.target.value } : s
                            );
                            updateQuestion(idx, { statements: nextSt });
                          }}
                          placeholder={`Mệnh đề ${st.id}`}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextSt = q.statements!.map((s, j) =>
                              j === sIdx ? { ...s, isTrue: !s.isTrue } : s
                            );
                            updateQuestion(idx, { statements: nextSt });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${
                            st.isTrue
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {st.isTrue ? "Đúng" : "Sai"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {q.type === "short_answer" && (
                  <input
                    type="text"
                    value={q.correctAnswer || ""}
                    onChange={(e) =>
                      updateQuestion(idx, {
                        correctAnswer: e.target.value,
                        acceptedAnswers: [e.target.value],
                      })
                    }
                    placeholder="Đáp án đúng (VD: 5 hoặc 2.5)"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                  />
                )}

                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) =>
                    updateQuestion(idx, { explanation: e.target.value })
                  }
                  placeholder="Giải thích đáp án (hiển thị sau khi nộp bài)..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? "Đang lưu..." : "Lưu đề vào kho chung"}
            </button>
          </div>
        </form>
      )}

      {/* Existing Exams List */}
      <div className="rounded-3xl glass border p-5 space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">
          Danh sách đề trong kho chung ({exams.length})
        </h2>

        {exams.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có đề thi nào.</p>
        ) : (
          <div className="space-y-2.5">
            {exams.map((exam) => {
              const cat = CATEGORY_MAP[exam.category] || CATEGORY_MAP.KHAC;
              return (
                <div
                  key={exam.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/80"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg border ${cat.bg} ${cat.color} ${cat.border}`}
                      >
                        {cat.shortLabel}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {exam.subject}
                      </span>
                      <span className="text-xs text-slate-400">
                        • {exam.questions.length} câu • {exam.durationMinutes}p
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 truncate">
                      {exam.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tạo bởi {exam.createdByName}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => exportExamJson(exam.id)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                      title="Tải xuống JSON"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {exam.createdBy === user?.uid && (
                      <button
                        type="button"
                        onClick={() => void deleteExam(exam.id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        title="Xóa đề"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <Link
                      href={`/exams/${exam.id}/take`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Làm đề
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
