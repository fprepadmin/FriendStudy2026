"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Link2,
  BookOpenCheck,
  FolderKanban,
  FileJson,
  Menu,
  X,
  LogOut,
  Loader2,
  Clock,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { isFirebaseConfigured } from "@/lib/firebase";
import { formatMinutesLabel } from "@/lib/scoring";
import { FriendMascot } from "@/components/svg/FriendGraphics";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/rooms", label: "Phòng học chung", icon: Users, badgeType: "online" as const },
  { href: "/schedule", label: "Lịch học chung", icon: CalendarDays, badgeType: "schedules" as const },
  { href: "/links", label: "Link bài tập & Tài liệu", icon: Link2 },
  { href: "/exams", label: "Ngân hàng đề chung", icon: BookOpenCheck },
  { href: "/manage", label: "Tạo & Quản lý đề", icon: FolderKanban },
  { href: "/import", label: "Nhập đề JSON", icon: FileJson },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    myProfile,
    onlineUsers,
    schedules,
    authLoading,
    dataLoading,
    signOut,
  } = useFriend();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isLoginPage = pathname === "/login";
  const isExamTakingMode = /^\/exams\/[^/]+\/take/.test(pathname || "");

  const upcomingScheduleCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return schedules.filter((s) => s.date >= today).length;
  }, [schedules]);

  useEffect(() => {
    if (!isFirebaseConfigured || authLoading) return;
    if (!user && !isLoginPage) {
      router.replace("/login");
    } else if (user && isLoginPage) {
      router.replace("/");
    }
  }, [authLoading, isLoginPage, router, user]);

  const ambientBg = (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="app-blob w-[420px] h-[420px] -top-28 -left-24"
        style={{ background: "var(--app-blob-1)" }}
      />
      <div
        className="app-blob w-[380px] h-[380px] top-12 -right-24"
        style={{ background: "var(--app-blob-2)", animationDelay: "-5s" }}
      />
      <div
        className="app-blob w-[340px] h-[340px] bottom-0 left-1/3"
        style={{ background: "var(--app-blob-3)", animationDelay: "-10s" }}
      />
    </div>
  );

  if (isLoginPage) {
    return (
      <div className="min-h-screen relative">
        {ambientBg}
        <div className="fixed top-4 right-4 z-30">
          <ThemeToggle compact />
        </div>
        {children}
      </div>
    );
  }

  if ((isFirebaseConfigured && (authLoading || !user)) || dataLoading) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center gap-4 p-6">
        {ambientBg}
        <FriendMascot size={80} mood="happy" className="animate-float-slow" />
        <div className="text-center space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-sm font-extrabold text-slate-700">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            {authLoading || (isFirebaseConfigured && !user)
              ? "Đang kiểm tra phiên đăng nhập FriendStudy..."
              : "Đang đồng bộ phòng học, lịch & ngân hàng đề..."}
          </div>
          <p className="text-xs font-medium text-slate-400">
            Phòng học chung • Lịch học • Link tài liệu • Đề thi
          </p>
        </div>
      </div>
    );
  }

  if (isExamTakingMode) {
    return <div className="min-h-screen">{children}</div>;
  }

  const sidebarContent = (
    <div className="flex flex-col h-full p-4 justify-between">
      <div className="space-y-5">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 px-2 pt-1" onClick={() => setMobileOpen(false)}>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-200/70">
            <FriendMascot size={36} mood="cheering" />
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
              FriendStudy
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Học cùng bạn bè cực vui ✨
            </div>
          </div>
        </Link>

        {/* My Study Time Pill */}
        <div className="rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-pink-50 border border-indigo-100 p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              Giờ học của bạn
            </div>
            <div className="text-base font-extrabold text-indigo-700 mt-0.5">
              {formatMinutesLabel(myProfile?.totalStudyMinutes || 0)}
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {onlineUsers.length} online
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-bold transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200/70"
                    : "text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-700"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  {item.label}
                </span>

                {item.badgeType === "online" && onlineUsers.length > 0 && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {onlineUsers.length}
                  </span>
                )}

                {item.badgeType === "schedules" && upcomingScheduleCount > 0 && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {upcomingScheduleCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Theme */}
      <div className="space-y-2.5 pt-4 border-t border-slate-200/70">
        <ThemeToggle />

        {user && (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white/80 border border-slate-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Avatar"}
                  className="w-9 h-9 rounded-xl object-cover border border-indigo-100 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center shrink-0">
                  {(user.displayName || "F")[0]}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">
                  {user.displayName || "Bạn học"}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {user.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              title="Đăng xuất"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row relative">
      {ambientBg}

      {/* Desktop Sidebar */}
      {!sidebarCollapsed ? (
        <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 glass border-r z-30 transition-all">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Thu gọn thanh menu"
            className="absolute top-4 right-3 p-1.5 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer z-10"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
          {sidebarContent}
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setSidebarCollapsed(false)}
          className="hidden lg:inline-flex fixed top-4 left-4 z-40 items-center gap-2 px-3.5 py-2 rounded-2xl glass border shadow-md text-xs font-extrabold text-slate-700 hover:text-indigo-600 cursor-pointer"
          title="Mở thanh menu"
        >
          <PanelLeftOpen className="w-4 h-4 text-indigo-600" />
          Mở Menu
        </button>
      )}

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 glass border-b px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center">
            <FriendMascot size={28} mood="cheering" />
          </div>
          <span className="font-extrabold text-base text-slate-900">
            FriendStudy
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {onlineUsers.length} on
          </span>
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl bg-slate-100 text-slate-700 cursor-pointer"
            aria-label="Mở menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full glass border-r z-10 animate-slide-in-left">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 transition-all ${
          sidebarCollapsed ? "lg:pl-0" : "lg:pl-72"
        }`}
      >
        <div
          className={`mx-auto p-3 sm:p-4 ${
            sidebarCollapsed
              ? "w-full max-w-none lg:px-6 lg:pt-11 lg:pb-3"
              : "max-w-7xl lg:p-6"
          }`}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
