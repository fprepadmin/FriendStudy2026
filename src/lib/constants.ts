import { ExamCategory, LinkCategory } from "@/types";

export const EXAM_CATEGORIES: {
  value: ExamCategory;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    value: "ON_TAP",
    label: "Đề ôn tập",
    shortLabel: "Ôn tập",
    color: "text-teal-700",
    bg: "bg-teal-50",
    border: "border-teal-200",
  },
  {
    value: "THI_THU",
    label: "Đề thi thử",
    shortLabel: "Thi thử",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  {
    value: "DE_CUONG",
    label: "Đề cương",
    shortLabel: "Đề cương",
    color: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
  {
    value: "THPTQG",
    label: "Đề luyện THPTQG",
    shortLabel: "THPTQG",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
  },
  {
    value: "KTGK",
    label: "Kiểm tra giữa kỳ",
    shortLabel: "KTGK",
    color: "text-sky-700",
    bg: "bg-sky-50",
    border: "border-sky-200",
  },
  {
    value: "KTCK",
    label: "Kiểm tra cuối kỳ",
    shortLabel: "KTCK",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  {
    value: "CHUYEN_DE",
    label: "Ôn tập chuyên đề",
    shortLabel: "Chuyên đề",
    color: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
  },
  {
    value: "KHAC",
    label: "Khác",
    shortLabel: "Khác",
    color: "text-slate-700",
    bg: "bg-slate-100",
    border: "border-slate-200",
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  EXAM_CATEGORIES.map((c) => [c.value, c])
) as Record<ExamCategory, (typeof EXAM_CATEGORIES)[number]>;

export const LINK_CATEGORIES: {
  value: LinkCategory;
  label: string;
  emoji: string;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    value: "homework",
    label: "Bài tập",
    emoji: "📝",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
  },
  {
    value: "review",
    label: "Ôn bài",
    emoji: "🔁",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  {
    value: "material",
    label: "Tài liệu",
    emoji: "📚",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  {
    value: "other",
    label: "Link khác",
    emoji: "🔗",
    color: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
  },
];

export const LINK_CATEGORY_MAP = Object.fromEntries(
  LINK_CATEGORIES.map((c) => [c.value, c])
) as Record<LinkCategory, (typeof LINK_CATEGORIES)[number]>;

export const SUBJECT_SUGGESTIONS = [
  "Toán học",
  "Ngữ văn",
  "Tiếng Anh",
  "Vật lí",
  "Hóa học",
  "Sinh học",
  "Lịch sử",
  "Địa lí",
  "Tin học",
  "GDCD / GDKT&PL",
  "Tổng hợp",
];
