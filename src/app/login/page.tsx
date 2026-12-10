"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpenCheck,
  CalendarDays,
  Link2,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";
import { useFriend } from "@/context/FriendContext";
import { FriendMascot, StudyFriendsHeroSvg } from "@/components/svg/FriendGraphics";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { signInWithGoogle, authError, clearAuthError } = useFriend();

  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const errorMessage = localError || authError;

  async function handleGoogleLogin() {
    setLocalError(null);
    clearAuthError();
    setLoading(true);
    try {
      await signInWithGoogle();
      router.replace("/");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Đăng nhập Google thất bại.";
      if (!msg.includes("popup-closed-by-user")) {
        setLocalError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl rounded-[32px] bg-white border border-slate-200/90 shadow-xl shadow-indigo-100/60 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-600 via-violet-500 to-pink-500 p-8 text-white flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Học nhóm thông minh • Giao diện dễ thương
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center">
                <FriendMascot size={48} mood="cheering" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">
                  FriendStudy
                </h1>
                <p className="text-xs text-indigo-100">
                  Phòng học chung • Đề thi • Tài liệu
                </p>
              </div>
            </div>

            <p className="text-sm text-indigo-50 leading-relaxed">
              Vào phòng học chung cùng bạn bè, xem ai đang online học bài, hẹn lịch học nhóm, lưu link bài tập và luyện đề từ ngân hàng đề chung!
            </p>
          </div>

          <div className="hidden lg:block bg-white/10 rounded-3xl p-4 backdrop-blur-xs">
            <StudyFriendsHeroSvg className="w-full h-auto" />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-white/90">
            <div className="bg-white/15 rounded-xl p-2.5 flex items-center gap-2">
              <Users className="w-4 h-4 shrink-0 text-emerald-200" />
              <span>Phòng học & Giờ học</span>
            </div>
            <div className="bg-white/15 rounded-xl p-2.5 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 shrink-0 text-amber-200" />
              <span>Lịch học chung</span>
            </div>
            <div className="bg-white/15 rounded-xl p-2.5 flex items-center gap-2">
              <Link2 className="w-4 h-4 shrink-0 text-sky-200" />
              <span>Link bài tập, ôn bài</span>
            </div>
            <div className="bg-white/15 rounded-xl p-2.5 flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 shrink-0 text-pink-200" />
              <span>Ngân hàng đề chung</span>
            </div>
          </div>
        </div>

        {/* Right Google Login Panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
              ✨ Chào mừng bạn mới
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Đăng nhập FriendStudy
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Chỉ cần 1 chạm với tài khoản Google để tham gia phòng học chung, lưu giờ học và làm đề thi cùng hội bạn thân!
            </p>
          </div>

          {errorMessage && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-xs text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-shine w-full py-4 px-5 rounded-2xl bg-white border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-3 transition shadow-sm hover:shadow-md cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            ) : (
              <GoogleIcon />
            )}
            <span>Đăng nhập bằng Google</span>
          </button>

          <div className="rounded-2xl bg-gradient-to-r from-indigo-50/80 to-pink-50/80 border border-indigo-100 p-4 text-xs text-slate-600 space-y-1">
            <div className="font-bold text-indigo-700">
              🌸 Không gian học nhóm mở cho bạn bè
            </div>
            <p>
              Mọi tài khoản Google đều có thể đăng nhập để học chung, tạo đề bằng JSON, tải ảnh lên Cloudinary và đồng bộ dữ liệu thời gian thực qua Firebase.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
