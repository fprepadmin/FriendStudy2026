"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileJson,
  Sparkles,
  Upload,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { ExamCategory, Question } from "@/types";
import { MathText } from "@/components/ui/MathText";

const SAMPLE_JSON = {
  title: "Đề ôn tập Toán 12 — Hàm số & Đạo hàm",
  subject: "Toán học",
  category: "ON_TAP",
  durationMinutes: 30,
  description: "Đề luyện tập chung cho nhóm, gồm trắc nghiệm, đúng sai và trả lời ngắn.",
  questions: [
    {
      number: 1,
      type: "multiple_choice",
      topic: "Đơn điệu hàm số",
      content: "Cho hàm số $y = x^3 - 3x + 2$. Hàm số nghịch biến trên khoảng nào?",
      options: [
        { id: "A", text: "$(-1; 1)$" },
        { id: "B", text: "$(-\\infty; -1)$" },
        { id: "C", text: "$(1; +\\infty)$" },
        { id: "D", text: "$\\mathbb{R}$" },
      ],
      correctAnswer: "A",
      explanation: "Ta có $y' = 3x^2 - 3 < 0 \\Leftrightarrow -1 < x < 1$.",
    },
    {
      number: 2,
      type: "true_false",
      topic: "Cực trị",
      content: "Xét hàm số $f(x) = x^4 - 2x^2 + 1$. Các mệnh đề sau đúng hay sai?",
      statements: [
        { id: "a", text: "Đạo hàm $f'(x) = 4x^3 - 4x$.", isTrue: true },
        { id: "b", text: "Hàm số có đúng 1 điểm cực trị.", isTrue: false },
        { id: "c", text: "Giá trị cực tiểu của hàm số bằng $0$.", isTrue: true },
        { id: "d", text: "Đồ thị hàm số đối xứng qua trục $Oy$.", isTrue: true },
      ],
      explanation: "Hàm trùng phương có $a \\cdot b = 1 \\cdot (-2) < 0$ nên có 3 cực trị.",
    },
    {
      number: 3,
      type: "short_answer",
      topic: "Giá trị lớn nhất",
      content: "Tìm giá trị lớn nhất của hàm số $y = -x^2 + 4x + 1$ trên $\\mathbb{R}$.",
      correctAnswer: "5",
      acceptedAnswers: ["5"],
      explanation: "Đỉnh parabol có hoành độ $x = 2 \\Rightarrow y_{\\max} = 5$.",
    },
  ],
};

export default function ImportJsonPage() {
  const router = useRouter();
  const { saveExam } = useFriend();

  const [jsonText, setJsonText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<{
    title: string;
    subject: string;
    category: ExamCategory;
    durationMinutes: number;
    description?: string;
    questions: Question[];
  } | null>(null);
  const [saving, setSaving] = useState(false);

  function parseJsonInput(raw: string) {
    setError(null);
    setParsed(null);
    if (!raw.trim()) return;
    try {
      const data = JSON.parse(raw);
      if (!data.title || !Array.isArray(data.questions) || data.questions.length === 0) {
        setError("JSON phải có `title` và mảng `questions` (ít nhất 1 câu).");
        return;
      }

      const questions: Question[] = data.questions.map(
        (q: Partial<Question>, idx: number) => ({
          id: q.id || `q_${Date.now()}_${idx + 1}`,
          number: q.number || idx + 1,
          type: q.type || "multiple_choice",
          passageTitle: q.passageTitle,
          passage: q.passage,
          content: q.content || "",
          imageUrl: q.imageUrl,
          imageCaption: q.imageCaption,
          options: q.options,
          statements: q.statements,
          correctAnswer: q.correctAnswer,
          acceptedAnswers: q.acceptedAnswers,
          rubric: q.rubric,
          explanation: q.explanation || "",
          explanationImageUrl: q.explanationImageUrl,
          topic: q.topic || "Tổng hợp",
          difficulty: q.difficulty || "medium",
        })
      );

      setParsed({
        title: String(data.title),
        subject: String(data.subject || "Tổng hợp"),
        category: (data.category as ExamCategory) || "ON_TAP",
        durationMinutes: Number(data.durationMinutes) || 45,
        description: data.description ? String(data.description) : "",
        questions,
      });
    } catch {
      setError("Cú pháp JSON không hợp lệ. Hãy kiểm tra lại dấu ngoặc và dấu phẩy.");
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || "");
      setJsonText(txt);
      parseJsonInput(txt);
    };
    reader.readAsText(file);
  }

  async function handleSave() {
    if (!parsed) return;
    setSaving(true);
    try {
      const saved = await saveExam(parsed);
      router.push(`/exams/${saved.id}/take`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lưu đề thất bại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 stagger-children max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileJson className="w-6 h-6 text-indigo-600" />
            Nhập đề từ JSON (chuẩn MyStudy)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Dán JSON đề thi giống MyStudy hoặc tải tệp `.json` để thêm vào ngân hàng đề chung.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const sample = JSON.stringify(SAMPLE_JSON, null, 2);
            setJsonText(sample);
            parseJsonInput(sample);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold cursor-pointer hover:bg-amber-100"
        >
          <Sparkles className="w-4 h-4" />
          Nạp JSON mẫu
        </button>
      </div>

      <div className="rounded-3xl glass border p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-xs font-extrabold text-slate-700">
            Nội dung JSON đề thi
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-indigo-300 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-indigo-600" />
            Chọn tệp .json
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          rows={12}
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            parseJsonInput(e.target.value);
          }}
          placeholder='Dán JSON đề thi vào đây (hỗ trợ multiple_choice, true_false, short_answer, essay, công thức LaTeX $...$)...'
          className="w-full p-4 rounded-2xl bg-white border border-slate-200 font-mono text-xs focus:outline-none focus:border-indigo-500"
        />

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2 text-xs font-bold text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {parsed && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-800 text-sm font-extrabold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Hợp lệ: {parsed.title} ({parsed.questions.length} câu •{" "}
                {parsed.durationMinutes} phút)
              </div>

              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving}
                className="btn-shine px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Đang lưu..." : "Lưu vào ngân hàng đề chung"}
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {parsed.questions.slice(0, 5).map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-white border border-emerald-100 text-xs space-y-1"
                >
                  <div className="font-extrabold text-indigo-700">
                    Câu {q.number} ({q.type})
                  </div>
                  <div className="text-slate-700">
                    <MathText content={q.content} />
                  </div>
                </div>
              ))}
              {parsed.questions.length > 5 && (
                <p className="text-[11px] font-bold text-emerald-700">
                  ... và {parsed.questions.length - 5} câu hỏi khác.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
