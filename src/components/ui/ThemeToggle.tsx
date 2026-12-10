"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
        title={isDark ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
        aria-label="Đổi giao diện sáng tối"
      >
        {isDark ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 transition cursor-pointer"
    >
      <span className="flex items-center gap-2">
        {isDark ? <Moon className="w-4 h-4 text-indigo-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
        {isDark ? "Giao diện Tối" : "Giao diện Sáng"}
      </span>
      <span className="text-[11px] font-semibold text-slate-400">
        {isDark ? "Bật sáng" : "Bật tối"}
      </span>
    </button>
  );
}
