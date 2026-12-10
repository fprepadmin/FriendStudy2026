"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Clock,
  Link2,
  Play,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { isUserRecentlyOnline, useFriend } from "@/context/FriendContext";
import { formatMinutesLabel, formatTimeAgo } from "@/lib/scoring";
import { FriendMascot, StudyFriendsHeroSvg } from "@/components/svg/FriendGraphics";
import { CATEGORY_MAP, LINK_CATEGORY_MAP } from "@/lib/constants";

function getGreeting(): { text: string; emoji: string } {
  const h = new Date().getHours();
  if (h < 12) return { text: "Chào buổi sáng", emoji: "☀️" };
  if (h < 18) return { text: "Chào buổi chiều", emoji: "🌤️" };
  return { text: "Chào buổi tối", emoji: "🌙" };
}

export default function DashboardPage() {
  const {
    user,
    users,
    onlineUsers,
    rooms,
    studyLogs,
    schedules,
    links,
    exams,
  } = useFriend();

  const greeting = getGreeting();
  const today = new Date().toISOString().slice(0, 10);

  const totalSharedMinutes = useMemo(
    () => users.reduce((acc, u) => acc + (u.totalStudyMinutes || 0), 0),
    [users]
  );

  const upcomingSchedules = useMemo(
    () =>
      schedules
        .filter((s) => s.date >= today)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
        .slice(0, 4),
    [schedules, today]
  );

  const leaderboard = useMemo(
    () =>
      [...users]
        .sort((a, b) => (b.totalStudyMinutes || 0) - (a.totalStudyMinutes || 0))
        .slice(0, 5),
    [users]
  );

  const recentLinks = useMemo(() => links.slice(0, 4), [links]);
  const recentExams = useMemo(() => exams.slice(0, 4), [exams]);

  return (
    <div className="space-y-7 stagger-children">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] glass border shadow-sm p-6 sm:p-8">
        <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-pink-500/10 blur-3xl pointer-events-none" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Không gian học chung FriendStudy
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {onlineUsers.length} bạn đang online
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {greeting.text}, {user?.displayName || "Bạn học"}! {greeting.emoji}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Cùng bạn bè vào phòng học chung để bấm giờ tập trung, hẹn lịch học nhóm, chia sẻ link bài tập – tài liệu và luyện đề từ ngân hàng đề chung.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/rooms"
                className="btn-shine inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-extrabold shadow-md shadow-indigo-200/70 hover:opacity-95 transition"
              >
                <Play className="w-4 h-4 fill-white" />
                Vào phòng học chung
              </Link>
              <Link
                href="/exams"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-sm font-bold transition shadow-xs"
              >
                <BookOpenCheck className="w-4 h-4 text-indigo-600" />
                Mở ngân hàng đề
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 hidden sm:flex justify-center">
            <div className="w-full max-w-[260px] rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 p-4 shadow-lg shadow-indigo-200/60">
              <StudyFriendsHeroSvg className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quick Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/rooms" className="card-lift rounded-2xl glass border p-4 sm:p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {onlineUsers.length} / {users.length}
          </div>
          <div className="text-xs font-bold text-slate-500">
            Bạn bè đang Online
          </div>
        </Link>

        <Link href="/rooms" className="card-lift rounded-2xl glass border p-4 sm:p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {formatMinutesLabel(totalSharedMinutes)}
          </div>
          <div className="text-xs font-bold text-slate-500">
            Tổng giờ học chung
          </div>
        </Link>

        <Link href="/schedule" className="card-lift rounded-2xl glass border p-4 sm:p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {upcomingSchedules.length}
          </div>
          <div className="text-xs font-bold text-slate-500">
            Lịch học sắp tới
          </div>
        </Link>

        <Link href="/exams" className="card-lift rounded-2xl glass border p-4 sm:p-5 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600">
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {exams.length}
          </div>
          <div className="text-xs font-bold text-slate-500">
            Đề thi trong kho chung
          </div>
        </Link>
      </section>

      {/* Main 2-col section: Online Friends & Leaderboard + Upcoming Schedules */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Study Presence & Leaderboard */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl glass border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                Trạng thái học tập của hội bạn
              </h2>
              <Link
                href="/rooms"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                Vào phòng <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {users.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có thành viên nào.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {users.slice(0, 6).map((u) => {
                  const online = isUserRecentlyOnline(u);
                  return (
                    <div
                      key={u.uid}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200/80"
                    >
                      <div className="relative shrink-0">
                        {u.photoURL ? (
                          <img
                            src={u.photoURL}
                            alt={u.displayName}
                            className="w-10 h-10 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center">
                            {u.displayName[0]}
                          </div>
                        )}
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                            online
                              ? u.status === "studying"
                                ? "bg-indigo-500"
                                : "bg-emerald-500"
                              : "bg-slate-300"
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-slate-900 truncate">
                          {u.displayName}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500 truncate">
                          {online
                            ? u.status === "studying"
                              ? `Đang học ${u.currentSubject || "bài"}`
                              : "Đang Online"
                            : `Offline • ${formatTimeAgo(u.lastSeenAt)}`}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg shrink-0">
                        {formatMinutesLabel(u.totalStudyMinutes || 0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="rounded-3xl glass border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                Bảng vàng giờ học chung
              </h2>
              <span className="text-xs font-semibold text-slate-400">
                {rooms.length} phòng học
              </span>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map((u, idx) => (
                <div
                  key={u.uid}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? "bg-amber-100 text-amber-700"
                          : idx === 1
                          ? "bg-slate-200 text-slate-700"
                          : idx === 2
                          ? "bg-orange-100 text-orange-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-800 truncate">
                      {u.displayName}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl">
                    {formatMinutesLabel(u.totalStudyMinutes || 0)}
                  </span>
                </div>
              ))}
              {studyLogs.length > 0 && (
                <p className="text-[11px] text-slate-400 pt-1">
                  Phiên gần nhất: {studyLogs[0].userName} đã học{" "}
                  {studyLogs[0].minutes} phút môn {studyLogs[0].subject}.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Upcoming Schedules + Recent Links & Exams */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl glass border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-amber-500" />
                Lịch học chung sắp tới
              </h2>
              <Link
                href="/schedule"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingSchedules.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-5 text-center space-y-2">
                <FriendMascot size={48} mood="studying" className="mx-auto" />
                <p className="text-xs font-semibold text-slate-500">
                  Chưa có lịch học nào sắp tới. Tạo lịch rủ bạn học ngay nhé!
                </p>
                <Link
                  href="/schedule"
                  className="inline-block text-xs font-extrabold text-indigo-600 hover:underline"
                >
                  + Tạo lịch học chung
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingSchedules.map((s) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                        {s.date} • {s.startTime} - {s.endTime}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {s.participants.length} bạn tham gia
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {s.title}
                    </div>
                    <div className="text-xs text-slate-500">Môn: {s.subject}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl glass border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-sky-600" />
                Link bài tập & Đề mới nhất
              </h2>
              <Link
                href="/links"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                Kho link →
              </Link>
            </div>

            <div className="space-y-2">
              {recentLinks.map((l) => {
                const cat = LINK_CATEGORY_MAP[l.category];
                return (
                  <a
                    key={l.id}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 truncate">
                        {cat.emoji} {l.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {l.subject} • chia sẻ bởi {l.createdByName}
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${cat.bg} ${cat.color} ${cat.border}`}>
                      {cat.label}
                    </span>
                  </a>
                );
              })}

              {recentExams.slice(0, 2).map((e) => {
                const cat = CATEGORY_MAP[e.category] || CATEGORY_MAP.KHAC;
                return (
                  <Link
                    key={e.id}
                    href={`/exams/${e.id}/take`}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-indigo-50/50 border border-indigo-200/70 hover:bg-indigo-50 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-indigo-900 truncate">
                        📝 {e.title}
                      </div>
                      <div className="text-[11px] text-indigo-600 truncate">
                        {e.subject} • {e.questions.length} câu • {e.durationMinutes} phút
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${cat.bg} ${cat.color} ${cat.border}`}>
                      {cat.shortLabel}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
