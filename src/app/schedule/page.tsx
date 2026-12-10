"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { SUBJECT_SUGGESTIONS } from "@/lib/constants";
import { getLocalDateKey } from "@/lib/scoring";
import { FriendMascot } from "@/components/svg/FriendGraphics";

export default function SchedulePage() {
  const { user, schedules, createSchedule, toggleJoinSchedule, deleteSchedule } =
    useFriend();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Toán học");
  const [date, setDate] = useState(getLocalDateKey());
  const [startTime, setStartTime] = useState("19:30");
  const [endTime, setEndTime] = useState("21:00");
  const [meetingLink, setMeetingLink] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const today = getLocalDateKey();

  const filtered = useMemo(() => {
    return schedules
      .filter((s) => (tab === "upcoming" ? s.date >= today : s.date < today))
      .sort((a, b) =>
        `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
      );
  }, [schedules, tab, today]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createSchedule({
        title,
        subject,
        date,
        startTime,
        endTime,
        meetingLink,
        note,
      });
      setTitle("");
      setMeetingLink("");
      setNote("");
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 stagger-children">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-amber-500" />
            Lịch học chung
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Lên lịch học nhóm, bấm tham gia để hẹn giờ học cùng bạn bè.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-shine inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-extrabold shadow-md shadow-indigo-200/70 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tạo lịch học mới
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl bg-white border border-indigo-200 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <h3 className="text-base font-extrabold text-slate-900">
            📅 Thêm lịch học chung
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Tiêu đề buổi học *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Ôn tập giữa kỳ II môn Toán"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Môn học</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-indigo-500"
              >
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Ngày học</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Bắt đầu</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Kết thúc</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Link Meet / Zoom / Discord (không bắt buộc)
              </label>
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Ghi chú chuẩn bị
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Chuẩn bị trước đề số 3 trong kho đề"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 cursor-pointer disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu lịch học"}
            </button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
            tab === "upcoming"
              ? "bg-indigo-600 text-white"
              : "bg-white border border-slate-200 text-slate-600"
          }`}
        >
          Sắp tới
        </button>
        <button
          type="button"
          onClick={() => setTab("past")}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
            tab === "past"
              ? "bg-indigo-600 text-white"
              : "bg-white border border-slate-200 text-slate-600"
          }`}
        >
          Đã qua
        </button>
      </div>

      {/* Schedule List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl glass border p-10 text-center space-y-2">
          <FriendMascot size={56} mood="happy" className="mx-auto" />
          <p className="text-sm font-bold text-slate-600">
            {tab === "upcoming"
              ? "Chưa có lịch học nào sắp tới."
              : "Chưa có lịch học nào trong quá khứ."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((s) => {
            const joined = Boolean(user && s.participants.includes(user.uid));
            const names = Object.values(s.participantNames || {});
            return (
              <div
                key={s.id}
                className="card-lift rounded-3xl glass border p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-extrabold">
                      <Clock className="w-3.5 h-3.5" />
                      {s.date} • {s.startTime} - {s.endTime}
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      {s.subject}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900">
                    {s.title}
                  </h3>

                  {s.note && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
                      📌 {s.note}
                    </p>
                  )}

                  {s.meetingLink && (
                    <a
                      href={s.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Mở link phòng họp
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 min-w-0">
                    <Users className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span className="truncate">
                      {s.participants.length} bạn
                      {names.length > 0 ? `: ${names.join(", ")}` : ""}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {s.createdBy === user?.uid && (
                      <button
                        type="button"
                        onClick={() => void deleteSchedule(s.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Xóa lịch"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void toggleJoinSchedule(s.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                        joined
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                    >
                      {joined ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Đã tham gia
                        </>
                      ) : (
                        "Tham gia"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
